export async function accountApi(path,body){
 const slowMatch=path==='friends/invite/respond'||/^friends\/match\/[^/]+\/join$/.test(path);
 const response=await fetch(`/api/auth/${path}`,{method:body?'POST':'GET',credentials:'same-origin',signal:AbortSignal.timeout(slowMatch?30000:10000),headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined});
 const result=await response.json().catch(()=>({code:'unavailable'}));
 if(!response.ok)throw Object.assign(new Error('Account request failed'),{code:result.code||'generic'});
 return result;
}
