import * as T from 'three'
import {warmShaders} from '../../render/draw/warm-shaders.ts'
import type {MainPort} from './account-main-port.ts'
type Stage={renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera,frame:()=>void,join:(account:MainPort)=>Promise<void>}
// Shaders are ready before the island is shown. A review account also draws one
// real frame and joins its room first.
export async function firstDraw(account:MainPort|undefined,{renderer,scene,camera,frame,join}:Stage){
 if(!account)return warmShaders(renderer,scene,camera)
 try{
  await account.prepare('compile');await warmShaders(renderer,scene,camera);await account.prepare('draw')
  frame();const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  await join(account)
 }catch(e){renderer.dispose();throw e}
}
