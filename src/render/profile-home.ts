// Postgres jsonb can reorder object keys. Arrays, including the crop counters, are ordered.
export function sameSave(a:unknown,b:unknown){
 const canonical=(s:unknown)=>JSON.stringify(s,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
  ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
 return canonical(a)===canonical(b)
}
