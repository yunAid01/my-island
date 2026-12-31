import * as T from 'three'

// Small things in the air round a monument: bubbles, snow, seeds, stardust.
// Each has a spot it starts from, and drifts by the clock on the graphics card.
export type Drift={rise:number,wide:number,sway:number,every:number,glow?:number,gloss?:number}
export function motes(parent:T.Object3D,places:readonly (readonly [x:number,y:number,z:number,size:number])[],colors:readonly number[],{rise,wide,sway,every,glow=.3,gloss=.6}:Drift,shape:T.BufferGeometry=new T.OctahedronGeometry(1,0)){
 const pos:number[]=[],dir:number[]=[],heart:number[]=[],rgb:number[]=[],faces:number[]=[],c=new T.Color(),p=shape.attributes.position!,n=shape.attributes.normal!
 places.forEach(([x,y,z,size],i)=>{
  const first=pos.length/3;c.setHex(colors[i%colors.length]!)
  for(let j=0;j<p.count;j++){pos.push(p.getX(j)*size,p.getY(j)*size,p.getZ(j)*size);dir.push(n.getX(j),n.getY(j),n.getZ(j));heart.push(x,y,z,(i*.618)%1);rgb.push(c.r,c.g,c.b)}
  const count=shape.index?.count??p.count
  for(let j=0;j<count;j++)faces.push(first+(shape.index?shape.index.getX(j):j))
 })
 const g=new T.BufferGeometry(),time={value:0}
 for(const [name,data,size] of [['position',pos,3],['normal',dir,3],['heart',heart,4],['color',rgb,3]] as const)g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(faces)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1-gloss}),f=(v:number)=>v.toFixed(3),key=[rise,wide,sway,every,glow].map(f).join()
 material.customProgramCacheKey=()=>'landmark-motes/'+key
 material.onBeforeCompile=shader=>{
  shader.uniforms.airTime=time
  shader.vertexShader='uniform float airTime;attribute vec4 heart;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   float life=fract(airTime/${f(every)}+heart.w),turn=heart.w*39.;
   vec3 transformed=position*smoothstep(0.,.12,life)*(1.-smoothstep(.86,1.,life))+heart.xyz
    +vec3(${f(wide)}*life*sin(turn)+${f(sway)}*sin(airTime*1.3+turn),${f(rise)}*life,${f(wide)}*life*cos(turn)+${f(sway)}*cos(airTime*1.1+turn));
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor*${f(glow)};`)
 }
 const mesh=new T.Mesh(g,material);mesh.name='landmark-motes';mesh.frustumCulled=false;parent.add(mesh)
 return (t:number)=>{time.value=t}
}
