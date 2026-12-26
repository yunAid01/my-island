export type FarmPreviewMode=''|'free'|'fixed'
// A query parameter is an opt-in, never a server authorization.
export function admittedFarmMode(server:unknown,optIn:boolean):FarmPreviewMode{
 return optIn&&(server==='free'||server==='fixed')?server:''
}
