export type PresentRounds={paid:number[],at:number[]}
export type PresentCommand={op:'presentRead'}|{op:'presentClaim',seen:number}
export type PresentReply={paid:number,left:number}
export const presentCount:number,presentMiles:number,presentRest:number
export const presentOps:readonly string[]
export function emptyRounds(people?:number):PresentRounds
export function validRounds(v:unknown):v is PresentRounds
export function validPresentCommand(c:unknown):c is PresentCommand
export function presentCommand(store:PresentRounds,player:number,c:PresentCommand,now:number):{write:boolean,result:PresentReply}
export function receivePresent(home:{miles:number,presents?:number},reply:PresentReply):boolean
export function waitText(ms:number):string
