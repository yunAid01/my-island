// Public packets carry only the current visual swing phase; rewards and ore are private.
export const mineFrom=.14,mineContact=.9,mineUntil=1.5,minePace=1.75
export const mineLoop=mineUntil-mineFrom
export const swingTime=(age:number)=>mineFrom+Math.max(0,age)*minePace%mineLoop
export const strikesBy=(age:number)=>Math.max(0,Math.floor((age*minePace-(mineContact-mineFrom))/mineLoop)+1)
export function validMineMotion(zone:string,room:unknown,phase:number){return zone==='room'&&room==='shop:mine'&&Number.isFinite(phase)&&phase>=mineFrom&&phase<mineUntil}
export function advanceMineSwing(phase:number,seconds:number){return mineFrom+(Math.max(0,phase-mineFrom)+Math.max(0,seconds)*minePace)%mineLoop}
