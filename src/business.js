export const dateIST=(time=Date.now())=>new Date(time+19800000).toISOString().slice(0,10)
export const keywords=text=>(text||'').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)
export function matches(b,p){
 const area=keywords(p.areas), terms=keywords(p.products)
 return terms.length>0&&(!area.length||area.includes(b.dist.toLowerCase()))&&terms.some(k=>b.c.toLowerCase().includes(k))
}
export function profit(x){
 const cost=['goods','transport','labour','warranty','other'].reduce((a,k)=>a+Math.round(Number(x[k]||0)*100),0)
 const quote=Math.round(Number(x.quote||0)*100)
 return {cost:cost/100,gain:(quote-cost)/100,margin:quote?100*(quote-cost)/quote:null}
}
export function validateResults(list){
 if(!Array.isArray(list)||!list.length)throw Error('Empty results')
 const seen=new Set()
 for(const r of list){
 if(!r||!['bid','buyer','item','seller','rank','source','date'].every(k=>typeof r[k]==='string'&&r[k].trim())||!/^L[1-9]\d*$/.test(r.rank)||!/^https:\/\/(?:[a-z0-9-]+\.)*gem\.gov\.in\//i.test(r.source)||!Number.isFinite(r.price)||r.price<=0||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date||r.date>dateIST()||['brand','model','manufacturer','lot'].some(k=>r[k]!=null&&typeof r[k]!=='string'))throw Error('Invalid result or missing GeM evidence')
 const id=JSON.stringify([r.bid,r.lot||'',r.seller])
 if(seen.has(id))throw Error('Duplicate seller in bid lot')
 seen.add(id)
 }
 return list
}
