export type MemberId='jiwon'|'yejin'|'seoyeon'|'beomjin'|'taeyoung'|'hyoseon'|'hyerin'|'kyungmin'|'jinju'
export type FourWorldId='dkrc'|'janghowon'|'healing'|'boksul'
export const memberNames:Readonly<Record<MemberId,string>>
export const fourWorlds:Readonly<Record<FourWorldId,{readonly label:string,readonly members:readonly MemberId[]}>>
export function isFourWorld(id:unknown):id is FourWorldId
export function seatsOf(id:unknown):number
