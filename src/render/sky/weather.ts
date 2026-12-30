import {sandDrift} from '../land/sand-drift.ts'
import {weatherAge} from '../../world/sky/island-weather.ts'
import * as T from 'three'
import {height,type Region} from '../../world/land/terrain.ts'

export function weather(parent:T.Object3D,id:Region,seed:number,stage=parent){
 const reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 if(id==='desert')return sandDrift(parent,seed,reduced)
 const count=id==='ice'?205:110
 const geometry=id==='deep'?new T.TorusGeometry(1,.115,5,10):new T.IcosahedronGeometry(1,0)
 const palette={
  moon:[0xffeb98,0xb4dcff],lava:[0xff5920,0xffdb42],sky:[0xfffce3,0xffdf64],ice:[0xffffff,0xc9efff],
  amazon:[0xc6ff58,0xffee64],deep:[0x96f7ff,0xf3ffff],squirrel:[0xe76f22,0xffcc48],
  home:[0xffffff,0xffffff]
 }[id]
 const motes=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({transparent:true,opacity:.84}),count)
 motes.userData.owned=true
 motes.frustumCulled=false
 parent.add(motes)
 const m=new T.Object3D()
 const rand=(i:number)=>{const v= Math.sin(i*127.1+seed*9.3)*43758.54;return v-Math.floor(v)}
 const data=Array.from({length:count},(_,i)=>{
  const a=i*2.4,r=rand(i+13),s=rand(i+741)
  const d=id==='deep'?4+r*5:Math.sqrt(r)*10
  const x=d*Math.cos(a),z=d*Math.sin(a)
  motes.setColorAt(i,new T.Color(palette[i%2]!))
  return {a,r,s,x,z,y:height(id,x,z,seed)}
 })
 return (seconds:number)=>{
  const t=reduced?seconds*.17:seconds,cycle=weatherAge(id,seconds)
  const quake=id==='lava'&&!reduced&&cycle>=0&&cycle<2.8?.018*Math.sin(cycle*45)*Math.sin(cycle*Math.PI/2.8):0
  stage.position.x=quake
  if(id==='lava'){
   motes.visible=cycle>=1.7&&cycle<5.75
   if(!motes.visible)return
  }
  data.forEach(({a,r,s,x,z,y},i)=>{
   const u=(t*.19+s)%1
   m.rotation.set(0,0,0)
   m.scale.setScalar(.03+.044*r)
   if(id==='lava'){
    const p=(cycle-1.7-s*1.85)/2.2
    const d=p*(1.7+r*4)
    m.position.set(d*Math.cos(a),5.96+(4+5*r)*4*p*(1-p)-3*p,-2+d*Math.sin(a))
    m.scale.setScalar(p<0||p>1?.00001:.052+.126*s)
   }else if(id==='ice'){
    m.position.set(x+2*Math.sin(t*.74+s*6),11*(1-u),z+Math.sin(t+a))
   }else if(id==='deep'){
    m.position.set(x+.27*Math.sin(t+a),Math.max(-.63,y)+u*3.9,z)
    m.scale.setScalar(.09*Math.sin(u*Math.PI))
    m.rotation.y=t*.62+a
   }else if(id==='squirrel'){
    m.position.set(x+Math.sin(5*u+a),Math.max(0,y)+8*(1-u),z+Math.cos(10*u))
    m.scale.set(.145,.044,.089)
    m.rotation.set(a+t,t,a+u*4)
   }else{
    const sky=id==='sky'
    m.position.set(x+Math.cos(a+t*.55),sky?2+6*u:y+1.2+.86*Math.sin(t+a),z+Math.sin(t*.71+a))
    m.scale.setScalar((sky?.047:.083)*(.55+.45*Math.cos(a+3*t)))
   }
   m.updateMatrix()
   motes.setMatrixAt(i,m.matrix)
  })
  motes.instanceMatrix.needsUpdate=true
 }
}
