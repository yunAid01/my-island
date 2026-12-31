import * as T from 'three'
import {grainTile} from '../../parts/material-grain.ts'

// Moving water for the landmarks. `stream` holds, for each corner, the place
// across and along the current in metres, how white it is and how fast it falls.
type Row=readonly [y:number,z:number,half:number,foam:number]
export function stream(){
 const at:number[]=[],along:number[]=[],faces:number[]=[]
 const add=(x:number,y:number,z:number,u:number,s:number,foam:number,fall:number)=>{at.push(x,y,z);along.push(u,s,foam,fall);return at.length/3-1}
 return {
  // A sheet that follows the rows from the lip down, bulging in the middle.
  sheet(x:number,rows:readonly Row[],across=8,bulge=.12){
   const line=new T.CatmullRomCurve3(rows.map(([y,z])=>new T.Vector3(0,y,z)),false,'centripetal'),steps=(rows.length-1)*4
   let s=0,last=line.getPoint(0),before=-1
   for(let i=0;i<=steps;i++){
    const t=i/steps,p=line.getPoint(t),f=t*(rows.length-1),j=Math.min(rows.length-2,Math.floor(f)),a=rows[j]!,b=rows[j+1]!,k=f-j
    const drop=i?(last.y-p.y)/(p.distanceTo(last)||1):0;s+=p.distanceTo(last);last=p
    const half=a[2]+(b[2]-a[2])*k,foam=a[3]+(b[3]-a[3])*k,first=at.length/3
    for(let c=0;c<=across;c++){const u=c/across*2-1;add(x+u*half,p.y,p.z+bulge*(1-u*u)*Math.max(0,drop),u*half,s,foam+.5*Math.abs(u)**6,Math.max(0,drop))}
    if(before>=0)for(let c=0;c<across;c++)faces.push(before+c,first+c,before+c+1,before+c+1,first+c,first+c+1)
    before=first
   }
  },
  // A pool with rings that run out from where the water lands.
  pool(x:number,y:number,z:number,w:number,d:number,edge:number,around=28,rings=5){
   const hub=add(x,y,z,0,0,1,-1)
   for(let r=1;r<=rings;r++)for(let i=0;i<around;i++){
    const a=i*Math.PI*2/around,c=Math.cos(a),v=Math.sin(a),k=(Math.abs(c)**edge+Math.abs(v)**edge)**(-1/edge)*r/rings
    const here=add(x+c*k*w,y,z+v*k*d,a*2,k*Math.min(w,d)*1.4,r===rings?.72:Math.max(0,.9-r*.42),-1)
    const next=here-i+(i+1)%around
    if(r===1)faces.push(hub,next,here);else faces.push(here-around,next-around,here,here,next-around,next)
   }
  },
  finish(parent:T.Object3D,name='water',deep=0x1f9d9a,pale=0x8fe9dc,molten=false){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('stream',new T.Float32BufferAttribute(along,4));g.setIndex(faces);g.computeVertexNormals()
   const {material,time}=water(deep,pale,molten),mesh=new T.Mesh(g,material)
   mesh.name=name;mesh.receiveShadow=true;parent.add(mesh)
   return (t:number)=>{time.value=t}
  }
 }
}
function water(deep:number,pale:number,molten:boolean){
 const time={value:0},material=new T.MeshStandardMaterial({color:0xffffff,roughness:.24})
 material.name='landmark-water'
 material.customProgramCacheKey=()=>'landmark-water'+(molten?'-molten':'')
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{islandGrain:{value:grainTile()},flowTime:time,deepWater:{value:new T.Color(deep)},paleWater:{value:new T.Color(pale)}})
  shader.vertexShader='attribute vec4 stream;varying vec4 vStream;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStream=stream;')
  shader.fragmentShader='uniform sampler2D islandGrain;uniform float flowTime;uniform vec3 deepWater,paleWater;varying vec4 vStream;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float calm=step(vStream.w,-.5),down=clamp(vStream.w,0.,1.);
   float run=vStream.y-flowTime*mix(mix(${molten?'.35,.9':'.7,2.1'},down),${molten?'.16':'.34'},calm);
   // Broad soft folds of water, with a few white threads and froth where it lands.
   vec2 lane=mix(vec2(vStream.x*.2,run*.03),vec2(vStream.x*.16+sin(run*2.)*.03,run*.16),calm);
   float slow=texture2D(islandGrain,lane,1.6).g-.5,quick=texture2D(islandGrain,lane*vec2(1.7,1.5)+.37,1.6).g-.5;
   float ribbon=smoothstep(-.16,.18,slow+.4*quick);
   float froth=smoothstep(.6,.86,vStream.z*.86+.8*slow+.4*quick);
   float thread=smoothstep(.07,.2,quick+.3*slow)*mix(.55,.22,calm);
   vec3 body=mix(deepWater,paleWater,.18+ribbon*mix(.6,.36,calm));
   diffuseColor.rgb=mix(body,${molten?'vec3(1.,.8,.3)':'vec3(.95,1.,.99)'},clamp(froth+thread,0.,1.));
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(.2,.8,froth);
  `)
  // Lava carries its own light, and a dark skin where it runs slowly.
  if(molten)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float skin=smoothstep(.02,.2,-quick-.3*slow)*(1.-.6*froth);
   diffuseColor.rgb=mix(diffuseColor.rgb*.4,vec3(.07,.025,.03),skin);
   totalEmissiveRadiance+=mix(body,vec3(1.,.8,.3),clamp(froth+thread,0.,1.))*(1.-skin)*.85;
  `)
 }
 return {material,time}
}
