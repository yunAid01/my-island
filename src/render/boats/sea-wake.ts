import * as T from 'three'
import {heave,tideLine} from '../../world/harbor/marina.ts'

// Short tapered foam strips open into a V behind the stern, then drift and fade.
const life=1.9,count=30
function strips(){
 const p:number[]=[]
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const a=.13+i*.29,b=a+.21,xa=side*(.13+a*.72),xb=side*(.13+b*.72)
  p.push(xa-.05,0,-a,xa+.05,0,-a,xb,0,-b)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g
}
export function seaWake(parent:T.Object3D){
 let foam:{mesh:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>,born:number,wide:number}[]|undefined,next=0
 const last=new Map<number,number>()
 return {
  /** Called every frame for a boat under way; lays a strip now and then. */
  leave(who:number,x:number,z:number,yaw:number,stern:number,half:number,speed:number,t:number){
   if(speed<.5||t-(last.get(who)??-1)<Math.min(.16,Math.max(.065,.75/speed)))return
   last.set(who,t)
   if(!foam){const g=strips();foam=Array.from({length:count},()=>{const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0xdffff5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));mesh.visible=false;parent.add(mesh);return {mesh,born:-9,wide:1}})}
   const f=foam[next++%count]!;f.born=t;f.wide=Math.min(1.5,half*.8+speed*.03)
   f.mesh.position.set(x-Math.sin(yaw)*stern*.8,0,z-Math.cos(yaw)*stern*.8);f.mesh.rotation.y=yaw
  },
  tick(t:number,seconds:number){
   for(const f of foam??[]){
    const age=t-f.born,m=f.mesh;m.visible=age>=0&&age<life
    if(!m.visible)continue
    m.position.y=tideLine+heave(m.position.x,m.position.z,seconds)+.07;m.scale.setScalar((.7+age*.95)*f.wide);m.material.opacity=.6*(1-age/life)
   }
  }
 }
}
