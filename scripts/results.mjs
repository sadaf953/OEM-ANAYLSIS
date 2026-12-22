import {validateResults} from '../src/business.js'
const {RESULTS_URL:url,FEED_SECRET:writer,OEM_KEY:apikey}=process.env
if(!url?.startsWith('https://')||!writer||!apikey)throw Error('Set HTTPS results source and feed secrets')
const options=()=>({redirect:'error',signal:AbortSignal.timeout(30000)})
const res=await fetch(url,options()).catch(()=>{throw Error('Results provider unreachable')})
if(!res.ok)throw Error('Results source returned '+res.status)
const {observed,quotes}=await res.json().catch(()=>{throw Error('Invalid results JSON')})
if(!Number.isFinite(Date.parse(observed))||!/(Z|[+-]\d\d:\d\d)$/.test(observed))throw Error('Missing source timestamp')
const data=validateResults(quotes).map(({bid,date,buyer,item,seller,rank,price,source,brand,model,manufacturer,lot})=>({bid,date,buyer,item,seller,rank,price,source,brand,model,manufacturer,lot}))
const r=await fetch('https://sovhjatbbgfqvsqinvmk.supabase.co/rest/v1/rpc/oem_update_results',{...options(),method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({writer,observed,data})})
if(!r.ok)throw Error('Upload failed '+r.status)
console.log(await r.json()?'Results published':'No newer results')
