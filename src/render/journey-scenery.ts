import * as T from 'three'

// Landscape pieces for the 미래도시 rail trip: rolling island ground, a far
// mountain range, flooded rice paddies and a moving sea. Each is one mesh
// with its own vertex colours so the whole trip stays a few draw calls.
const {sin,abs,min,max,floor}=Math
const hash=(x:number,y:number)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)}
function noise(x:number,y:number){
 const ix=floor(x),iy=floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy)
 const a=hash(ix,iy),b=hash(ix+1,iy),c=hash(ix,iy+1),d=hash(ix+1,iy+1)
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
}
export const fbm=(x:number,y:number,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(x*f,y*f);f*=2.03;a*=.5}return s}
const smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

// Flat where the line, the station and the crop fields need it; gentle
// hills rise behind them and the land drops to the beach at the coast.
export type Flat={x0:number,x1:number,z0:number,z1:number}
export function islandHeight(x:number,z:number,coast:number,flats:readonly Flat[]){
 let level=smooth(7,26,abs(z))*(2.6*fbm(x*.035,z*.035)+max(0,abs(z)-28)*.09)
 for(const f of flats){
  const d=max(f.x0-x,x-f.x1,f.z0-z,z-f.z1,0)
  level*=smooth(0,7,d)
 }
 return level*smooth(0,9,coast-x)
}
function shaded(g:T.BufferGeometry,paint:(x:number,y:number,z:number)=>T.Color){
 const p=g.attributes.position!,c=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++)paint(p.getX(i),p.getY(i),p.getZ(i)).toArray(c,i*3)
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeVertexNormals()
 return g
}
export function islandGround(x0:number,x1:number,z0:number,z1:number,coast:number,flats:readonly Flat[]){
 const g=new T.PlaneGeometry(x1-x0,z1-z0,floor((x1-x0)/1.6),floor((z1-z0)/1.6)).rotateX(-Math.PI/2).translate((x0+x1)/2,0,(z0+z1)/2)
 const p=g.attributes.position!
 for(let i=0;i<p.count;i++)p.setY(i,islandHeight(p.getX(i),p.getZ(i),coast,flats))
 const lush=new T.Color(0x8cc46f),dry=new T.Color(0xb8c97a),shade=new T.Color(0x5f9a5a),sand=new T.Color(0xe6d4a2),c=new T.Color()
 const ground=new T.Mesh(shaded(g,(x,y,z)=>{
  const n=fbm(x*.09,z*.09,3)
  c.copy(lush).lerp(dry,smooth(.45,.75,n)).lerp(shade,.35*smooth(.55,.25,fbm(x*.03+7,z*.03,3))+.15*smooth(1.5,4,y))
  // Worn verge along the line and a sandy fringe toward the beach.
  return c.lerp(sand,.6*smooth(coast-7,coast-1,x)).multiplyScalar(.94+.12*hash(floor(x*2),floor(z*2)))
 }),new T.MeshStandardMaterial({vertexColors:true,roughness:.95}))
 ground.name='journey-ground';ground.receiveShadow=true
 return ground
}

// A ridged range: forest on the flanks, bare rock higher up, snow on top.
export function mountainRange(x0:number,x1:number,z:number,depth:number,peak:number){
 const g=new T.PlaneGeometry(x1-x0,depth,floor((x1-x0)/3),floor(depth/3)).rotateX(-Math.PI/2).translate((x0+x1)/2,0,z)
 const p=g.attributes.position!
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),w=p.getZ(i),edge=smooth(0,depth*.35,min(w-(z-depth/2),(z+depth/2)-w))
  const ridge=1-abs(2*fbm(x*.018,w*.03,4)-1)
  p.setY(i,-2+edge*peak*(.35+.65*ridge**1.6)*(.7+.5*noise(x*.01,3)))
 }
 const forest=new T.Color(0x4d8a5c),rock=new T.Color(0x8f9aa0),snow=new T.Color(0xf4f8fb),c=new T.Color()
 const range=new T.Mesh(shaded(g,(x,y,w)=>{
  const n=fbm(x*.07,w*.07,2)
  c.copy(forest).lerp(rock,smooth(peak*.32,peak*.52,y+4*n))
  return c.lerp(snow,smooth(peak*.62,peak*.74,y+3*n))
 }),new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true}))
 range.name='journey-mountains'
 return range
}

// Flooded paddies: mirror-still water in each plot, raised earth bunds and
// rows of young rice. Plots differ a little in size and angle like real ones.
export function ricePaddies(x0:number,z0:number,cols:number,rows:number,size:number){
 const water=new T.MeshStandardMaterial({color:0x9fd2df,roughness:.06,metalness:.2})
 const bund=new T.MeshStandardMaterial({color:0x8a6b47,roughness:.95})
 const rice=new T.MeshStandardMaterial({color:0x7fc25a,roughness:.8})
 const root=new T.Group();root.name='journey-paddies'
 const tuft=new T.ConeGeometry(.12,.5,5).translate(0,.25,0)
 const plots:[number,number,number,number][]=[]
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const w=size*(.85+.3*hash(i,j)),d=size*(.8+.3*hash(j+4,i))
  plots.push([x0+i*size*1.12,z0+j*size*1.1,w,d])
 }
 const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),water,plots.length)
 const banks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),bund,plots.length*4)
 const sprouts:T.Matrix4[]=[]
 const m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),v=new T.Vector3()
 plots.forEach(([x,z,w,d],n)=>{
  pools.setMatrixAt(n,m.compose(v.set(x,.04,z),q.identity(),s.set(w,1,d)))
  const sides:[number,number,number,number][]=[[x,z-d/2,w+.5,.4],[x,z+d/2,w+.5,.4],[x-w/2,z,.4,d],[x+w/2,z,.4,d]]
  sides.forEach(([bx,bz,bw,bd],k)=>banks.setMatrixAt(n*4+k,m.compose(v.set(bx,.12,bz),q.identity(),s.set(bw,.28,bd))))
  if(hash(n,9)<.25)return
  for(let a=-w/2+.6;a<w/2-.4;a+=.7)for(let b=-d/2+.6;b<d/2-.4;b+=.9){
   const h=.7+.6*hash(a*3+n,b)
   sprouts.push(new T.Matrix4().compose(v.set(x+a,0,z+b),q.identity(),s.set(1,h,1)))
  }
 })
 const crop=new T.InstancedMesh(tuft,rice,sprouts.length)
 sprouts.forEach((t,i)=>crop.setMatrixAt(i,t))
 for(const mesh of [pools,banks,crop]){mesh.instanceMatrix.needsUpdate=true;root.add(mesh)}
 return root
}

// Open sea: summed swells move the surface; crests lighten, troughs deepen,
// the water pales over the shallows and white foam rings every pier.
export function movingSea(width:number,depth:number,cx:number,y:number,shores:readonly number[],piers:readonly [number,number][]){
 const time={value:0}
 const mat=new T.MeshStandardMaterial({color:0x3fa6bf,roughness:.22,metalness:.08})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.seaTime=time
  shader.vertexShader='uniform float seaTime;\nvarying vec3 seaPos;\nvarying float seaCrest;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 w=modelMatrix*vec4(position,1.);
   float s1=sin(w.x*.21+seaTime*1.3)*.22,s2=sin(w.z*.33-seaTime*1.7+w.x*.07)*.16,s3=sin((w.x+w.z)*.6+seaTime*2.4)*.05;
   seaCrest=s1+s2+s3;
   transformed.z+=seaCrest;
   seaPos=w.xyz;`)
  const piersGlsl=piers.map(([x,z])=>'foam=max(foam,1.-smoothstep(1.3,2.6,length(seaPos.xz-vec2('+x.toFixed(1)+','+z.toFixed(1)+'))));').join('')
  const shoreGlsl=shores.map(x=>'shallow=max(shallow,1.-smoothstep(0.,16.,abs(seaPos.x-'+x.toFixed(1)+')));foam=max(foam,(1.-smoothstep(0.,2.2,abs(seaPos.x-'+x.toFixed(1)+')))*(.6+.4*sin(seaPos.z*.8+seaTime*2.)));').join('')
  shader.fragmentShader='uniform float seaTime;\nvarying vec3 seaPos;\nvarying float seaCrest;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float shallow=0.,foam=0.;
   ${shoreGlsl}${piersGlsl}
   vec3 deep=vec3(.13,.47,.62),near=vec3(.45,.82,.84);
   diffuseColor.rgb=mix(deep,near,shallow*.8)*(1.+seaCrest*.9);
   // Glints follow a warped grid so they scatter instead of lining up.
   vec2 q=seaPos.xz+vec2(sin(seaPos.z*.23+seaTime*.4),sin(seaPos.x*.19-seaTime*.3))*3.;
   float ripple=sin(q.x*1.7+seaTime*3.)*sin(q.y*1.3-seaTime*2.1)*(.5+.5*sin(q.x*.11+q.y*.17));
   diffuseColor.rgb+=vec3(.07)*smoothstep(.55,.9,ripple);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.98,.97),clamp(foam,0.,1.)*.85);`)
 }
 const sea=new T.Mesh(new T.PlaneGeometry(width,depth,140,100),mat)
 sea.rotation.x=-Math.PI/2;sea.position.set(cx,y,0);sea.name='journey-sea'
 return {sea,time}
}
