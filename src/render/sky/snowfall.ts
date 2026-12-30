import * as T from 'three'

// A world-anchored periodic field, not a particle emitter attached to the player.
// Only far-off particles wrap as the focus crosses a boundary; visible particles
// stay in the same world coordinates at the same clock time.
const extent=64,half=extent/2
const mod=(x:number,n:number)=>((x%n)+n)%n
const wrap=(world:number,focus:number)=>focus+mod(world-focus+half,extent)-half
export function snowfall(scene:T.Object3D,reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches){
 const count=reduced?256:640
 const geometry=new T.BufferGeometry(),positions=new Float32Array(count*3)
 const attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',attr)
 const points=new T.Points(geometry,new T.PointsMaterial({color:0xffffff,size:.048,transparent:true,opacity:.8,depthWrite:false}))
 points.name='world-snowfall'
 points.frustumCulled=false
 scene.add(points)
 let seed=43519
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const data=Array.from({length:count},()=>({x:random()*extent-half,z:random()*extent-half,y:random()*12,phase:random()*Math.PI*2,speed:.65+.4*random()}))
 function tick(seconds:number,x:number,z:number){
  const t=seconds*(reduced?.25:1)
  for(let i=0;i<count;i++){
   const p=data[i]!,n=i*3
   positions[n]=wrap(p.x+.19*t+.33*Math.sin(t*.52+p.phase),x)
   positions[n+1]=mod(p.y-t*p.speed,12)-1
   positions[n+2]=wrap(p.z+.11*t+.24*Math.cos(t*.63+p.phase),z)
  }
  attr.needsUpdate=true
 }
 tick(0,0,0)
 return {points,tick}
}

// The same periodic world field as snow, drawn in one line batch. A shower
// moves the rain downward/with wind rather than the character or the camera.
export function rainfall(scene:T.Object3D,reduced=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches){
 const count=reduced?200:560
 const geometry=new T.BufferGeometry(),positions=new Float32Array(count*6)
 const attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',attr)
 const material=new T.LineBasicMaterial({color:0xc3edff,transparent:true,opacity:0,depthWrite:false})
 const lines=new T.LineSegments(geometry,material)
 lines.name='world-rainfall';lines.frustumCulled=false;lines.visible=false
 scene.add(lines)
 let seed=66701
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const data=Array.from({length:count},()=>({x:random()*extent-half,z:random()*extent-half,y:random()*16,speed:8+4*random(),length:.34+.36*random()}))
 function tick(seconds:number,x:number,z:number,strength:number){
  lines.visible=strength>.001
  if(!lines.visible)return
  material.opacity=strength*(reduced?.42:.68)
  const t=seconds*(reduced?.35:1)
  for(let i=0;i<count;i++){
   const p=data[i]!,n=i*6
   const u=wrap(p.x+.72*t,x),v=wrap(p.z+.29*t,z),y=mod(p.y-t*p.speed,16)-1
   positions[n]=u;positions[n+1]=y;positions[n+2]=v
   positions[n+3]=u-p.length*.72/p.speed;positions[n+4]=y+p.length;positions[n+5]=v-p.length*.29/p.speed
  }
  attr.needsUpdate=true
 }
 return {lines,tick}
}