import * as T from 'three'

// Only discard foliage and landmark fragments between the eye and a walker, in view space.
export function sight(root:T.Object3D,actors:T.Group[],landmark?:T.Object3D){
 const leaves=new Set([0x15604b,0x298957,0x8ac345,0x7bbb47,0x30845b,0x189767,0x77c448,0xffc7af,0xff8991,0xec6377,0xe5792c,0xffbb38,0xc6472b])
 const enabled={value:0}
 const walkers={value:actors.map(a=>a.position)}
 const cloned=new WeakMap<T.MeshStandardMaterial,T.MeshStandardMaterial>()
 const configured=new WeakSet<T.MeshStandardMaterial>()
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  if(o instanceof T.InstancedMesh&&o.material instanceof T.MeshStandardMaterial&&leaves.has(o.material.color.getHex())){
   let m=cloned.get(o.material)
   if(!m){
    m=o.material.clone()
    cloned.set(o.material,m)
   }
   o.material=m
   o.userData.ownMaterial=true
  }else if(!o.userData.awayTree&&o.parent!==landmark||!(o.material instanceof T.MeshStandardMaterial))return
  const material:T.MeshStandardMaterial=o.material
  if(configured.has(material))return
  configured.add(material)
  // A material may already carry its own shading; the cutout is added on top.
  const shade=material.onBeforeCompile,own=Object.hasOwn(material,'customProgramCacheKey')?'/'+material.customProgramCacheKey():''
  material.customProgramCacheKey=()=>'sight-cutout'+own
  material.onBeforeCompile=(shader,renderer)=>{
   shade.call(material,shader,renderer)
   shader.uniforms.walkers=walkers
   shader.uniforms.reveal=enabled
   shader.fragmentShader='uniform vec3 walkers[2];\nuniform float reveal;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(reveal>.5){
     for(int i=0;i<2;i++){
      vec3 p=(viewMatrix*vec4(walkers[i]+vec3(0.,1.,0.),1.)).xyz;
      vec3 delta=-vViewPosition-p;
      float cut=1.-smoothstep(1.12,2.35,length(delta.xy));
      if(delta.z>-.35 && cut>fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
     }
    }
   `)
  }
 })
 return (show:boolean)=>{enabled.value=show?1:0}
}
