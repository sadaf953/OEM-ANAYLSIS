import {validate} from '../src/feed.js'
import {OPEN_ROWS,DEPTS,READ_AT} from '../src/gemData.js'
const {FEED_SECRET:writer,OEM_KEY:apikey,OEM_URL:url}=process.env
if(!writer||!apikey||url!=='https://sovhjatbbgfqvsqinvmk.supabase.co')throw Error('Check feed settings')
const data={rows:OPEN_ROWS,departments:DEPTS}
validate(data)
if(Date.now()-Date.parse(READ_AT)>1800000)throw Error('Stale read')
const response=await fetch(url+'/rest/v1/rpc/oem_publish',{method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({writer,observed:READ_AT,data})})
if(!response.ok||await response.json()!==true)throw Error('Snapshot not accepted '+response.status)
