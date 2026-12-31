import * as T from 'three'
import {puddles} from './plan.ts'

// Every few seconds a drop falls into one of the puddles and rings run out.
export function drip(){
 const root=new T.Group(),skin=new T.MeshBasicMaterial({name:'cave-drop',color:0x9fdcec,transparent:true,opacity:.8,depthWrite:false})
 const drop=new T.Mesh(new T.SphereGeometry(.035,8,6).scale(1,1.8,1),skin)
 const rings=[0,1].map(()=>{const m=new T.Mesh(new T.RingGeometry(.88,1,28).rotateX(-Math.PI/2),skin.clone());root.add(m);return m})
 root.name='cave-drip';root.add(drop)
 return {root,tick(t:number){
  const every=2.7,n=Math.floor(t/every),u=t-n*every,p=puddles[((n%puddles.length)+puddles.length)%puddles.length]!,fall=.62
  const x=p.x+.3*p.r*Math.sin(n*2.4),z=p.z+.25*p.r*Math.cos(n*1.9)
  drop.visible=u<fall;drop.position.set(x,3.6*(1-(u/fall)**2),z)
  rings.forEach((m,i)=>{const v=(u-fall-i*.22)/1.1;m.visible=v>0&&v<1;if(m.visible){m.position.set(x,.002,z);m.scale.setScalar(.05+v*p.r*.5);m.material.opacity=.42*(1-v)}})
 }}
}
