// Append-only profile JSON: physical fish are moved, not copied into a second inventory.
export const tankCapacity=8
export function validHomeTank(value,known){return Array.isArray(value)&&value.length<=tankCapacity&&Object.keys(value).length===value.length&&Array.from(value).every(name=>typeof name==='string'&&known(name))}
export function validTankJournal(tank,book,known){
 if(!validHomeTank(tank,known)||!book||typeof book!=='object')return false
 const counts=new Map()
 for(const name of tank)counts.set(name,(counts.get(name)??0)+1)
 for(const [name,n] of counts){const e=book[name];if(!e||!Number.isSafeInteger(e.count)||e.count<0||!Number.isSafeInteger(e.total)||e.count+n+Number(!!e.donated)>e.total)return false}
 return true
}
