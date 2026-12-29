import * as T from 'three'
import {seaLevel,ship} from '../../world/cruise/route.ts'
import {shipAt} from '../../world/cruise/timetable.ts'
import {furrow,furrowWidth,trackAge,trackRows} from '../../world/cruise/track.ts'
import {hullLines} from '../boat-form.ts'
import {duskLevel} from '../window-glow.ts'
import {hullShape} from './liner.ts'

// Where hull and sea meet. A collar of foam laps round every ship, two sheets
// of water peel off the bow under way, and a furrow with spreading arms stays
// behind for a few seconds. All of it grows with speed and is gone at rest.
const vertex=`
attribute vec4 foam;varying vec4 f;varying vec2 at;uniform float time,speed;
void main(){f=foam;vec3 p=position;
 if(foam.w>1.5&&foam.w<2.5){float s=smoothstep(.05,.8,speed);p.y+=foam.y*s*(1.+.12*sin(time*5.+foam.x*9.));}
 vec4 w=modelMatrix*vec4(p,1.);
 at=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`
const fragment=`
uniform float time,speed,night;varying vec4 f;varying vec2 at;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(hash(i),hash(i+vec2(1.,0.)),q.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),q.x),q.y);}
void main(){
 float lace=noise(at*.85+time*.2)*.6+noise(at*2.1-time*.35)*.4,a=0.,shade=0.;
 if(f.w<1.5){
  // Collar: thin and lapping at rest, thick and streaming when she sails.
  float edge=f.x*(1.45-.7*speed)+.2*sin(time*1.25+f.y*.55);
  a=smoothstep(1.,.2,edge)*mix(.8,.95,speed)*smoothstep(.2,.56,lace+.42*(1.-edge));
 }else if(f.w<2.5){
  // Bow wave: solid at the stem and the crest, torn into lace as it falls.
  // f.x runs aft, f.z outward: the crest is thick, both its feet are torn.
  float s=smoothstep(.05,.7,speed),tail=1.-smoothstep(.45,1.,f.x),spray=smoothstep(.0,.3,f.z+.35*lace-.1)*(1.-smoothstep(.78,1.12,f.z+.3*(1.-lace)*(.3+f.x)));
  a=s*tail*spray*smoothstep(.18-.1*tail,.5,lace+.3*tail)*.97;shade=.35*smoothstep(.62,.35,lace)*f.z;
 }else{
  float u=abs(f.x),young=1.-f.y;
  float arm=smoothstep(.34-.16*f.y,.0,abs(u-.86))*smoothstep(1.02,.93,u);
  float churn=smoothstep(.52,.05,u)*young*young;
  float torn=smoothstep(.3,.72,lace+.34*young);
  a=f.z*young*(arm*(.55+.4*young)+churn*.95)*torn;
 }
 if(a<.01)discard;
 vec3 c=mix(mix(vec3(.62,.9,.92),vec3(.97,1.,.99),smoothstep(.25,.8,a)-shade),vec3(.34,.44,.62),night*.85);
 gl_FragColor=vec4(c,a*(1.-.35*night));
}`
// `swell` is as high as the sea's own waves go, so they never cut the foam.
const lines=hullLines(hullShape),low=seaLevel-ship.sea,swell=.17
function sheet(rows:number,cols:number,make:(i:number,j:number)=>readonly [number,number,number,number,number,number,number]){
 const p:number[]=[],f:number[]=[],index:number[]=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const [x,y,z,...foam]=make(i/rows,j/cols);p.push(x,y,z);f.push(...foam)}
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;index.push(a,b,a+1,a+1,b,b+1)}
 return {p,f,index}
}
function geometry(parts:readonly ReturnType<typeof sheet>[]){
 const g=new T.BufferGeometry(),p:number[]=[],f:number[]=[],index:number[]=[]
 for(const s of parts){const n=p.length/3;p.push(...s.p);f.push(...s.f);index.push(...s.index.map(i=>i+n))}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('foam',new T.Float32BufferAttribute(f,4));g.setIndex(index)
 return g
}
let skirt:T.BufferGeometry|undefined
function collar(){
 // Round the hull at the water line, stern board included.
 const at=(u:number)=>({x:lines.wide(u,low),z:lines.z(u,lines.height(u,low))}),n=28,ring:{x:number,z:number}[]=[]
 for(let i=0;i<=n;i++){const p=at(.985*i/n);ring.push(p)}
 for(let i=n;i>=0;i--){const p=at(.985*i/n);ring.push({x:-p.x,z:p.z})}
 ring.push(ring[0]!)
 const loop=sheet(ring.length-1,3,(k,j)=>{
  const i=Math.round(k*(ring.length-1)),q=ring[i]!,a=ring[Math.max(0,i-1)]!,b=ring[Math.min(ring.length-1,i+1)]!,l=Math.hypot(b.x-a.x,b.z-a.z)||1,out=j*1.9-.12
  return [q.x+(b.z-a.z)/l*out,low+swell,q.z-(b.x-a.x)/l*out,j,i,0,1]
 })
 const bows=[-1,1].map(s=>sheet(20,8,(k,j)=>{
  // k runs aft along the hull, j outward; the crest curls away from the plating.
  const u=.985-k*.55,q=at(u),away=.02+j*(.7+6.2*k**.8),crest=1.35*Math.sin(Math.PI*Math.min(1,k+.012)**.5)**1.25*(1+.13*Math.sin(k*41)+.09*Math.sin(k*83))
  return [s*(q.x+away),low+swell+.02,q.z-away*.55,k,crest*Math.sin(Math.min(1,j*1.05)**.8*Math.PI),j,2]
 }))
 return geometry([loop,...bows])
}
const material=()=>new T.ShaderMaterial({uniforms:{time:{value:0},speed:{value:0},night:duskLevel as {value:number}},vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
/** The water round one ship. `index` is her place on the timetable; the ship
 *  that waits at her berth only has the lapping collar. */
export function wake(root:T.Object3D,index?:number){
 const near=material(),hull=new T.Mesh(skirt??=collar(),near);hull.name='ship-foam';hull.renderOrder=2;root.add(hull)
 const cols=10,far=index===undefined?undefined:material(),strip=far&&new T.Mesh(geometry([sheet(trackRows-1,cols,(i,j)=>[0,0,0,j*2-1,i,0,3])]),far)
 if(strip){strip.name='ship-furrow';strip.frustumCulled=false;strip.renderOrder=1;root.add(strip)}
 return (at:{x:number,z:number,yaw:number},seconds:number)=>{
  const speed=index===undefined?0:Math.min(1,shipAt(index,seconds).speed/10)
  near.uniforms.time!.value=seconds%1000;near.uniforms.speed!.value=speed
  hull.position.set(at.x,ship.sea,at.z);hull.rotation.y=at.yaw
  if(!strip||index===undefined||!far)return
  const p=strip.geometry.getAttribute('position'),f=strip.geometry.getAttribute('foam');let any=0
  for(let r=0;r<trackRows;r++){
   const q=furrow(index,seconds,r),w=furrowWidth(q.age,q.speed),s=Math.min(1,q.speed/7);any=Math.max(any,s*(1-q.age/trackAge))
   for(let j=0;j<=cols;j++){const u=j/cols*2-1,n=r*(cols+1)+j;p.setXYZ(n,q.x+q.sideX*w*u,seaLevel+swell,q.z+q.sideZ*w*u);f.setXYZW(n,u,q.age/trackAge,s,3)}
  }
  strip.visible=any>.02;p.needsUpdate=f.needsUpdate=true;far.uniforms.time!.value=seconds%1000
 }
}
