import * as T from 'three'
import {grainTile} from '../parts/material-grain.ts'

// A wrapped field of lobed leaves between the actual sprays on the silhouette.
// Bake the midrib, two halves and contact shade once, including the tile edges.
let leaves:T.DataTexture|undefined
function canopy(){
 if(leaves)return leaves
 const n=128,data=new Uint8Array(n*n).fill(127)
 for(let i=1;i<=157;i++){
  const x=i*.618034*n,y=i*.414214*n,a=i*2.397
  const u=Math.cos(a),v=Math.sin(a),w=6+2*Math.cos(i*17)
  for(let j=-10;j<=10;j++)for(let k=-10;k<=10;k++){
   const length=(k*u+j*v)/w,width=(k*v-j*u)/w+.13*length*length
   const d=length*length+Math.abs(width)*1.92
   const idx=((Math.round(y)+j)&127)*n+((Math.round(x)+k)&127)
   if(d<1)data[idx]=Math.round(126+35*Math.sin(i*34)+17*length+(width>0?14:-14)+(Math.abs(width)<.06?20:0))
   else if(d<1.21)data[idx]=Math.round(data[idx]!*.84)
  }
 }
 leaves=new T.DataTexture(data,n,n,T.RedFormat)
 leaves.name='orchard-leaves'
 leaves.wrapS=leaves.wrapT=T.RepeatWrapping
 leaves.magFilter=T.LinearFilter
 leaves.generateMipmaps=true;leaves.minFilter=T.LinearMipmapLinearFilter
 leaves.needsUpdate=true
 return leaves
}

export const treePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
treePaint.name='orchard-bark-leaves-fruit'
treePaint.customProgramCacheKey=()=>'orchard-v1'
treePaint.onBeforeCompile=shader=>{
 shader.uniforms.islandGrain={value:grainTile()}
 shader.uniforms.canopy={value:canopy()}
 const varying='varying vec3 branchP,branchNormal; varying float tissue;\n'
 shader.vertexShader='attribute float plantPart;\n'+varying+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  branchP=position;
  branchNormal=normal;
  tissue=plantPart;
 `)
 shader.fragmentShader='uniform sampler2D islandGrain,canopy;\n'+varying+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=vec2(branchP.x+.73*branchP.z,branchP.y-.62*branchP.z);
  vec4 fleck=texture2D(islandGrain,p*2.3)-.5;
  float bark=texture2D(islandGrain,vec2(branchP.y*.54,p.x*1.58)).r-.5;
  vec3 w=pow(abs(branchNormal),vec3(4.));
  w/=max(dot(w,vec3(1.)),.001);
  vec3 leafUV=branchP*.41;
  float layer=dot(w,vec3(texture2D(canopy,leafUV.zy).r,texture2D(canopy,leafUV.xz).r,texture2D(canopy,leafUV.xy).r))-.5;
  float tone=tissue<.5?bark*.69+fleck.g*.28:tissue<1.5?layer*1.24+fleck.g*.18:fleck.g*.17;
  diffuseColor.rgb*=1.+tone;
 `).replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  roughnessFactor=tissue>2.5?.46:tissue<.5?.91:.75;
 `)
}
