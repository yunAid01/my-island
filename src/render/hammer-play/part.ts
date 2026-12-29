// The toy hammer's look follows the island's first download. Nobody meets a
// friend before it lands; until then a swing is only its sync and its rules.
type Rig=typeof import('./rig.ts').hammerRig
let rig:Rig|undefined
export const hammerPart=import('./rig.ts').then(m=>{rig=m.hammerRig},()=>{})
export const hammerRig=()=>rig
