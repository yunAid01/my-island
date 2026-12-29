import * as T from 'three'
import type {Fighter} from './move-pose.ts'
export type Body=Omit<Fighter,'grip'>
type State={since:number,hurt:number,push:number,stars?:T.InstancedMesh}
const states=new WeakMap<T.Object3D,State>(),spot=new T.Object3D(),count=5
let gold:T.MeshBasicMaterial|undefined,shape:T.BufferGeometry|undefined
function halo(root:T.Object3D){
 if(!shape){
  const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.075:.17,a=i*Math.PI/5;s[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
  shape=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false});gold=new T.MeshBasicMaterial({color:0xffcf3f,toneMapped:false})
 }
 const stars=new T.InstancedMesh(shape,gold,count);stars.name='woozy-stars';stars.frustumCulled=false;root.add(stars)
 return stars
}
const of=(root:T.Object3D)=>{let s=states.get(root);if(!s)states.set(root,s={since:NaN,hurt:-9,push:1});return s}
/** A blow just taken: the body snaps away from it. `ahead` is 1 when it came from the front. */
export function flinch(root:T.Object3D,now:number,ahead:number){const s=of(root);s.hurt=now;s.push=ahead}
/** Sits a fallen figure up with stars around its head. The fall itself is the one everybody
 *  already sees online, so a friend's dizzy spell shows without a new message. */
export function woozyPose(root:T.Object3D,{body,head,arms,limbs}:Body,now:number,own:boolean){
 const fallen=own||root.rotation.z>.12;let s=states.get(root)
 if(!fallen&&!s)return
 s??=of(root)
 const flown=now-s.hurt
 if(flown<.45){const k=(1-flown/.45)**2;body.rotation.x-=.62*k*s.push;head.rotation.x-=.3*k*s.push;body.position.y+=.16*Math.sin(Math.PI*Math.min(1,flown/.22))*k;arms.forEach((a,i)=>{a.rotation.z+=(i?1:-1)*1.3*k})}
 if(!fallen){s.since=NaN;if(s.stars)s.stars.visible=false;return}
 if(!(now>=s.since))s.since=now
 const age=now-s.since
 // A short stumble on shaking ground is over before anyone would sit up from it.
 if(!own&&age<1)return
 root.rotation.z=0
 const u=T.MathUtils.smoothstep(age,own?0:1,own?.4:1.3),sway=.13*Math.sin(age*2.7)*u
 body.position.y=T.MathUtils.lerp(body.position.y,-.3,u);body.rotation.set(-.12*u+.05*Math.sin(age*2.1),.1*Math.sin(age*1.3)*u,sway)
 head.rotation.set(.12*Math.sin(age*2.7+.8)-.06,.2*Math.sin(age*1.9)*u,-.9*sway)
 arms.forEach((a,i)=>{a.rotation.x=T.MathUtils.lerp(a.rotation.x,.35,u);a.rotation.z=T.MathUtils.lerp(a.rotation.z,(i?1:-1)*.75,u)})
 limbs.forEach((l,i)=>l.place(.06*u,.52*u,-1.25*u+.08*Math.sin(age*3+i),.07*u))
 s.stars??=halo(root);s.stars.visible=true
 for(let i=0;i<count;i++){
  const a=age*3.1+i*Math.PI*2/count;spot.position.set(.72*Math.cos(a),1.98+.07*Math.sin(a*2+age*3),.72*Math.sin(a))
  spot.rotation.set(0,-a+Math.PI/2+age,.3*Math.sin(a));spot.scale.setScalar(u*(i%2?.8:1.1));spot.updateMatrix();s.stars.setMatrixAt(i,spot.matrix)
 }
 s.stars.instanceMatrix.needsUpdate=true
}
