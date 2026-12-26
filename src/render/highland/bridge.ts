import * as T from 'three'
import {highlandLevel} from '../../world/homestead/highland.ts'
import {archY,crossing,islet,tower} from '../../world/homestead/lighthouse.ts'
import {rise,span} from '../../world/harbor.ts'
import {atelierMesh} from '../atelier.ts'
import {lamps} from '../grand-station/kit.ts'
import {joiner,type Joiner} from '../house-kit.ts'
import {poolMaterial} from '../nightfall.ts'
import {duskLevel} from '../window-glow.ts'
import {batch,group} from '../toys.ts'
import {shoreRockGeometry,shoreRockShade} from '../shore-rock.ts'

// A stone bridge on three tall arches walks out over the water to the light.
const pale=0xeadfca,warm=0xd9c9ad,deep=0xbfae95,cap=0xfff6e4,red=0xd8332f,iron=0x4c5a66,brass=0xeab54c
const {from,to,half,z}=crossing,long=to-from,L=highlandLevel,feet=-9,bays=3
const glow=poolMaterial(0xffc46b,0)
const y=(x:number)=>L+archY(x)
function arches(k:Joiner){
 const side=new T.Shape(),wide=half+.42,bay=long/bays,r=bay/2-1.15,spring=.6,tall=4.7
 side.moveTo(0,feet);side.lineTo(0,L-.18)
 for(let i=1;i<=30;i++)side.lineTo(long*i/30,y(from+long*i/30)-.18)
 side.lineTo(long,feet)
 for(let i=bays-1;i>=0;i--){const c=(i+.5)*bay;side.lineTo(c+r,feet);side.lineTo(c+r,spring);side.absellipse(c,spring,r,tall,0,Math.PI,false,0);side.lineTo(c-r,feet)}
 side.closePath()
 const g=new T.ExtrudeGeometry(side,{depth:wide*2,bevelEnabled:false,curveSegments:22})
 k.put(g,pale,from,0,z-wide,undefined,0,p=>p.y<-.7?.62:p.y<.2?.82:1-.05*Math.max(0,Math.sin(p.y*6.3)));g.dispose()
 for(let i=0;i<bays;i++){
  const c=from+(i+.5)*bay
  for(const s of [-1,1])for(let j=0;j<17;j++){const a=(j+.5)/17*Math.PI;k.box(j%2?warm:cap,c+(r+.16)*Math.cos(a),spring+(tall+.16)*Math.sin(a),z+s*(wide+.03),.66,.74,.16,{rz:Math.atan2(Math.sin(a)/tall,Math.cos(a)/r)-Math.PI/2},.03)}
  for(const s of [-1,1])k.box(brass,c,spring+tall+.2,z+s*(wide+.1),.5,.72,.16,undefined,.05)
 }
 // Cutwaters part the waves in front of every pier.
 for(let i=0;i<=bays;i++){const x=from+i*bay;if(i&&i<bays)for(const s of [-1,1]){k.pole(warm,x,-2.6,z+s*wide,1.05,7.4);k.cone(cap,x,1.6,z+s*wide,1.15,1.1);k.pole(deep,x,-1.5,z+s*wide,1.25,.5)}}
}
function walk(k:Joiner){
 const n=66,run=long/n
 for(let i=0;i<n;i++){const x=from+(i+.5)*run,h=y(x),tilt=Math.atan2(archY(x+.2)-archY(x-.2),.4);for(let j=0;j<4;j++)k.box([0xdccdb2,0xe8dcc5,0xd1c0a3,0xe2d3b8][(i*3+j*5)%4]!,x,h-.12,z+(j-1.5)*half/2+(i%2?.1:-.1),run-.04,.24,half/2-.04,{rz:tilt},.03)}
 for(const s of [-1,1]){
  const w=z+s*(half+.26),line=(lift:number):[number,number,number][]=>Array.from({length:23},(_,i)=>{const x=from+long*i/22;return [x,y(x)+lift,w]})
  for(let i=0;i<22;i++){const x=from+(i+.5)*long/22,tilt=Math.atan2(archY(x+.2)-archY(x-.2),.4);k.box(cap,x,y(x)+.08,w,long/22+.03,.5,.42,{rz:tilt},.03)}
  k.tube(red,.075,line(1.08),8);k.tube(cap,.035,line(.68),5)
  for(let i=0;i<=44;i++){const x=from+long*i/44;k.pole(cap,x,y(x)+.68,w,.035,.8)}
 }
}
function reeds(k:Joiner){
 // Boulders gather round the foot of the rock, wet and dark at the waterline.
 for(let i=0;i<34;i++){const a=i*2.399,r=11.2+2.7*Math.abs(Math.sin(i*5.1)),x=tower.x+r*Math.sin(a),v=tower.z+r*Math.cos(a),w=.8+1.3*Math.abs(Math.sin(i*3.7));if(Math.abs(v-z)<4&&x<tower.x)continue
  const y=-1.7+.7*Math.abs(Math.sin(i*2.1)),g=shoreRockGeometry(i,w,w*.72,w*.9)
  k.put(g,i%3?0x9c9088:0x857c7c,x,y,v,{ry:a},.05,p=>shoreRockShade(y,p,0,a));g.dispose()}
}
// Flower boxes hang outside the rail, and a rose arch stands at either end.
function flowers(k:Joiner){
 const petals=[0xff8fab,0xfff4ea,0xffb3c4,0xf2607a,0xffd9a0]
 for(let i=0;i<10;i++)for(const s of [-1,1]){
  const x=from+(i+.5)*long/10,h=y(x)+.28,w=z+s*(half+.66)
  k.box(0xb9814f,x,h,w,1.9,.34,.36,undefined,.06)
  for(let j=0;j<13;j++){const u=x+(j/12-.5)*1.8,drop=.5*Math.abs(Math.sin(j*2.7+i));k.ball(j%2?0x5a9e50:0x78b45f,u,h+.2-drop*.4,w+s*.12,.19,.17+drop*.45,.17);k.ball(petals[(j+i)%5]!,u,h+.34-drop*.7*(j%2),w+s*(.18+.08*(j%2)),.13,.12,.13);if(j%3===0)k.ball(petals[(j+i+2)%5]!,u+.06,h-drop*.75,w+s*.26,.1)}
 }
 for(const x of [from+.4,to-.4]){const h=y(x),w=half+.26
  for(const s of [-1,1])k.pole(cap,x,h+1.7,z+s*w,.09,2.4)
  for(let i=0;i<46;i++){const t=i/45*Math.PI,v=z+w*Math.cos(t),u=h+2.6+1.35*Math.sin(t),n=Math.sin(i*7.3);k.ball(i%2?0x4f9150:0x76b35e,x+.12*n,u,v,.3,.27,.27);k.ball(petals[i%5]!,x+(i%2?.27:-.27),u+.13*n,v+.1*Math.cos(i*5),.17,.16,.17);if(i%4===0)k.ball(petals[(i+1)%5]!,x,u+.27,v,.15)}}
}
export function seaBridge(home:T.Object3D){
 const root=group(home as T.Group),stones=joiner(977),rails=joiner(983);root.name='sea-bridge';root.scale.set(1/span,1/rise,1/span)
 arches(stones);walk(rails);flowers(rails);reeds(stones)
 const spots:[number,number,number][]=[]
 for(let i=0;i<=5;i++)for(const s of [-1,1]){const x=from+long*i/5,w=z+s*(half+.26),h=y(x)
  rails.box(cap,x,h+.55,w,.62,1.2,.62,undefined,.05);rails.box(red,x,h+1.2,w,.74,.14,.74,undefined,.04)
  if((i+(s>0?1:0))%2){rails.pole(iron,x,h+2,w,.05,1.6);rails.cone(0x33505e,x,h+3.1,w,.24,.22);spots.push([x,h+2.86,w])}else{rails.ball(brass,x,h+1.44,w,.2)}}
 lamps(root,0xffe6ae,spots,.2,.5,2.8)
 // Warm bulbs swing from lamp to lamp, crossing over the walk.
 const bulbs:[number,number,number][]=[]
 for(let i=0;i<5;i++)for(const s of [-1,1]){
  const x=from+long*i/5,x2=from+long*(i+1)/5,a=((i+(s>0?1:0))%2)?s:-s,line:[number,number,number][]=[]
  if(s<0)continue
  for(let j=0;j<=16;j++){const t=j/16;line.push([x+(x2-x)*t,y(x)+(y(x2)-y(x))*t+2.8-3*t*(1-t)*.95,z+a*(half+.26)*(1-2*t)])}
  rails.tube(iron,.016,line,4);for(let j=1;j<16;j++){const [u,h,w]=line[j]!;bulbs.push([u,h-.09,w])}
 }
 lamps(root,0xffd489,bulbs,.085,.6,3)
 // Pools of light on the stones below each lamp.
 for(const [x,,w] of spots){const pool=new T.Mesh(new T.PlaneGeometry(4.6,4.6).rotateX(-Math.PI/2),glow);pool.position.set(x,y(x)+.06,w+(w>z?-1.1:1.1));pool.scale.z=.62;pool.onBeforeRender=()=>{glow.opacity=.55*duskLevel.value};root.add(pool)}
 // White pickets round the rock, open to the bridge, with sea pinks inside.
 const n=30,garden=group(root)
 for(let i=0;i<n;i++){const a=-Math.PI/2+.3+i/(n-1)*(Math.PI*2-.6),b=a+(Math.PI*2-.6)/(n-1),R=islet-.5,u=tower.x+R*Math.sin(a),v=tower.z+R*Math.cos(a)
  rails.pole(cap,u,L+.45,v,.08,.95);rails.ball(i%2?0xffd9a0:cap,u,L+.98,v,.12)
  if(i<n-1){const p=tower.x+R*Math.sin(b),q=tower.z+R*Math.cos(b),l=Math.hypot(p-u,q-v);rails.within((u+p)/2,L,(v+q)/2,{ry:Math.atan2(p-u,q-v)},()=>{for(const h of [.4,.74])rails.box(cap,0,h,0,.05,.09,l)})}
  if(i%2){const m=atelierMesh('posy');m.position.set(tower.x+(R-.75)*Math.sin(a),L,tower.z+(R-.75)*Math.cos(a));m.rotation.y=i;garden.add(m)}}
 batch(garden);root.add(stones.bake('bridge-stone'),rails.bake('bridge-rails'))
 return root
}
