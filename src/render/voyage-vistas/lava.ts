import * as T from 'three'
import {spray,ribbon,lavaFlow} from '../draw/vfx.ts'
import {sin,cos,PI,signs,honey,wood,umber,red,taper,platform,arch,lantern,wheel,liquid,merged,type XY,type Part,type Builder,type Stop} from './geometry.ts'

function lavaRock(p:Part){
 platform(p,0x321f36,0x713341,0x523040)
 for(const s of signs)for(let i=0;i<4;i++){
  const x=s*(3.7+i*.54),z=.69-i*.48,h=1.28+(i%3)*1.17
  p.add(taper,0x302037,x,h*.45,z,.88,h,.94,-s*.12)
  p.add(taper,i%2?red:honey,x+.064*s*h,h*.91,z,.42,.35,.43,-s*.12)
 }
}
const quarry:Builder=(p,move)=>{
 lavaRock(p)
 p.rock(0x493045,-1.1,2.52,0,3.63,3.92,2.4)
 arch(p,0x21192d,-1,.41,2.09,1.45,3.42,.56)
 for(const s of signs){
  p.box(wood,-1+s*1.59,2.21,2.31,.4,4.66,.48,-s*.08)
  p.box(honey,-1+s*1.43,.34,2.37,.64,.48,.58)
  p.beam(0x9096ac,.12,[-1+s*.54,.71,2.35],[-1+s*.71,.21,4.34])
 }
 p.box(0xa55234,-1,4.22,2.34,4.5,.46,.62)
 lantern(move('mine lamp',-1,4.1,2.82,(o,t)=>o.rotation.z=.33*sin(1.7*t)))
 p.beam(umber,.23,[2.37,.2,.1],[2.37,6.5,.1])
 p.beam(umber,.21,[1,.2,.1],[2.37,4.4,.1])
 p.box(honey,2.55,6,.1,3.25,.24,.4,.22)
 wheel(p,2.43,4.54,1.15,1.44,move)
}
const furnace:Builder=(p,move,fx)=>{
 lavaRock(p)
 p.lathe(0x703747,0,0,0,[[2.75,0],[2.35,3.44],[1.56,4.66],[1.48,6.07],[1.97,6.31],[1.84,6.85],[1.15,6.85],[1.15,6.24]])
 for(const [y,r] of [[.82,2.62],[3.53,2.4],[6.18,1.83]] as const)p.ring(0x38283f,0,y,0,r,PI/2)
 arch(p,umber,0,.47,2.04,1.48,3.14,.79)
 // The fire mouth breathes with the draught.
 const mouth=move('furnace mouth',0,.49,2.51,(o,t)=>o.scale.set(1,1+.03*sin(3.1*t)+.02*sin(7.3*t),1))
 arch(mouth,0xff620d,0,0,0,1.13,2.66,.31)
 for(const s of signs){
  p.pipe(0x443249,.38,[[s*1.61,4.24,0],[s*3.04,4.21,0],[s*3.44,3.47,0],[s*3.18,.45,0]])
  p.ring(honey,s*3.42,3.09,0,.41,PI/2)
 }
 for(let i=-2;i<=2;i++)p.box(umber,i*.43,1.43,2.76,.13,2.1,.17)
 // Fire out of the stack: hot gas accelerates upward (buoyancy) and cools
 // from yellow to red as it rises, with sparks thrown up and falling back.
 const at=(o:T.Object3D)=>{o.position.set(0,6.7,0);return o}
 const flame=spray({count:90,life:.85,velocity:[0,1.1,0],spread:.32,gravity:-3.2,radius:.95,size:[.8,.2],color:[0xff9a3c,0xe83410],opacity:.45,additive:true,seed:2})
 const sparks=spray({count:40,life:1.6,velocity:[0,4.4,0],spread:1.4,gravity:7,radius:.7,size:[.14,.08],color:[0xfff2b0,0xff6a1a],additive:true,seed:5})
 const smoke=spray({count:40,life:6,velocity:[.5,1.4,0],spread:.35,gravity:-.25,radius:.8,size:[1,3.2],color:[0x6d5458,0x3a3040],opacity:.42,seed:8})
 for(const e of [smoke,flame,sparks])fx(at(e.points),t=>e.time.value=t)
}
const caldera:Builder=(p,move,fx)=>{
 lavaRock(p)
 const cone:XY[]=[[5.3,-.13],[4.12,2.3],[2.83,4.13],[1.84,7.5],[1.34,7.51],[1.28,6.74]]
 p.lathe(0x4d3042,0,0,0,cone,28)
 p.ring(0x2c1d2e,0,7.47,0,1.6,PI/2)
 // Radius of the outer slope at a height, for laying flows onto it.
 const radius=(y:number)=>{
  for(let i=0;i<3;i++){const [r0,y0]=cone[i]!,[r1,y1]=cone[i+1]!;if(y<=y1)return r0+(r1-r0)*(y-y0)/(y1-y0)}
  return 1.84
 }
 const slope=(y:number)=>(radius(y+.05)-radius(y-.05))/.1
 // Five tongues of lava from rim notches, each wandering a little as it runs
 // down, widening and slowing where the slope eases near the foot.
 const heights=[7.42,6.6,5.6,4.6,3.6,2.6,1.75,1.05,.62]
 const flows=[-2,-1,0,1,2].map(i=>{
  const a0=i*.74
  const pts=heights.map((y,j)=>{
   const a=a0+.09*sin(j*1.7+i*2.3)*(j/8),r=radius(y)+(j?0:-.05)
   return new T.Vector3(r*sin(a),y,r*cos(a))
  })
  return ribbon(pts,u=>(.26+.45*u**1.5)*Math.min(1,(1-u)*7+.3),p=>{const y=p.y,a=Math.atan2(p.x,p.z);return new T.Vector3(sin(a),-slope(y),cos(a))},40,.05)
 })
 const lava=lavaFlow(.05)
 fx(liquid(merged(flows),lava.material,'lava flows'),t=>lava.time.value=t)
 // The lake inside the crater heaves before each burst.
 const lakeHeat=lavaFlow(.02)
 const lake=liquid(new T.CircleGeometry(1.42,24).rotateX(-PI/2),lakeHeat.material,'lava lake')
 fx(lake,t=>{lakeHeat.time.value=t;lake.position.set(0,7.05+.12*Math.max(0,sin(t*1.9)),0)})
 // Eruption: molten fragments on true ballistic arcs (g = 9.8), a column of
 // hot gas rising and an ash plume drifting downwind.
 const at=(o:T.Object3D)=>{o.position.set(0,7.3,0);return o}
 const bombs=spray({count:110,life:1.9,velocity:[0,8.6,0],spread:2.1,gravity:9.8,radius:.9,size:[.3,.18],color:[0xffa448,0xc0260f],opacity:.85,additive:true,seed:11})
 const glow=spray({count:50,life:1.1,velocity:[0,2.2,0],spread:.5,gravity:-2.5,radius:1.1,size:[1,.4],color:[0xff8a34,0xe8300f],opacity:.35,additive:true,seed:13})
 const ash=spray({count:60,life:8,velocity:[.9,1.9,.2],spread:.45,gravity:-.15,radius:.9,size:[1.2,4.4],color:[0x7a6064,0x3d3442],opacity:.5,seed:17})
 for(const e of [ash,glow,bombs])fx(at(e.points),t=>e.time.value=t)
}

export const lavaStops:[Stop,Stop,Stop]=[['ember mine',quarry],['basalt foundry',furnace],['fire caldera',caldera]]
