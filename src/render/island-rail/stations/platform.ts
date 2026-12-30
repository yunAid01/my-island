import * as T from 'three'
import {platformScale,railScale} from '../../../world/island-rail/size.ts'
import type {Joiner} from '../../parts/house-kit.ts'
import {brass,darkOak,disc,hoop,iron,oak,panes,stone,stoneShade,turned,type Panes,railJoiner} from '../parts.ts'

// Station space: x runs along the line, the platform edge is z 0 and the
// middle of the track lies at z 1.55. y 0 is the top of the platform.
// The platform surface is anchored at the original boarding height.
export const deckDepth=5.1,deckHeight=.62,trackAt=1.55
export type Station={root:T.Group,tick:(t:number)=>void}
export type Look={deck:number,edge:number,post:number,cap:number,sign:readonly [string,string,string]}
export type Site={k:Joiner,glow:Panes,root:T.Group,length:number}
function lamp(k:Joiner,glow:Panes,x:number,z:number,look:Look){
 turned(k,stone,x,0,z,[[.2,0],[.2,.1],[.12,.2],[.1,.26]],12);turned(k,look.post,x,.24,z,[[.055,0],[.04,.3],[.035,2],[.06,2.06]],10)
 k.tube(look.post,.022,[[x-.24,2.2,z],[x-.12,2.34,z],[x,2.3,z],[x+.12,2.34,z],[x+.24,2.2,z]],5)
 for(const s of [-1,1]){turned(k,look.cap,x+s*.24,2.08,z,[[.19,0],[.12,.08],[.04,.12],[0,.17]],14);glow.add(new T.SphereGeometry(.095,14,10),x+s*.24,2.02,z)}
 k.ball(brass,x,2.42,z,.05)
}
export function bench(k:Joiner,x:number,z:number,w=1.5,ry=0,wood=oak){
 k.within(x,0,z,{ry},()=>{
  for(const s of [-1,1]){k.box(iron,s*(w/2-.14),.2,.02,.06,.4,.36);k.tube(iron,.024,[[s*(w/2-.14),.36,.2],[s*(w/2-.14),.62,.22],[s*(w/2-.14),.62,-.12]],5);k.box(iron,s*(w/2-.14),.62,-.2,.05,.62,.05,{rx:-.16})}
  for(let i=0;i<4;i++)k.box(wood,0,.42,.17-i*.115,w,.05,.095,undefined,.08);for(let i=0;i<3;i++)k.box(wood,0,.58+i*.14,-.2-i*.022,w,.11,.045,{rx:-.16},.08)
 })
}
// Painted on canvas once; the board itself is real timber round it.
export function nameBoard({k,root}:Site,name:string,x:number,z:number,look:Look,w=2.5,note=''){
 for(const s of [-1,1]){turned(k,look.post,x+s*(w/2-.05),0,z,[[.07,0],[.055,.12],[.05,1.86],[.075,1.92]],10);k.ball(brass,x+s*(w/2-.05),2,z,.075)}
 k.box(darkOak,x,1.36,z,w-.1,.86,.09);k.box(look.cap,x,1.82,z,w+.02,.08,.17);k.box(look.cap,x,.92,z,w-.04,.06,.14)
 if(typeof document==='undefined')return
 const c=document.createElement('canvas');c.width=512;c.height=160
 const p=c.getContext('2d')!;p.fillStyle=look.sign[0];p.fillRect(0,0,512,160);p.strokeStyle=look.sign[1];p.lineWidth=5;p.strokeRect(9,9,494,142)
 p.fillStyle=look.sign[2];p.textAlign='center';p.textBaseline='middle';p.font='bold 74px Jua,sans-serif';p.fillText(name,256,note?66:84,460)
 if(note){p.fillStyle=look.sign[1];p.font='bold 26px Jua,sans-serif';p.fillText(note,256,126,460)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const face=new T.PlaneGeometry(w-.24,.74),ink=new T.MeshStandardMaterial({map,roughness:.7})
 // Readable from the train and from the footpath behind.
 for(const s of [1,-1]){const m=new T.Mesh(face,ink);m.name='station-name';m.position.set(x,1.36,z+s*.05);m.rotation.y=s>0?0:Math.PI;root.add(m)}
}
export function clock(k:Joiner,x:number,y:number,z:number,r:number,rim:number,face=0xfff8e6){
 disc(k,rim,x,y,z,r*1.14,.08);disc(k,face,x,y,z+.035,r,.03);hoop(k,rim,x,y,z+.05,r,r*.09)
 for(let i=0;i<12;i++){const a=i*Math.PI/6;k.box(iron,x+Math.sin(a)*r*.8,y+Math.cos(a)*r*.8,z+.055,i%3?r*.04:r*.08,i%3?r*.1:r*.17,.012,{rz:-a})}
 // Ten past ten: the friendliest hour on a clock face.
 for(const [a,l,w] of [[-1.05,.48,.1],[1.05,.68,.07]] as const)k.box(iron,x+Math.sin(a)*r*l/2,y+Math.cos(a)*r*l/2,z+.068,r*w,r*l,.014,{rz:-a})
 k.ball(brass,x,y,z+.075,r*.08)
}
// The raised deck shared by every stop, open at both ends by easy ramps.
export function platform(seed:number,name:string,note:string,length:number,look:Look,sign:number,build:(site:Site)=>void):Station{
 const root=new T.Group(),k=railJoiner(seed),glow=panes(),site={k,glow,root,length},half=length/2;root.name='station-'+name
 k.box(stoneShade,0,-.5,-deckDepth/2,length-.1,.9,deckDepth-.1)
 k.paving(look.deck,-.03,-deckDepth/2-.2,length-.1,deckDepth-.5,7,1.05)
 for(let i=0,n=Math.round(length/.9);i<n;i++){k.box(look.edge,(i+.5)*length/n-half,-.06,-.2,length/n-.025,.16,.44,undefined,.03);k.box([stone,stoneShade,0xd2c6b2][i%3]!,(i+.5)*length/n-half,-.4,-.08,length/n-.03,.5,.2,undefined,.07)}
 for(let i=0,n=Math.round(length/.9);i<n;i++){k.box(look.edge,(i+.5)*length/n-half,-.06,-deckDepth+.12,length/n-.025,.16,.4,undefined,.03);k.box([stoneShade,stone,0xd2c6b2][i%3]!,(i+.5)*length/n-half,-.4,-deckDepth+.02,length/n-.03,.5,.14,undefined,.07)}
 for(let i=0,n=Math.round(length/.42);i<n;i++)k.box(0xf0c05a,(i+.5)*length/n-half,.012,-.62,.33,.03,.17,undefined,.03)
 const riser=railScale/platformScale
 for(const s of [-1,1]){
  // Side steps lead down to the footpath that arrives beside the crossing.
  for(let j=0;j<3;j++)k.box(look.edge,s*(half+.18+j*.34),(-.13-j*.2)*riser,-1.9,.38,.16*riser,2.1,undefined,.04);k.box(stoneShade,s*(half+.4),-.55*riser,-1.9,.9,.4*riser,1.96)
  for(const z of [-.78,-3.02]){k.box(stone,s*(half+.02),.2,z,.24,.66,.24);k.ball(look.cap,s*(half+.02),.62,z,.13);k.tube(brass,.026,[[s*half,.5,z],[s*(half+.6),.22,z],[s*(half+1.15),-.12,z]],5);k.pole(iron,s*(half+1.12),-.36,z,.025,.5)}
 }
 for(const s of [-1,1])lamp(k,glow,s*(half-.42),-.98,look)
 nameBoard(site,name,sign,-1.25,look,2.3,note)
 build(site)
 root.add(k.bake('station-body'));glow.light(root)
 return {root,tick(){}}
}
