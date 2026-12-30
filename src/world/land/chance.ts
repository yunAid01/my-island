// Dice that fall the same way for everybody: one seed, one row of numbers from 0 to 1.
// The two rows differ, and what stands on the islands depends on them. Keep both as they are.
export function sown(seed:number){
 let n=seed
 return ()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296
}
export function rolled(seed:number){
 let n=seed
 return ()=>(n=n*16807%2147483647)/2147483647
}
