import * as T from 'three'

const covers=new WeakSet<T.Object3D>(),solid=new WeakSet<T.Object3D>()
const walkers=new WeakMap<T.Camera,T.Vector3>()
export function cover(root:T.Object3D){
 root.traverse(o=>{if(o instanceof T.Mesh)covers.add(o)})
}
/** These are never cut open, whatever paint they wear: their lens finds its own way round. */
export function whole(root:T.Object3D){root.traverse(o=>{solid.add(o)})}
export const isCover=(o:T.Object3D)=>covers.has(o)
export function focusWalker(camera:T.Camera,feet:T.Vector3){walkers.set(camera,feet)}

// Cut only pixels between the player and the lens. Project each fragment
// onto the player's depth plane, so a close branch cannot fill the screen.
export function walkerWindow(){
 const walkerEye={value:new T.Vector3()}
 const variants=new WeakMap<T.Material,T.Material>()
 function begin(camera:T.Camera){
  const p=walkers.get(camera)
  if(!p){walkerEye.value.set(0,0,0);return}
  walkers.delete(camera)
  camera.updateWorldMatrix(true,false)
  walkerEye.value.set(p.x,p.y+1,p.z).applyMatrix4(camera.matrixWorldInverse)
 }
 function paint(o:T.Object3D,m:T.Material){
  if(!(m instanceof T.MeshStandardMaterial)||solid.has(o)||!covers.has(o)&&m.name!=='house-paint'&&m.name!=='orchard-bark-leaves-fruit')return m
  const known=variants.get(m)
  if(known)return known
  // Keep live light, wind and grain uniforms. Shared actor materials and
  // depth passes must keep the original shader.
  const own=Object.create(m) as T.Material
  own.customProgramCacheKey=()=>m.customProgramCacheKey()+':walker'
  own.onBeforeCompile=(s,r)=>{
   m.onBeforeCompile(s,r)
   s.uniforms.walkerEye=walkerEye
   s.fragmentShader='uniform vec3 walkerEye;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(walkerEye.z<-.1 && -vViewPosition.z>walkerEye.z+.12 && dot(-vViewPosition-walkerEye,viewMatrix[1].xyz)>-.8){
     float ratio=isOrthographic?1.:-walkerEye.z/max(.01,vViewPosition.z);
     vec2 gap=(-vViewPosition.xy*ratio-walkerEye.xy)*vec2(1.,.77);
     float fade=smoothstep(.99,1.52,length(gap));
     if(fade<=fract(dot(floor(gl_FragCoord.xy),vec2(.754877666,.569840296))))discard;
    }
   `)
  }
  variants.set(m,own)
  return own
 }
 return {begin,paint,end:()=>walkerEye.value.set(0,0,0)}
}
