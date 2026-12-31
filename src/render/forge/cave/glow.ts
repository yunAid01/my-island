import * as T from 'three'

// Things that shine by themselves in the dark. Only the four lamps are real
// lights; the rest is painted, so a dark cave costs no more than a bright one.
export const glowing=(name:string,strength:number,roughness=.35)=>{
 const m=new T.MeshStandardMaterial({name,vertexColors:true,roughness})
 m.customProgramCacheKey=()=>'cave-glow'
 m.onBeforeCompile=s=>{
  s.uniforms.caveGlow={value:strength}
  s.fragmentShader='uniform float caveGlow;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor.rgb*caveGlow;')
 }
 return m
}
type Pool={x:number,z:number,r:number,color:number,strength:number}
// Soft pools of coloured light on the floor, one mesh for all of them.
export function lightPools(pools:readonly Pool[]){
 const at:number[]=[],rgb:number[]=[],c=new T.Color(),n=22,rings=7,fall=(u:number)=>(1-u)**2*(1-u*u)**2
 for(const p of pools){
  c.setHex(p.color).multiplyScalar(p.strength)
  const spot=(i:number,j:number)=>{const a=i/n*Math.PI*2,u=j/rings,k=fall(u);at.push(p.x+Math.cos(a)*u*p.r,0,p.z+Math.sin(a)*u*p.r);rgb.push(c.r*k,c.g*k,c.b*k)}
  for(let i=0;i<n;i++)for(let j=0;j<rings;j++){spot(i,j);spot(i+1,j+1);spot(i,j+1);if(j){spot(i,j);spot(i+1,j);spot(i+1,j+1)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 const m=new T.Mesh(g,new T.MeshBasicMaterial({name:'cave-light-pools',vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))
 m.position.y=.02;m.renderOrder=1;m.name='cave-light-pools';return m
}
let soft:T.DataTexture|undefined
function softDot(){
 if(soft)return soft
 const n=32,data=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){const d=Math.hypot(i%n-15.5,Math.floor(i/n)-15.5)/15.5,v=Math.round(255*Math.max(0,1-d)**2);data.set([v,v,v,255],i*4)}
 soft=new T.DataTexture(data,n,n);soft.magFilter=soft.minFilter=T.LinearFilter;soft.needsUpdate=true;return soft
}
// A handful of soft dots: halos round the lamps, glints on ore, dust in the air.
export function dots(name:string,size:number,spots:readonly (readonly [number,number,number])[],color:number,strength=1){
 const g=new T.BufferGeometry(),c=new T.Color(color).multiplyScalar(strength)
 g.setAttribute('position',new T.Float32BufferAttribute(spots.flat(),3));g.setAttribute('color',new T.Float32BufferAttribute(spots.flatMap(()=>[c.r,c.g,c.b]),3))
 const m=new T.Points(g,new T.PointsMaterial({name,size,map:softDot(),vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}))
 m.name=name;m.frustumCulled=false;m.renderOrder=2
 const rgb=g.getAttribute('color') as T.BufferAttribute
 return {mesh:m,at:g.getAttribute('position') as T.BufferAttribute,shine(i:number,k:number){rgb.setXYZ(i,c.r*k,c.g*k,c.b*k);rgb.needsUpdate=true}}
}
