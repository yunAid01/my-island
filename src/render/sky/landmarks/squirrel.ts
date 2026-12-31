import type * as T from 'three'
import {ball,both,limb,melt} from '../../parts/soft-form.ts'
import {type Mason,type P3,PI,cos,mason,sides,sin,tau} from './mason.ts'
import {type Floor,top} from './terrace.ts'
import {leafShape,rosette} from './greenery.ts'
import {motes} from './motes.ts'

// The acorn clock: a great acorn set on an old stump. There is a door between
// the roots, a balcony round the rim, and the hands tell the real hour.
const bark=[0x8a5a34,0x7a4e2d,0x996741],nut=[0xc98a45,0xdda257],cream=0xfff1d2,gold=0xf4bb45,warm=0xffcb6b,red=0xc9502f
const maple=[0xe0702c,0xf09a35,0xd2502a,0xf6bb48]
export const squirrelFloor:Floor={wall:[0xa9835c,0xb8916a,0x997450],kerb:[0xd9bf96,0xe5cda6,0xcbb088],slab:[0xe6d2ae,0xd9c29b,0xeedcbc],trim:red,lamp:warm,leaf:maple}
const z0=-.8,rim=top+2.55

function stump(k:Mason){
 // Fluted bark that swells into the roots.
 k.lathe(p=>sin(Math.atan2(p.x,p.z)*13)>.2?bark[0]!:bark[1]!,0,top,z0,[[2.55,0],[2.2,.25],[1.98,.7],[1.9,1.5],[1.98,2.2],[2.12,2.5],[0,2.5]],52,undefined,p=>.86+.2*sin(Math.atan2(p.x,p.z)*13)**2)
 for(let i=0;i<8;i++){const a=(i+.5)*tau/8;if(cos(a)>.86)continue;const c=sin(a),d=cos(a),l=i%2?1.55:1.15;k.sweep(k.pick(bark),[[1.75*c,top+1.15,z0+1.75*d],[2.12*c,top+.5,z0+2.12*d],[(2.1+l*.5)*c,top+.17,z0+(2.1+l*.28)*d],[(2.1+l)*c,top+.02,z0+(2.1+l*.45)*d]],u=>.36*(1-.72*u),9,7)}
 // The door, with its own small roof and step.
 const z=z0+1.95,arch=(w:number,h:number)=>[[-w,0],[w,0],[w,h*.62],[w*.7,h*.88],[0,h],[-w*.7,h*.88],[-w,h*.62]] as const
 k.panel(cream,0,top,z,.34,arch(.66,1.62));k.panel(red,0,top,z+.05,.34,arch(.52,1.45));k.as({glow:1},()=>k.lathe(warm,0,top+1.02,z+.21,[[0,.05],[.17,.04],[.19,0]],14,{rx:PI/2}));k.as({gloss:.8},()=>k.orb(gold,.34,top+.66,z+.26,.05,8))
 for(const s of sides)k.as({cap:.0},()=>k.panel(maple[2]!,s*.42,top+1.72,z+.12,.62,[[-.55,-.13],[.55,-.13],[.55,0],[-.55,0]],{rz:-s*.5},.03))
 for(const [a,y] of [[.95,1.5],[-.95,1.5],[2.3,1.4],[-2.3,1.4]] as const)k.within(1.88*sin(a),top+y,z0+1.88*cos(a),{ry:a},()=>{k.lathe(cream,0,0,0,[[0,.08],[.3,.08],[.32,0]],14,{rx:PI/2});k.as({glow:1},()=>k.lathe(warm,0,0,.05,[[0,.06],[.21,.06],[.22,0]],14,{rx:PI/2}));k.block(bark[1]!,0,-.2,.12,.035,.4,.03,undefined,.01);k.block(bark[1]!,0,-.017,.12,.4,.035,.03,undefined,.01)})
}
function balcony(k:Mason){
 k.lathe(0xb98553,0,rim-.12,z0,[[2,-.1],[2.62,0],[2.66,.12],[2.6,.17],[0,.17]],30)
 for(let i=0;i<9;i++){const a=i*tau/9;k.sweep(k.pick(bark),[[1.98*sin(a),rim-.62,z0+1.98*cos(a)],[2.2*sin(a),rim-.3,z0+2.2*cos(a)],[2.52*sin(a),rim-.1,z0+2.52*cos(a)]],()=>.08,4,6)}
 for(let i=0;i<18;i++){const a=i*tau/18;k.post(cream,2.5*sin(a),rim+.03,z0+2.5*cos(a),.045,.04,.6,6)}
 k.ring(red,0,rim+.65,z0,2.5,.065,{rx:PI/2},36)
}
function acorn(k:Mason){
 const y=rim+.02
 k.as({gloss:.45},()=>k.lathe(p=>p.y<.5?0xa86c34:p.y>2.3?nut[1]!:nut[0]!,0,y,z0,[[.7,0],[1.25,.2],[1.72,.8],[1.98,1.6],[2.05,2.4],[1.98,3.05],[0,3.05]],36,undefined,p=>.95+.07*sin(Math.atan2(p.x,p.z)*22)))
 // Scales of the cap lie over each other from the brim to the stalk.
 k.lathe(0x7d4b2a,0,y+2.9,z0,[[2.0,-.12],[2.32,.02],[2.28,.4],[1.9,1.0],[1.2,1.48],[.4,1.72],[0,1.74]],30)
 const line=[[2.42,-.08],[2.36,.3],[2.12,.7],[1.72,1.08],[1.2,1.42],[.66,1.66]] as const
 line.forEach(([r,h],j)=>{const n=Math.round(r*8.4);for(let i=0;i<n;i++){const a=(i+j%2/2)*tau/n;k.within(r*sin(a),y+3.0+h,z0+r*cos(a),{ry:a,rx:1.5-j*.24+PI/2-1.42},()=>k.put(leafShape(.52,.2,.18,2),k.pick([0x96592f,0xa96a39,0x824c29]),0,.02,-.32))}})
 k.sweep(0x6d4526,[[0,y+4.5,z0],[.04,y+4.95,z0],[.3,y+5.35,z0]],u=>.2-.06*u,7,8)
 for(const s of sides)k.put(leafShape(1.25,.36,.5,5),s<0?maple[0]!:maple[3]!,.12,y+4.95,z0,{ry:s*1.15+.2,rx:-.35})
 // Clock face, sunk into a wooden ring on the front of the nut.
 k.within(0,y+1.75,z0+1.93,{},()=>{
  k.as({gloss:.5},()=>k.ring(0x7a4a28,0,0,.06,1.12,.13,{},36));k.as({glow:.32},()=>k.lathe(cream,0,0,-.12,[[0,.2],[1.06,.2],[1.1,.1]],32,{rx:PI/2}))
  for(let i=0;i<12;i++)k.within(0,0,.09,{rz:-i*tau/12},()=>i%3?k.orb(bark[1]!,0,.88,0,[.045,.045,.02],7):k.put(leafShape(.3,.085,.05,3),red,0,.74,0,{rx:-PI/2+.05}))
 })
 for(const a of [1.35,-1.35,PI])k.within(1.98*sin(a),y+1.7,z0+1.98*cos(a),{ry:a},()=>{k.lathe(cream,0,0,-.05,[[0,.12],[.38,.12],[.4,0]],16,{rx:PI/2});k.as({glow:1},()=>k.lathe(warm,0,0,0,[[0,.1],[.28,.1],[.3,0]],16,{rx:PI/2}))})
}
function singer(k:Mason){
 // A little chorister with its music, and a chair kept free beside it.
 const form=melt(.1,ball(0,.42,0,.3,.38,.28),ball(0,.95,.06,.27,.25,.25),both(limb([[.15,1.12,0],[.19,1.3,-.02]],[.09,.04])),both(ball(.16,.08,.16,.12,.08,.19)),both(limb([[.24,.6,.08],[.3,.5,.3],[.16,.52,.42]],[.09,.07,.07])),limb([[0,.2,-.25],[0,.45,-.55],[0,.95,-.62],[0,1.28,-.42],[0,1.18,-.25]] as P3[],[.14,.24,.28,.22,.1]))
 k.within(3.1,top,2.1,{ry:-.45,s:1.12},()=>{
  k.clay({form,paint:(x,y,z)=>z>.16&&y<.75&&Math.abs(x)<.2&&y>.12?cream:0xc06a34,cell:.115},0,0,0)
  for(const s of sides)k.as({gloss:.9},()=>k.orb(0x2a1a14,s*.12,1.0,.28,[.04,.05,.03],7));k.orb(0x5a2f22,0,.93,.32,.035,6)
  k.post(gold,0,0,.8,.03,.02,.7,6);k.block(cream,0,.66,.76,.52,.36,.03,{rx:-.4},.01)
 })
 k.within(4.15,top,1.35,{ry:-.6},()=>{for(const x of sides)for(const z of sides)k.post(bark[0]!,x*.2,0,z*.18,.035,.035,.42,6);k.block(0xb98553,0,.42,0,.54,.07,.5);k.panel(red,0,.5,-.22,.07,[[-.26,0],[.26,0],[.24,.45],[0,.6],[-.24,.45]],{rx:.08},.02)})
}
export function squirrel(k:Mason,group:T.Object3D){
 stump(k);balcony(k);acorn(k);singer(k)
 for(const [x,z,s] of [[-3.3,2.25,1],[-3.85,1.75,.7],[-2.85,2.7,.55]] as const)k.within(x,top,z,{s},()=>{k.lathe(cream,0,0,0,[[.2,0],[.15,.3],[.17,.6]],12);k.as({gloss:.3},()=>k.lathe(red,0,.5,0,[[.16,.03],[.52,.0],[.5,.16],[.32,.36],[0,.45]],16));for(let i=0;i<6;i++)k.orb(cream,.33*sin(i*2.4)*(i?1:0),.86-(i?.08:0),.33*cos(i*2.4)*(i?1:0),[.08,.035,.08],6)})
 rosette(k,maple,-4.2,top,2.7,{count:6,long:.6,wide:.13,droop:.5,lift:.5,steps:3})
 const hands=[[.62,.07,0x5b3a22],[.9,.045,red]].map(([l,w,c],i)=>{const m=mason(17+i);m.as({gloss:.4},()=>{m.panel(c!,0,0,0,.05,[[-w!,-.16],[w!,-.16],[w!*1.3,l!*.6],[0,l!],[-w!*1.3,l!*.6]],undefined,.012);m.orb(gold,0,0,.03,.09,8)});const h=m.finish(group,i?'minute-hand':'hour-hand',{cap:cream,day:.2});h.position.set(0,rim+1.77,z0+2.07+.05*i);return h})
 const fall=motes(group,Array.from({length:18},(_,i)=>[4.4*sin(i*2.4)*((i%6+2)/7),9.2-(i%4)*.7,2.9*cos(i*2.4),.55] as const),maple,{rise:-8.4,wide:1.6,sway:.45,every:10,glow:.06,gloss:.1},leafShape(.34,.11,.9,2))
 return (t:number)=>{
  const day=(Date.now()/3.6e6+9)%12
  hands[0]!.rotation.z=-day*tau/12;hands[1]!.rotation.z=-(day%1)*tau
  fall(t)
 }
}
