import type * as T from 'three'
import {workPicture} from '../../src/render/build/works/index.ts'
import {windowGlow} from '../../src/render/parts/window-glow.ts'
export function row(){
 windowGlow(.6)
 const at=[-13,-3.5,4.5,12];return at.map((x,i)=>{const object:T.Object3D=workPicture(320+i);object.rotation.y=.35;return {name:['deck','tower','swing','spring'][i]!,object,x}})
}
