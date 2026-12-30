import * as T from 'three'
import type {friend} from '../people/friends.ts'

// Reusable comic scoop: broad soft rectangular rim, woven mesh and wooden grip.
const scoops=new WeakMap<T.Object3D,T.Group>()
function scoopProp(root:T.Object3D){
 const existing=scoops.get(root);if(existing)return existing
 const scoop=new T.Group();scoops.set(root,scoop);scoop.name='pet-comic-scoop'
 const rim=new T.MeshBasicMaterial({color:0xf1c798}),mesh=new T.MeshBasicMaterial({color:0x91d5cf})
 const beam=(w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material)=>{
  const part=new T.Mesh(new T.BoxGeometry(w,h,d),mat);part.position.set(x,y,z);scoop!.add(part)
 }
 beam(.65,.04,.045,0,0,.24,rim);beam(.65,.04,.045,0,0,-.24,rim)
 for(const side of [-1,1])beam(.045,.04,.52,side*.32,0,0,rim)
 for(let i=-3;i<=3;i++)beam(.009,.009,.48,i*.087,-.025,0,mesh)
 for(let i=-2;i<=2;i++)beam(.60,.009,.009,0,-.025,i*.09,mesh)
 beam(.055,.055,.44,0,0,-.47,rim)
 return scoop
}

// Borrow the dressed model only during the draw. Its trail, daycare, ownership
// and the next animation frame all keep the normal ground coordinates.
export function drawDash(actor:Pick<ReturnType<typeof friend>,'root'|'cradle'>,pet:T.Group,t:number,draw:()=>void,intro=1){
 const p=actor.root.position,yaw=actor.root.rotation.y
 const position=pet.position.clone(),rotation=pet.quaternion.clone(),scale=pet.scale.clone()
 const shade=pet.getObjectByName('contact-shade'),visible=shade?.visible
 actor.cradle()
 if(shade)shade.visible=false
 const rise=intro*intro*(3-2*intro)
 pet.scale.copy(scale).lerp(scale.clone().setScalar(.57),rise)
 pet.position.set(p.x+.59*Math.sin(yaw),p.y+.39+.026*Math.sin(t*10),p.z+.59*Math.cos(yaw))
 pet.position.lerp(position,1-rise)
 pet.rotation.set(-.14,yaw,.045*Math.sin(7*t))
 const prop=intro<.8?scoopProp(actor.root):undefined
 if(prop){prop.position.set(0,.12+.22*rise,.66);prop.rotation.x=-.2+.5*rise;actor.root.add(prop)}
 try{draw()}finally{
  if(prop)actor.root.remove(prop)
  if(shade)shade.visible=!!visible
  pet.position.copy(position);pet.quaternion.copy(rotation);pet.scale.copy(scale)
 }
}

const baitProps=new WeakMap<T.Object3D,T.Group>()
/** Cute snack on a bobber line, not a fish hook. */
export function drawBait(actor:Pick<ReturnType<typeof friend>,'root'>,t:number,draw:()=>void){
 let baitProp=baitProps.get(actor.root)
 if(!baitProp){
  baitProp=new T.Group();baitProps.set(actor.root,baitProp);baitProp.name='pet-treat-bobber'
  const bead=new T.Mesh(new T.SphereGeometry(.075,8,6),new T.MeshBasicMaterial({color:0xef9276}));bead.position.y=.12
  const treat=new T.Mesh(new T.BoxGeometry(.16,.105,.10),new T.MeshBasicMaterial({color:0xe2b47f}))
  const line=new T.Mesh(new T.CylinderGeometry(.006,.006,.34,5),new T.MeshBasicMaterial({color:0xf1eddb}));line.position.y=.29
  baitProp.add(bead,treat,line)
 }
 const prop=baitProp;prop.position.set(.3,.44+.04*Math.sin(t*8),.78);actor.root.add(prop)
 try{draw()}finally{actor.root.remove(prop)}
}
