import * as T from 'three'
import {star} from '../island-rail/parts.ts'

export const dazeSeconds=10,tossSeconds=.55
type Point={x:number,z:number}
// Whoever is caught by the train flies off in a small arc, sees stars for ten
// seconds and can only stagger about. Nothing is lost by it.
export function trainDaze(notice:(text:string)=>void){
 let since=-Infinity,now=0,from:Point={x:0,z:0},to={x:0,y:0,z:0}
 const halos=new Map<T.Object3D,{root:T.Group,start:number}>()
 const on=()=>now-since<dazeSeconds
 function halo(){
  const root=new T.Group(),shape=new T.ExtrudeGeometry(star(.17,.48),{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1})
  const gold=new T.MeshStandardMaterial({color:0xffcf3f,emissive:0xe08a00,emissiveIntensity:.55,roughness:.5}),mesh=new T.InstancedMesh(shape,gold,5)
  root.name='daze-stars';mesh.frustumCulled=false;root.add(mesh)
  return root
 }
 const spot=new T.Object3D()
 return {
  on,
  // Legs that will not go where they are told, and not at all while flying.
  steer(x:number,z:number,t:number):Point{
   now=t
   const age=t-since
   if(age>=dazeSeconds||age<0)return {x,z}
   if(age<1.5)return {x:0,z:0}
   const a=.75*Math.sin(age*2.3)*(1-age/dazeSeconds*.5),k=.5
   return {x:(x*Math.cos(a)-z*Math.sin(a))*k,z:(x*Math.sin(a)+z*Math.cos(a))*k}
  },
  hit(p:Point,side:Point,y:number,t:number){
   if(!on())notice('기차에 부딪혔어! 별이 빙글빙글…')
   now=since=t;from={x:p.x,z:p.z};to={x:side.x,y,z:side.z}
  },
  // Carries the player clear of the line; true while still in the air.
  toss(p:T.Vector3,t:number){
   const u=(t-since)/tossSeconds
   if(!(u>=0&&u<1))return false
   const k=1-(1-u)**2
   p.set(from.x+(to.x-from.x)*k,to.y,from.z+(to.z-from.z)*k)
   return true
  },
  // Stars and swaying for everybody in view, from the mark on their figure.
  draw(roots:readonly T.Object3D[],t:number){
   for(const root of roots){
    const dizzy=!!root.userData.dizzy&&root.visible;let h=halos.get(root)
    if(!dizzy){if(h)h.root.visible=false;continue}
    if(!h||!h.root.visible){
     if(!h){h={root:halo(),start:t};halos.set(root,h);root.add(h.root)}
     h.start=t;h.root.visible=true
    }
    const age=t-h.start,body=root.getObjectByName('portrait-body'),mesh=h.root.children[0] as T.InstancedMesh,air=Math.min(1,age/tossSeconds)
    if(body){
     body.position.y+=4*air*(1-air)*1.1
     body.rotation.x-=air<1?air*Math.PI*2:0
     body.rotation.z+=.15*Math.sin(age*3.4);body.rotation.x+=.07*Math.sin(age*2.6+1)
    }
    const grow=Math.min(1,Math.max(0,(age-.35)*3))
    for(let i=0;i<mesh.count;i++){
     const a=age*3.1+i*Math.PI*2/mesh.count
     spot.position.set(.62*Math.cos(a),2.62+.07*Math.sin(a*2+age*3),.62*Math.sin(a));spot.rotation.set(0,-a+Math.PI/2+age,.3*Math.sin(a));spot.scale.setScalar(grow*(i%2?.8:1.1));spot.updateMatrix();mesh.setMatrixAt(i,spot.matrix)
    }
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
}
