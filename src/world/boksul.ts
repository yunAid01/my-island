export type BoksulLook='sheep'|'pajamas'
export const isBoksulLook=(v:unknown):v is BoksulLook=>v==='sheep'||v==='pajamas'
