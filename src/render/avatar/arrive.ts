import type {DrawnAvatar} from '../../world/wardrobe/avatar.ts'

// The drawn cast comes with the later part of the game. Until it is here the
// player simply keeps their own face.
type Make=typeof import('./drawn.ts')['drawnLook']
let make:Make|undefined
export const drawnReady=import('./drawn.ts').then(m=>{make=m.drawnLook},()=>{ /* Everyone else is still there to play. */ })
export const drawnHere=()=>!!make
export const drawnLook=(key:DrawnAvatar)=>make!(key)
