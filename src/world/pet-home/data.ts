// The pets' own house beside each home, in metres round the middle of its floor.
export const petHouse={half:1.62,deep:1.2,base:.17,wall:1.12,door:{half:.56,straight:.56}} as const
export const hooks=5
/** Where each satchel hangs, on the rail along the house's right side. */
export const hookAt=(i:number)=>({x:petHouse.half+.92,y:.76,z:(i-(hooks-1)/2)*.42})
