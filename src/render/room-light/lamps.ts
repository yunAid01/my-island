// Soft lamp light inside the home.
import * as T from 'three'
import {image} from './canvas.ts'

// Every lamp that is on wears a soft halo, but only the first few cast real
// light. The order is fixed, so walking about never recompiles a material.
export const lampLimit=4
let halo:T.DataTexture|undefined
export function lampPools(root:T.Object3D){
 const glows=new Map<T.PointLight,T.Sprite>()
 return ()=>{
  let used=0
  const found:T.PointLight[]=[]
  root.traverseVisible(o=>{if(o instanceof T.PointLight)found.push(o)})
  for(const [light,sprite] of glows)sprite.visible=light.visible&&light.intensity>.1
  for(const light of found){
   let sprite=glows.get(light)
   if(!sprite){
    halo??=image(64,(x,y)=>[255,255,255,255*Math.max(0,1-Math.hypot(x,y))**2.2])
    sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color:light.color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    sprite.name='lamp-halo'
    sprite.position.copy(light.position).setX(0)
    sprite.scale.setScalar(2.1)
    light.parent!.add(sprite)
    glows.set(light,sprite)
   }
   const on=light.intensity>.1
   sprite.visible=on
   sprite.material.opacity=Math.min(.34,light.intensity*.075)
   // Layers, not visibility: each lamp's own switch keeps driving the latter.
   light.layers.set(on&&used++<lampLimit?0:31)
  }
 }
}
// A stand lamp owns its shade material and one small pool of orange light.
export function lampGlow(){
 const shade=new T.MeshStandardMaterial({color:0xffb951,emissive:0xff9a3a,emissiveIntensity:.5,roughness:.83})
 const light=new T.PointLight(0xffa450,2,7,1.15)
 light.name='lamp-glow'
 light.position.set(0,1.05,.5)
 return {shade,light,dark(on:boolean){
  light.intensity=on?4.4:1
  shade.emissiveIntensity=on?1.15:.42
 }}
}
