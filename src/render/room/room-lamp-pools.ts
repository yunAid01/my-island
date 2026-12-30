import * as T from 'three'

// Every lamp that is on wears a soft halo, but only the first few cast real
// light. The order is fixed, so walking about never recompiles a material.
export const lampLimit=4
let halo:T.DataTexture|undefined
function glowTexture(){
 const size=64,data=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++){
  const x=(i%size+.5)/size*2-1,y=(Math.floor(i/size)+.5)/size*2-1
  data.set([255,255,255,Math.round(255*Math.max(0,1-Math.hypot(x,y))**2.2)],4*i)
 }
 const map=new T.DataTexture(data,size,size)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
export function lampPools(root:T.Object3D){
 const glows=new Map<T.PointLight,T.Sprite>()
 return ()=>{
  let used=0
  const found:T.PointLight[]=[]
  root.traverseVisible(o=>{if(o instanceof T.PointLight)found.push(o)})
  for(const [light,sprite] of glows){
   let ancestor:T.Object3D|null=light
   while(ancestor&&ancestor!==root)ancestor=ancestor.parent
   if(!ancestor){sprite.removeFromParent();sprite.material.dispose();glows.delete(light)}
   else sprite.visible=light.visible&&light.intensity>.1
  }
  for(const light of found){
   let sprite=glows.get(light)
   if(!sprite){
    halo??=glowTexture()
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
