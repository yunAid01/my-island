// The account preview full-profile CAS is NOT a reward authority.
// Only already-owned outfits and one bounded estate-local appearance choice
// can change via the generic profile transport. Every other game change
// must have its own server-validated domain action.
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b))
export function permittedAccountCosmetics(current,next){
 if(!current||!next||typeof next!=='object'||Array.isArray(next))return false
 const before=current.wardrobe,after=next.wardrobe
 if(!before||!after||!Array.isArray(before.owned)||!Number.isInteger(after.wearing)||!before.owned.includes(after.wearing)||
  !Array.isArray(current.looks)||!Array.isArray(next.looks)||!Number.isInteger(next.looks[0])||next.looks[0]<0||next.looks[0]>2)return false
 const allowed=structuredClone(current)
 allowed.wardrobe.wearing=after.wearing;allowed.looks[0]=next.looks[0]
 return same(allowed,next)
}
