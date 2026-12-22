// Reads open GeM bids for the 5 districts from the public BidPlus search (no login) and rewrites
// src/gemData.js + public/latest.json. Slow on purpose (one request every 2 s, at most MAX_PAGES).
// If GeM blocks or the format changes, nothing is written: the old data stays, with its old read time.
// Never stored: officer names, emails, phones. Results (L1/L2 prices) are kept from the last read
// that had them; reading results again is a later step (PLAN.md).
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = 'https://bidplus.gem.gov.in';
const DISTRICTS = ['Patan', 'Gandhinagar', 'Banaskantha', 'Sabarkantha', 'Mahesana'];
const CITY_NAMES = { // GeM's own spellings (city-list-adv, 2026-12-21)
    Patan: ['PATAN'], Gandhinagar: ['GANDHINAGAR', 'GANDHI NAGAR'], Banaskantha: ['BANASKANTHA', 'BANAS KANTHA'],
    Sabarkantha: ['SABARKANTHA', 'SABAR KANTHA'], Mahesana: ['MAHESANA'],
};
const MAX_PAGES = 150;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const JAR = join(tmpdir(), `gem-cookies-${process.pid}.txt`);
let pages = 0;

async function req(path, body) {
    for (let tryNo = 1; ; tryNo++) {
        try { return await reqOnce(path, body); }
        catch (e) {
            const net = e.name === 'TimeoutError' || e.message === 'fetch failed';
            if (!net || tryNo >= 3) throw new Error(`${path}: ${e.message}${e.cause ? ` (${e.cause.code || e.cause.message})` : ''}`);
            await sleep(10000 * tryNo); // connection dropped: wait, then try the same page again
        }
    }
}

// curl, as in gem-test.yml: Node's own fetch kept losing its connection to GeM (UND_ERR_SOCKET, 2026-12-21).
async function reqOnce(path, body) {
    const args = ['-s', '--max-time', '45', '-c', JAR, '-b', JAR, '-w', '\n%{http_code}'];
    if (body) args.push('-X', 'POST', '-H', 'X-Requested-With: XMLHttpRequest', '-H', 'Content-Type: application/x-www-form-urlencoded', '--data-binary', '@-');
    args.push(BASE + path);
    const out = await new Promise((resolve, reject) => {
        const p = execFile('curl', args, { maxBuffer: 20 * 1024 * 1024 }, (err, stdout) => (err ? reject(Object.assign(new Error('fetch failed'), { cause: { code: `curl exit ${err.code}` } })) : resolve(stdout)));
        if (body) p.stdin.end(body); else p.stdin.end();
    });
    const cut = out.lastIndexOf('\n');
    const status = Number(out.slice(cut + 1));
    const text = out.slice(0, cut);
    // GeM answers 404 {"message":"No data found"} for a search with 0 bids (e.g. a spelling with none today).
    if (status === 404 && /No data found/.test(text)) return text;
    if (/captcha|access denied/i.test(text) && !text.trim().startsWith('{')) throw Error('Access challenge. Collection stopped.')
    if (status !== 200) throw new Error(`${path}: HTTP ${status || 'no answer'}`);
    return text;
}

// GeM sends Indian times marked "Z"; keep the clock as IST.
const istIso = (s) => (s || '').replace(/Z$/, '').slice(0, 16);
const one = (v) => (Array.isArray(v) ? v[0] : v);

async function main() {
    let token = '';
    const newSession = async () => { // fresh cookies + token (a long session can go stale)
        rmSync(JAR, { force: true });
        const page = await req('/advance-search');
        token = (page.match(/csrf_bd_gem_nk'\s*:\s*'([0-9a-f]{16,})/) || [])[1];
        if (!token) throw new Error('No token on the search page: blocked or page changed');
    };
    await newSession();
    const search = async (body) => {
        for (let tryNo = 1; ; tryNo++) {
            try { return await req('/search-bids', body()); }
            catch (e) {
                if (tryNo >= 3 || !/HTTP 5/.test(e.message)) throw e;
                console.log(`  ${e.message}; new session, trying again`);
                await sleep(15000 * tryNo);
                await newSession();
            }
        }
    };
    const depts = [], deptIx = (d) => { const k = d || 'Other'; let i = depts.indexOf(k); if (i < 0) { depts.push(k); i = depts.length - 1; } return i; };
    const rows = [], seen = new Set(), totals = {};
    for (const [di, district] of DISTRICTS.entries()) {
        const before = rows.length;
        for (const city of CITY_NAMES[district]) {
            for (let p = 1; ; p++) {
                if (++pages > MAX_PAGES) throw new Error(`Stopped after ${MAX_PAGES} pages (safety limit)`);
                await sleep(2000);
                const payload = JSON.stringify({ searchType: 'con', state_name_con: 'GUJARAT', city_name_con: city, bidEndFromCon: '', bidEndToCon: '', page: p });
                const text = await search(() => new URLSearchParams({ payload, csrf_bd_gem_nk: token }).toString());
                let j; try { j = JSON.parse(text); } catch { throw new Error(`Not JSON for ${city} page ${p}: blocked or format changed`); }
                if (j?.code === 404 && /No data found/.test(j?.message || '')) break; // none for this spelling
                const r = j?.response?.response;
                if (!r || !Array.isArray(r.docs)) throw new Error(`Unexpected answer for ${city} page ${p}`);
                for (const d of r.docs) {
                    const id = Number(one(d.b_id) ?? d.id);
                    if (!id || !one(d.b_bid_number) || !Number.isFinite(Date.parse(one(d.final_end_date_sort)))) throw Error('Incomplete bid record')
                    if (seen.has(id)) continue;
                    seen.add(id);
                    rows.push([one(d.b_bid_number) || '', id, String(one(d.b_category_name) || ''),
                        Number(one(d.b_total_quantity)) || null, istIso(one(d.final_start_date_sort)), istIso(one(d.final_end_date_sort)),
                        deptIx(one(d.ba_official_details_deptName)), di]);
                }
                if (p * 10 >= (r.numFound || 0) || !r.docs.length) break;
            }
        }
        totals[district] = rows.length - before;
        if (!totals[district]) throw Error('Empty district requires verification: '+district)
        console.log(`${district}: ${totals[district]} open bids`);
    }
    if (!rows.length) throw new Error('0 bids in all 5 districts: not saving (GeM may have changed)');

    const old = readFileSync('src/gemData.js', 'utf8');
    const results = old.slice(old.indexOf('export const RESULT_ROWS'));
    const oldResultsAt = (old.match(/RESULTS_READ_AT = '([^']+)'/) || old.match(/READ_AT = '([^']+)'/))[1];
    const now = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 19) + '+05:30';
    const out = `// gemData: PUBLIC GeM data, written by scripts/read-gem.mjs. Do not edit by hand.
// open rows: [bid no., GeM id, item, qty, start (IST), end (IST), department index, district index]
// results: kept from the read of RESULTS_READ_AT. No officer names, emails or phones.
export const READ_AT = '${now}';
export const RESULTS_READ_AT = '${oldResultsAt}';

export const DISTRICTS = ${JSON.stringify(DISTRICTS)};
export const TOTALS = ${JSON.stringify(totals)};

export const DEPTS = ${JSON.stringify(depts, null, 4)};

export const OPEN_ROWS = [
${rows.map(r => '    ' + JSON.stringify(r)).join(',\n')},
];

${results}`;
    writeFileSync('src/gemData.js', out);
    mkdirSync('public', { recursive: true });
    writeFileSync('public/latest.json', JSON.stringify({ readAt: now, open: rows.length, totals }) + '\n');
    console.log(`Saved ${rows.length} open bids, read ${now}, ${pages} pages`);
}

main().finally(()=>rmSync(JAR,{force:true})).catch(e => { console.error('NOT saved:', e.message); process.exit(1); });
