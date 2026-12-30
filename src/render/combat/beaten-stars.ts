import {MathUtils,type Object3D} from 'three'
import {carve} from '../parts/carvings.ts'
import {group} from '../pets/toys.ts'

const {smoothstep:smooth}=MathUtils
/** Rises to one at the peak and is back at nothing at the end. */
export function pulse(t:number,peak:number,end:number){
 return smooth(t,0,peak)*(1-smooth(t,peak,end))
}
/** The ring of sparks that bursts from a beaten arena monster. */
export function beatenStars(parent:Object3D){
 const poof=group(parent)
 const stars=Array.from({length:9},(_,k)=>carve('spark',poof,k%2?0xffe270:0xfffbe3,0,0,0,.11,.17,.067))
 return (since:number,x:number,y:number,z:number)=>{
  poof.visible=since>=0&&since<.78
  if(poof.visible)stars.forEach((star,i)=>{
   const a=i*Math.PI*2/stars.length,r=.16+1.07*smooth(since,0,.613)
   star.position.set(x+Math.sin(a)*r,y+.82+Math.cos(a)*r+.49*since,z+.52)
   star.rotation.z=since*4+a
   star.scale.set(.11,.17,.067).multiplyScalar(pulse(since,.264,.766))
  })
 }
}
