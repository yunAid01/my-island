import * as T from 'three'
import {lavaFlow,type Footing} from '../../world/land/lava-flow.ts'
import {spanFor} from '../../world/land/scale.ts'
import {rise} from '../../world/harbor/harbor.ts'
import {ground} from '../../world/travel/journey.ts'
import {sown} from '../../world/land/chance.ts'

// Lava that is alive: blisters swell and pop in every channel, and now and then
// the crater throws up a fountain. Each clot flies a true arc and cools where it
// lands. One mesh, moved on the graphics card by the clock alone.
type Clot={from:readonly number[],go:readonly number[],size:number,every:number,phase:number,wait:number,life:number,kind:0|1|2}
const span=spanFor('lava'),g=9.8,swell=1.5,rest=1.3
// The lake stands level inside the crater, a little under the lowest lip.
const lake=6.03
const level=(seed:number,x:number,z:number)=>Math.max(ground('lava',seed,x,z)??0,Math.hypot(x,z+2*span)<1.15*span?lake*rise:0)
export function lavaLake(parent:T.Object3D,mat:T.Material){
 const disc=new T.CircleGeometry(1.2,40).rotateX(-Math.PI/2),n=disc.attributes.position!.count
 disc.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n).fill(.1),3))
 disc.translate(0,lake,-2)
 const mesh=new T.Mesh(disc,mat);mesh.name='lava-lake';parent.add(mesh)
}

export function lavaClots(seed:number,lots:readonly Footing[]=[]):Clot[]{
 const rnd=sown(seed*97+4111),out:Clot[]=[]
 // How long a clot stays in the air before it meets the slope below it.
 function flight(x:number,y:number,z:number,vx:number,vy:number,vz:number){
  let t=vy/g
  for(;t<5;t+=.08)if(y+vy*t-g/2*t*t<level(seed,x+vx*t,z+vz*t)+.04)break
  return t
 }
 function blister(x:number,z:number,size:number,drops:number){
  const y=level(seed,x,z),every=4.5+5*rnd(),phase=rnd()*every
  out.push({from:[x,y-.12*size,z],go:[0,0,0],size,every,phase,wait:0,life:swell,kind:1})
  for(let i=0;i<drops;i++){
   const a=(i+rnd())*Math.PI*2/drops,v=.7+rnd()*.9,vy=3.2+2.4*rnd()*size,vx=v*Math.cos(a),vz=v*Math.sin(a)
   out.push({from:[x,y+.3*size,z],go:[vx,vy,vz],size:size*(.12+.13*rnd()),every,phase,wait:swell,life:flight(x,y+.3*size,z,vx,vy,vz),kind:0})
  }
 }
 const seen:number[][]=[]
 for(let i=0;i<2600&&seen.length<34;i++){
  const a=rnd()*Math.PI*2,r=(1.9+8.4*Math.sqrt(rnd()))*span,x=r*Math.cos(a),z=r*Math.sin(a)-2*span
  if(lavaFlow(seed,x,z,lots)<.045||seen.some(p=>Math.hypot(p[0]!-x,p[1]!-z)<5))continue
  seen.push([x,z]);blister(x,z,.42+.4*rnd(),4)
 }
 for(let i=0;i<9;i++){const a=i*2.4,r=(.2+.8*Math.sqrt(i/9))*span;blister(r*Math.cos(a),r*Math.sin(a)-2*span,.9+.7*rnd(),4)}
 // The fountain: a jet that climbs and dies down again within four seconds.
 const y=level(seed,0,-2*span)
 for(let i=0;i<64;i++){
  const u=i/64,a=rnd()*Math.PI*2,power=Math.sin(Math.PI*(.12+.8*u)),v=(.8+3.6*rnd())*power,vy=(9+6.5*rnd())*power,vx=v*Math.cos(a),vz=v*Math.sin(a)
  out.push({from:[.8*Math.cos(a),y,.8*Math.sin(a)-2*span],go:[vx,vy,vz],size:.13+.3*rnd()**2,every:13,phase:0,wait:3.8*u,life:flight(0,y,-2*span,vx,vy,vz),kind:0})
 }
 for(let i=0;i<36;i++)out.push({from:[(rnd()-.5)*8,y+.3,(rnd()-.5)*8-2*span],go:[.4+.5*rnd(),1.7+.8*rnd(),.2],size:.45+.6*rnd(),every:13,phase:rnd()*13,wait:0,life:8,kind:2})
 return out
}

// Clots of one side of the mountain are drawn together, the crater by itself.
export function quarters(all:readonly Clot[]){
 const sides:Clot[][]=Array.from({length:7},()=>[])
 for(const c of all){
  const x=c.from[0]!,z=c.from[2]!+2*span
  sides[Math.hypot(x,z)<1.6*span?6:Math.min(5,Math.floor((Math.atan2(z,x)/Math.PI+1)*3))]!.push(c)
 }
 return sides.filter(side=>side.length)
}
/** A ball round everything these clots ever reach, on their whole way. */
export function burstBounds(clots:readonly Clot[]){
 const box=new T.Box3(),at=new T.Vector3()
 for(const {from,go,size,life,kind} of clots)for(let i=0;i<=12;i++){
  const t=life*i/12,r=size*(kind===2?1.7:1.8)+.3
  at.set(from[0]!+go[0]!*t+(kind===2?.09*t*t:0),from[1]!+go[1]!*t-(kind===0?g/2*t*t:0),from[2]!+go[2]!*t)
  box.expandByPoint(at.clone().addScalar(r)).expandByPoint(at.clone().addScalar(-r))
 }
 return box.getBoundingSphere(new T.Sphere())
}
function burst(ball:T.BufferGeometry,clots:readonly Clot[]){
 const geo=new T.InstancedBufferGeometry()
 geo.setIndex(ball.index!.clone());for(const n of ['position','normal'] as const)geo.setAttribute(n,ball.attributes[n]!.clone())
 const add=(name:string,size:number,pick:(c:Clot)=>readonly number[])=>geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(clots.flatMap(pick)),size))
 add('from',3,c=>c.from);add('go',4,c=>[...c.go,c.size]);add('beat',4,c=>[c.every,c.phase,c.wait,c.life]);add('kind',1,c=>[c.kind])
 geo.instanceCount=clots.length;geo.boundingSphere=burstBounds(clots)
 return geo
}

export function lavaBursts(parent:T.Object3D,seed:number,lots:readonly Footing[]=[]){
 const time={value:0},mat=new T.MeshStandardMaterial({roughness:.8})
 mat.customProgramCacheKey=()=>'lava-bursts'
 mat.onBeforeCompile=shader=>{
  shader.uniforms.boil=time
  shader.vertexShader='uniform float boil;attribute vec3 from;attribute vec4 go,beat;attribute float kind;varying float vHeat,vUnder;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   float age=mod(boil+beat.y,beat.x)-beat.z,life=beat.w,u=clamp(age/life,0.,1.);
   vec3 at=from,wide=vec3(go.w);
   vHeat=1.;
   if(kind<.5){
    float fly=clamp(age,0.,life),lie=clamp((age-life)/${rest.toFixed(1)},0.,1.),speed=abs(go.y-${g}*fly)*.05;
    at+=go.xyz*fly;at.y-=${(g/2).toFixed(1)}*fly*fly;
    wide*=mix(vec3(1.-.4*min(speed,.6),1.+min(speed,.6),1.-.4*min(speed,.6)),vec3(1.5,.3,1.5)*(1.-lie),step(life,age))*step(0.,age)*step(age,life+${rest.toFixed(1)});
    vHeat=1.-.45*u-.6*lie;
   }else if(kind<1.5){
    float pop=clamp((age-life)/.2,0.,1.),grow=u*u*(3.-2.*u);
    wide*=grow*vec3(1.+0.35*pop,(.86+.07*sin(age*17.)*u)*(1.-pop),1.+.35*pop)*step(pop,.99);
    vHeat=.45+.5*u;
   }else{
    at+=go.xyz*age;at.x+=.09*age*age;
    wide*=pow(sin(3.1416*u),.7)*(.55+.9*u)*step(age,life);
    vHeat=-1.+.9*(1.-smoothstep(0.,.4,u));
   }
   vUnder=normal.y;
   // Ash and clots are lumpy, never round balls.
   float lump=1.+(kind<.5?.2:kind<1.5?0.:.13)*sin(position.x*3.1+from.x*9.+age*.8)*cos(position.z*3.3+go.x*31.);
   vec3 transformed=position*wide*lump+at;
  `)
  shader.fragmentShader='varying float vHeat,vUnder;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   bool ash=vHeat<0.;
   float hot=clamp(vHeat,0.,1.);
   vec3 blaze=mix(vec3(.5,.035,.01),mix(vec3(1.,.2,.015),vec3(1.,.62,.13),smoothstep(.6,1.,hot)),smoothstep(.15,.6,hot));
   // A thin dark skin stretches over the top of every blister and clot.
   float skin=smoothstep(.35,.95,vUnder)*(1.-hot*.4);
   diffuseColor.rgb=ash?mix(vec3(.17,.13,.16),vec3(.42,.36,.38),smoothstep(-.9,.6,vUnder)):mix(blaze*.4,vec3(.1,.03,.035),skin);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=ash?vec3(.75,.2,.05)*(1.+vHeat)*smoothstep(.4,-.8,vUnder):blaze*hot*(.62+.3*(1.-vUnder))*(1.-.85*skin);
  `)
 }
 const ball=new T.SphereGeometry(1,10,6),root=new T.Group()
 root.name='lava-bursts';root.scale.set(1/span,1/rise,1/span);parent.add(root)
 for(const clots of quarters(lavaClots(seed,lots)))root.add(new T.Mesh(burst(ball,clots),mat))
 return (t:number)=>{time.value=t}
}
