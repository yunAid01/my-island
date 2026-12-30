import {islandNow} from '../../island-time.ts'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {buntingPosts} from '../../world/park/park-footprints.ts'
import {nightGrade,nightGlow,keyLight,poolMaterial,type NightGrade} from '../sky/nightfall.ts'

// 꾸버랜드 by the hour, on the island's Korean clock. The painted sky dome,
// cloud banks, haze and lagoon are tinted by how far the hour's sky has
// moved from the noon palette; the sun and sky lights follow the grade; at
// night stars come out, and the bunting lamps along the promenade throw
// warm pools on the paving (the lamps themselves are always lit).
const noon=nightGrade(Date.UTC(2026,0,1,13-9))
const ratio=(a:T.Color,b:T.Color,out:T.Color)=>out.setRGB(Math.min(1.3,a.r/Math.max(.02,b.r)),Math.min(1.3,a.g/Math.max(.02,b.g)),Math.min(1.3,a.b/Math.max(.02,b.b)))

function stars(scene:T.Scene){
 const n=420,pos=new Float32Array(n*3)
 for(let i=0;i<n;i++){
  // Even spread over the upper sky, kept above the haze line.
  const u=(i*.618034)%1,v=((i*.754877)%1)*.82+.12,a=u*Math.PI*2,y=v,r=Math.sqrt(1-y*y)
  pos.set([Math.cos(a)*r*110,y*110,Math.sin(a)*r*110],i*3)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const mat=new T.PointsMaterial({color:0xeef2ff,size:1.5,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false})
 mat.userData.night={opacity:[0,.9]}
 const p=new T.Points(geo,mat);p.name='park-stars';p.frustumCulled=false;p.renderOrder=-9;p.visible=false
 p.onBeforeRender=(_r,_s,cam)=>{p.position.setFromMatrixPosition(cam.matrixWorld);p.updateMatrixWorld()}
 scene.add(p)
}
function pools(scene:T.Scene){
 const list:T.BufferGeometry[]=[]
 // Cast the warm wash inward onto the paving, not into the planters/sea.
 // The wider fairy-light wash bridges each existing string between posts.
 const at=(x:number,z:number,w:number,d:number)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);g.translate(x,.08,z);list.push(g)}
 for(const p of buntingPosts)at(p.x,p.z+1.3,7.8,5.8)
 for(let i=1;i<buntingPosts.length;i++){
  const a=buntingPosts[i-1]!,b=buntingPosts[i]!
  at((a.x+b.x)/2,a.z+1.6,Math.min(6.5,(b.x-a.x)*.72),3.3)
 }
 for(const s of [-1,1])for(const x of [2.865,12.931])at(x*s,13.65,6.3,5.5)
 const merged=mergeGeometries(list,false)!
 const m=new T.Mesh(merged,poolMaterial(0xffc978,.5));m.name='park-lamp-pools';m.renderOrder=3;m.visible=false;scene.add(m)
}

export function parkNight(scene:T.Scene,sky:T.HemisphereLight,sun:T.DirectionalLight){
 stars(scene);pools(scene)
 const glow=nightGlow(scene),grade=nightGrade(islandNow()),key=new T.Vector3(),tint=new T.Color(),haze=new T.Color()
 const dome=scene.getObjectByName('park-sky') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>|undefined
 const clouds=scene.getObjectByName('park-clouds') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>|undefined
 // Meadow detail uses an unlit vertex-colour material for mobile. Grade it
 // explicitly so the grass does not read as fluorescent at midnight.
 const meadow=scene.getObjectByName('park-meadow-marks') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>|undefined
 const meadowBase=meadow?.material.color.clone()
 const fog=scene.fog as T.Fog|null,fogBase=fog?.color.clone(),bgBase=scene.background instanceof T.Color?scene.background.clone():undefined
 const sea:{u:Record<string,{value:T.Color}>,base:Record<string,T.Color>}[]=[]
 scene.traverse(o=>{
  const m=(o as T.Mesh).material as T.ShaderMaterial|undefined
  if(m?.uniforms?.lagoon)sea.push({u:m.uniforms as never,base:Object.fromEntries(['lagoon','reef','ocean','abyss'].map(k=>[k,(m.uniforms[k]!.value as T.Color).clone()]))})
 })
 // Noon keeps the park's own light colours; other hours shift them by the grade.
 const base={sky:sky.intensity,sun:sun.intensity,dist:sun.position.length(),skyColor:sky.color.clone(),ground:sky.groundColor.clone(),sunColor:sun.color.clone()},shift=new T.Color()
 function apply(g:NightGrade){
  ratio(g.haze,noon.haze,haze)
  tint.copy(ratio(g.zenith,noon.zenith,tint)).add(haze).multiplyScalar(.5)
  dome?.material.color.copy(tint)
  clouds?.material.color.copy(ratio(g.cloud,noon.cloud,new T.Color()))
  if(meadow&&meadowBase)meadow.material.color.copy(meadowBase).multiplyScalar(1-.74*g.night)
  if(fog&&fogBase)fog.color.copy(fogBase).multiply(haze)
  if(bgBase&&scene.background instanceof T.Color)scene.background.copy(bgBase).multiply(haze)
  for(const s of sea){
   for(const k in s.base)s.u[k]!.value.copy(s.base[k]!).lerp(g.zenith,.2*g.night).multiplyScalar(1-.7*g.night)
   // Foam catches what light there is; glints follow the sun or moon.
   s.u.foamTint?.value.setHex(0xedfff7).multiply(haze).multiplyScalar(1-.62*g.night)
   s.u.glintTint?.value.copy(g.sun).multiplyScalar(g.sunDir.y>.05?1:.6)
  }
  sky.color.copy(base.skyColor).multiply(ratio(g.sky,noon.sky,shift));sky.groundColor.copy(base.ground).multiply(ratio(g.ground,noon.ground,shift));sky.intensity=base.sky*g.skyI
  sun.color.copy(base.sunColor).multiply(ratio(g.sun,noon.sun,shift));sun.intensity=base.sun*g.sunI;sun.position.copy(keyLight(g,key)).multiplyScalar(base.dist)
  glow(g.night)
 }
 apply(grade)
 return {grade:()=>grade,setTime(epochMs:number){apply(nightGrade(epochMs,grade))}}
}
