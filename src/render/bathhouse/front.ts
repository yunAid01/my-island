import type * as T from 'three'
import {hoop,panes,vault} from '../island-rail/parts.ts'
import {slope} from '../parts/house-kit.ts'
import {cedar,cedarLight,cypress,noren,paperLantern,plaster,railJoiner,shoji,slate,turned,uprightSign} from './kit.ts'

// The bath house from outside: plaster between dark posts under a heavy tiled
// roof, a rounded porch with an indigo curtain, and the old brick chimney.
export function bathFront(g:T.Group){
 const k=railJoiner(953),glow=panes(),lamps=panes(),half=3.95,back=-2.55,front=1.45,mid=(back+front)/2,deep=(front-back)/2
 k.stones(0xb5afa3,0,0,mid,half*2+.7,.34,deep*2+.7,2,.62,0x6d675e)
 k.box(plaster,0,1.78,mid,half*2,2.9,deep*2,undefined,0)
 k.box(cedar,0,.78,mid,half*2+.05,.94,deep*2+.05)
 // Cedar skirting of upright boards, posts on every corner and the beams they carry.
 for(const [w,d,ry] of [[half,deep,0],[half,deep,Math.PI],[deep,half,Math.PI/2],[deep,half,-Math.PI/2]] as const)k.within(0,0,mid,{ry},()=>{
  const n=Math.round(w*2/.3);for(let i=0;i<n;i++)k.box(cedarLight,-w+(i+.5)*w*2/n,.78,d+.02,w*2/n-.02,.92,.06,undefined,.09)
  k.box(cedar,0,1.28,d+.04,w*2+.1,.09,.12);k.box(cedar,0,2.72,d+.03,w*2+.1,.13,.1);k.box(cedar,0,3.18,d+.02,w*2+.2,.16,.16)
  const m=w>deep+.1?6:3;for(let i=0;i<=m;i++)k.box(cedar,-w+i*w*2/m,1.78,d+.03,i%m?.13:.2,2.9,i%m?.1:.2)
 })
 const line=slope(3.0,1.72,8,.42)
 k.within(0,0,mid,{},()=>{
  k.gable({line,y:3.24,half:half+.55,fill:plaster,wall:half-.02,trim:cedar,colors:slate,tile:'round',step:.33,turn:true})
  // Ridge: stacked tiles in a white bed, with a rounded end tile at each gable.
  k.box(0xf4ecdb,0,5.05,0,half*2+1,.12,.3);k.box(slate[1]!,0,5.17,0,half*2+1.12,.14,.24);k.pole(slate[0]!,0,5.27,0,.11,half*2+1.16,{rz:Math.PI/2})
  for(const s of [-1,1]){turned(k,slate[1]!,s*(half+.6),5.14,0,[[0,-.05],[.3,-.05],[.3,.05],[0,.05]],20,{rz:Math.PI/2});k.ball(0xe3ab49,s*(half+.67),5.14,0,.06,.13,.13)}
  for(const s of [-1,1])for(let i=0;i<15;i++)k.box(cedarLight,-half-.3+i*(half*2+.6)/14,3.2,s*(deep+.35),.09,.1,.75,{rx:s*.16})
 })
 // Porch on two posts: a rounded bark roof over a carved beam.
 for(const s of [-1,1]){k.box(0xaaa59b,s*1.45,.2,2.5,.46,.4,.46);k.box(cedar,s*1.45,1.5,2.5,.2,2.3,.2);k.box(cedar,s*1.2,2.42,2.5,.5,.1,.12,{rz:s*.7});k.box(cedar,s*1.45,2.72,1.95,.14,.16,1.2)}
 k.box(cedar,2.02,1.12,2.56,.54,1.2,.05);k.box(cedar,1.68,1.5,2.53,.3,.07,.05);k.box(cedar,1.68,.75,2.53,.3,.07,.05)
 k.box(cedar,0,2.72,2.5,3.5,.22,.2);k.box(0xb5afa3,0,.1,2.35,3.5,.2,1);k.box(0xc6c0b3,0,.24,1.9,3.1,.14,.7)
 k.within(0,2.72,0,{},()=>{
  vault(k,slate[1]!,1.98,.95,.36,1.9,.17,1.95);vault(k,0xf4ecdb,1.94,.92,.27,1.8,.09,1.95)
  for(let i=0;i<7;i++){const u=(i/6*2-1)*.92;k.pole(slate[i%3]!,u*2.02,.36+.95*Math.sqrt(1-(u*.94)**2)-.12,1.95,.06,1.94,{rx:Math.PI/2})}
 })
 vault(k,cedar,1.8,.84,3.0,.1,.13,2.86)
 k.box(cedar,0,3.1,2.8,.13,.5,.08)
 for(const s of [-1,1]){k.box(cypress,s*.5,3.04,2.8,.34,.22,.05,{rz:s*-.25})}
 // Sliding doors behind the curtain, and paper windows to either side.
 for(const s of [-1,1])shoji(k,glow,s*.62,1.5,front+.06,1.14,2.0,3,5)
 k.box(cedar,0,2.6,front+.1,2.7,.14,.2)
 for(const s of [-1,1]){
  shoji(k,glow,s*2.72,1.98,front+.06,1.5,1.24,5,3)
  k.box(cedar,s*2.72,1.28,front+.22,1.74,.1,.34);for(let i=0;i<3;i++)k.box(cedar,s*2.72-.6+i*.6,1.16,front+.17,.07,.16,.2)
  // A little tiled eave over each window.
  k.within(s*2.72,2.78,front+.02,{},()=>k.row('round',slate,[[0,.2],[.62,-.02]],0,.95,.3))
  shoji(k,glow,s*2.6,1.98,back-.06,1.1,1,4,3)
 }
 for(const s of [-1,1]){k.within(s*(half+.03),1.98,mid,{ry:s*Math.PI/2},()=>{for(let i=0;i<7;i++)k.box(cedar,-.7+i*.233,0,.05,.07,1.1,.08);for(const e of [-1,1])k.box(cedar,0,e*.58,.06,1.7,.09,.12)});glow.box(s*(half+.01),1.98,mid,.03,1.1,1.5)}
 for(const s of [-1,1])paperLantern(k,lamps,s*1.9,2.2,2.42,1.25)
 for(const s of [-1,1])k.box(cedar,s*1.72,2.74,2.45,.5,.07,.07)
 // The chimney of every old public bath, soot at its lip.
 for(let j=0;j<20;j++)for(let i=0;i<4;i++)k.within(-2.9,.2+j*.4,-2.05,{ry:i*Math.PI/2},()=>k.box(j>17?0xe9dfcd:[0xb8604a,0xc56b52,0xad5744][(i+j)%3]!,0,.2,.33-j*.006,.7-j*.012,.38,.07,undefined,.07))
 k.box(0x5a3b34,-2.9,4.2,-2.05,.5,8,.5);k.box(0xe9dfcd,-2.9,8.25,-2.05,.8,.16,.8);k.box(0x3c3230,-2.9,8.34,-2.05,.44,.05,.44)
 // By the door: split wood for the kiln, a stack of basins, plants in stoneware.
 k.woodpile(0x9a6b45,0xe7c795,-3.15,2.05);for(const [x,z,s] of [[3.55,1.98,1.5],[-2.15,2.35,1.15]] as const)k.pot(0x6b7c86,0x5b8f4e,0xf6a6b4,x,z,s)
 for(let i=0;i<4;i++){turned(k,cypress,2.55,.02+i*.13,2.12,[[0,0],[.2,0],[.23,.17],[.2,.17],[.18,.04],[0,.04]],14);hoop(k,cedarLight,2.55,.1+i*.13,2.12,.222,.012,{rx:Math.PI/2})}
 g.add(k.bake('bath-house'));glow.light(g,0xfff0cf,.1,.95);lamps.light(g,0xf08a5a,.3,1.25)
 noren(g,'온천',2.6,.92,0,2.6,2.52)
 uprightSign(g,'찜질방',.48,1.12,2.02,1.12,2.6,'#f3e2bd','#5f4132')
 uprightSign(g,'꾸익탕',.52,1.7,-2.9,6.85,-1.65,'#fbf1dc','#b0432f')
}
