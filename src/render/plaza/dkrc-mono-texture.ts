import * as T from 'three'
import {dkrcMonoData} from './dkrc-mono-data.ts'
let shared:T.Texture|undefined
// Both fixed flags and the running leader reuse the exact same black/white
// image; the original navy artwork remains available for non-flag uses.
export function dkrcMonoTexture(){
 if(typeof document==='undefined')return null
 if(!shared){
  shared=new T.TextureLoader().load(dkrcMonoData)
  shared.colorSpace=T.SRGBColorSpace;shared.anisotropy=4
 }
 return shared
}
