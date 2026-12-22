export function validate({rows,departments}){
 const ids=new Set(),districts=new Set()
 if(!Array.isArray(rows)||!Array.isArray(departments))throw Error('Invalid snapshot')
 for(const [n,id,c,q,s,e,d,k] of rows){
 if(typeof n!=='string'||!n||ids.has(n)||!Number.isSafeInteger(id)||typeof c!=='string'||!c.trim()||!(q===null||Number.isFinite(q))||typeof departments[d]!=='string'||!Number.isInteger(k)||k<0||k>4||![s,e].every(t=>/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)&&Number.isFinite(Date.parse(t+'+05:30')))||s>=e)throw Error('Invalid bid')
 ids.add(n);districts.add(k)
 }
 if(districts.size!==5)throw Error('Missing districts')
}
export function review(saved,open){
 const byBid=new Map(open.map(b=>[b.n,b]))
 return Object.values(saved).filter(x=>['Review','Preparing'].includes(x.stage)).map(x=>{
 const b=byBid.get(x.bid)
 return {...x,reason:!b?'Verify status':Date.parse(b.e)!==Date.parse(x.deadline)?'Deadline changed':b.left===0?'Due today':b.left===1?'Due tomorrow':''}
 }).filter(x=>x.reason)
}
