// Never read another pair's cached profiles or device-local keepsakes.
let prefix=''
export function selectGuestStorage(role:number){
 prefix=role===2||role===3?'kkuik.visitor.'+role+'.':''
}
export const storageKey=(key:string)=>prefix+key
export const islandStorage={
 getItem(key:string){return localStorage.getItem(prefix+key)},
 setItem(key:string,value:string){localStorage.setItem(prefix+key,value)}
}

// Two seat indices drive vehicles, inventories and interiors for either pair.
export function seatNames(){
 return prefix?['효선','혜린'] as const:['윤꾸익','박꾸익'] as const
}
export function seatRole(seat:number){
 return (prefix?2:0)+seat
}
