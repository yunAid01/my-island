import * as T from 'three'
import {group,box,shape} from '../pets/toys.ts'
import {plazaTree} from '../../world/land/walk.ts'
import {stages} from '../../world/homes/lanterns.ts'

const palette=[0xffbb4b,0xf87791,0xfff1ab,0x94ebdb,0x9c93ff]
const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
export function confetti(parent:T.Object3D,name:string){
 const paper=new T.InstancedMesh(new T.PlaneGeometry(.095,.17),new T.MeshBasicMaterial({side:T.DoubleSide}),84)
 paper.name=name
 paper.frustumCulled=false
 paper.visible=false
 parent.add(paper)
 const chip=new T.Object3D()
 for(let i=0;i<paper.count;i++)paper.setColorAt(i,new T.Color(palette[i%palette.length]!))
 const still=reduced()
 return (t:number,on:boolean)=>{
  paper.visible=on&&!still
  if(!paper.visible)return
  for(let i=0;i<paper.count;i++){
   const u=(t*.36+i*.618)%1,spin=t*(3+i%5)+i*3.17
   chip.position.set((i%2?1:-1)*(4.83-3.5*u)+Math.sin(spin*.4)*.6,5.36*(1-u*u)+.14,2.05*Math.cos(17*i)+u)
   chip.rotation.set(spin*.8,spin*.5,spin)
   chip.scale.setScalar(Math.min(1,u*7,(1-u)*7))
   chip.updateMatrix()
   paper.setMatrixAt(i,chip.matrix)
  }
  paper.instanceMatrix.needsUpdate=true
 }
}
export function festivalLights(scene:T.Scene){
 const root=group(scene,plazaTree.x,0,plazaTree.z+2.8)
 root.name='home-lanterns'
 const paper=new T.LatheGeometry([[0,-.33],[.17,-.32],[.29,-.21],[.35,0],[.29,.21],[.17,.32],[0,.33]].map(([r,y])=>new T.Vector2(r,y)),12)
 const row=stages.map((_,i)=>{
  const a=i/8*Math.PI
  const lamp=group(root,4.65*Math.cos(a),2.74+.55*Math.cos(a*2),1.04*Math.sin(a))
  const light=new T.Mesh(paper,new T.MeshBasicMaterial({color:palette[i%5]}))
  lamp.add(light)
  for(const s of [-1,1])box(lamp,0x904837,0,.325*s,0,.35,.079,.35)
  box(lamp,0xffc44f,0,-.504,0,.054,.32,.048)
  shape(lamp,new T.OctahedronGeometry(.11),0xc23942,0,-.65,0)
  return lamp
 })
 const shower=group(scene)
 const rain=confetti(shower,'home-confetti')
 const still=reduced()
 let end=-1,now=0
 return {celebrate(){end=now+6},frame(visible:boolean,t:number,count:number,point?:T.Vector3){
  now=t
  root.visible=visible&&count>0
  if(point)shower.position.copy(point)
  rain(t,visible&&t<end)
  row.forEach((lamp,i)=>{
   lamp.visible=i<count
   if(!still&&lamp.visible)lamp.position.y=2.72+.55*Math.cos(i*Math.PI/4)+.13*Math.sin(i*.7+2*t)
  })
 }}
}
