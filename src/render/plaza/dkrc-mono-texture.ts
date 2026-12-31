import type * as T from 'three'
import {lateTexture} from './late-texture.ts'
let shared:T.Texture|undefined
// Both fixed flags and the running leader reuse the exact same black/white
// image; the original navy artwork remains available for non-flag uses.
export function dkrcMonoTexture(){
 if(typeof document==='undefined')return null
 return shared??=lateTexture(async()=>(await import('./dkrc-mono-data.ts')).dkrcMonoData)
}
