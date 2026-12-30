import * as T from 'three'
import {islandWeather,islandSky} from '../../island-time.ts'
import {nightfall} from '../../world/sky/sunlight.ts'
import type {SunTone} from '../../world/sky/sunlight.ts'

// Day and night for the travel scenes (미래도시, 꾸버랜드), on the same
// Korean clock as the island. A palette per hour sets the sky, haze, clouds,
// sun or moon light and sky light; materials that light up after dark carry
// their own range in userData.night and are found once by nightGlow().
type Palette={zenith:number,haze:number,cloud:number,sun:number,sunI:number,sky:number,ground:number,skyI:number}
const palettes:Record<SunTone,Palette>={
 day:    {zenith:0x4c95d6,haze:0xcfe5ec,cloud:0xfffdf8,sun:0xffead5,sunI:1,  sky:0xfff7e7,ground:0xb6c9de,skyI:1},
 morning:{zenith:0x6f9fd8,haze:0xf1d9c8,cloud:0xffe7d9,sun:0xffd2a6,sunI:.8, sky:0xffe9d9,ground:0xb7b9d0,skyI:.85},
 sunset: {zenith:0x5170b4,haze:0xf3ae86,cloud:0xffb48c,sun:0xff9a5c,sunI:.68,sky:0xffc8a8,ground:0x8f93b8,skyI:.72},
 dusk:   {zenith:0x232e5c,haze:0x7f6a96,cloud:0x8f78a2,sun:0xa48ad0,sunI:.22,sky:0x9a94cc,ground:0x4a4f78,skyI:.46},
 night:  {zenith:0x0a1330,haze:0x1c2847,cloud:0x323f60,sun:0xa4b8ff,sunI:.16,sky:0x7088cc,ground:0x262d4c,skyI:.34}
}
const mixed=new T.Color()
const blend=(a:number,b:number,k:number,out:T.Color)=>out.setHex(a).lerp(mixed.setHex(b),k)
export type NightGrade={hour:number,night:number,zenith:T.Color,haze:T.Color,cloud:T.Color,sun:T.Color,sunI:number,sky:T.Color,ground:T.Color,skyI:number,sunDir:T.Vector3,moonDir:T.Vector3}
export function nightGrade(epochMs:number,out?:NightGrade):NightGrade{
 const {hour,night,from,to,mix}=nightfall(epochMs,islandWeather()),a=palettes[from],b=palettes[to]
 const g=out??{hour,night,zenith:new T.Color(),haze:new T.Color(),cloud:new T.Color(),sun:new T.Color(),sunI:1,sky:new T.Color(),ground:new T.Color(),skyI:1,sunDir:new T.Vector3(),moonDir:new T.Vector3()}
 g.hour=hour;g.night=night
 for(const k of ['zenith','haze','cloud','sun','sky','ground'] as const)blend(a[k],b[k],mix,g[k])
 g.sunI=a.sunI+(b.sunI-a.sunI)*mix;g.skyI=a.skyI+(b.skyI-a.skyI)*mix
 const {cloud,haze}=islandSky()
 g.sunI*=1-.38*cloud
 g.zenith.lerp(g.haze,haze)
 // The sun rises in the east and sets in the west; the moon
 // keeps a high southern arc through the night so the key light never drops.
 const angle=(hour-12)*Math.PI/12
 g.sunDir.set(-Math.sin(angle),Math.cos(angle)*.9+.08,.45).normalize()
 g.moonDir.set(Math.sin(angle)*.6,.75,.5).normalize()
 return g
}
// Where the key light comes from: the sun while it is up, then the moon.
export function keyLight(g:NightGrade,out:T.Vector3){
 return out.copy(g.sunDir.y>.05?g.sunDir:g.moonDir)
}

export type NightSpec={emissive?:readonly [number,number],opacity?:readonly [number,number],uniform?:{value:number}}
export function lightsUp<M extends T.Material>(m:M,spec:NightSpec){m.userData.night=spec;return m}
// Every material under root that lights up after dark, set together.
export function nightGlow(root:T.Object3D){
 const found=new Map<T.Material,NightSpec>(),owners=new Map<T.Material,T.Object3D[]>()
 root.traverse(o=>{
  const m=(o as T.Mesh).material;if(!m)return
  for(const mat of Array.isArray(m)?m:[m])if(mat.userData.night){found.set(mat,mat.userData.night);owners.set(mat,[...owners.get(mat)??[],o])}
 })
 let last=-1
 return (night:number)=>{
  if(Math.abs(night-last)<.002)return
  last=night
  for(const [m,s] of found){
   if(s.emissive)(m as T.MeshStandardMaterial).emissiveIntensity=s.emissive[0]+(s.emissive[1]-s.emissive[0])*night
   if(s.opacity){const o=s.opacity[0]+(s.opacity[1]-s.opacity[0])*night;m.opacity=o;for(const node of owners.get(m)!)node.visible=o>.01}
   if(s.uniform)s.uniform.value=night
  }
 }
}
// Soft round light cast on the ground (lamp pools, headlight throw): a
// radial falloff texture shared by every pool.
let poolTexture:T.Texture|undefined
export function poolMap(){
 if(poolTexture)return poolTexture
 const n=64,data=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1,d=Math.min(1,Math.hypot(x,y)),a=Math.pow(1-d,1.6)
  data.set([255,255,255,Math.round(a*255)],(j*n+i)*4)
 }
 poolTexture=new T.DataTexture(data,n,n);poolTexture.needsUpdate=true
 return poolTexture
}
export function poolMaterial(color:number,peak:number){
 return lightsUp(new T.MeshBasicMaterial({color,map:poolMap(),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,fog:true}),{opacity:[0,peak]})
}
