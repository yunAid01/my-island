// The two visitors have device-local keepsakes, separate from offline play and each other.
let prefix=''
export function selectGuestStorage(role:number){
 prefix=role===2||role===3?'kkuik.visitor.'+role+'.':''
}
export const islandStorage={
 getItem(key:string){return localStorage.getItem(prefix+key)},
 setItem(key:string,value:string){localStorage.setItem(prefix+key,value)}
}
