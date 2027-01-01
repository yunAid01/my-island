import {PlaneGeometry} from 'three'
import {cushion as laid,rock as hewn} from '../parts/soft-shapes.ts'

// Laid stones and rounded rocks. Far away only the face of each is worth drawing;
// `plainly` makes a piece that way, with every colour as it was.
let plain=false
const face=new PlaneGeometry(1,1)
export function plainly<R>(make:()=>R):R{plain=true;try{return make()}finally{plain=false}}
export const roundness=()=>plain?3:6
export const cushion:typeof laid=(k,c,x,y,z,w,h,out=.05,ease=.035,vary=.05)=>{
 if(!plain)return laid(k,c,x,y,z,w,h,out,ease,vary)
 const g=face.clone().scale(w-ease,h-ease,1);k.put(g,c,x,y,z+out,undefined,vary);g.dispose()
}
export const rock:typeof hewn=(k,c,x,y,z,w,h,d,o)=>{
 if(!plain)return hewn(k,c,x,y,z,w,h,d,o)
 // The same roll of the dice as the round one, so that later colours agree.
 k.roll();k.box(c,x,y,z,w*.97,h*.97,d*.97)
}
