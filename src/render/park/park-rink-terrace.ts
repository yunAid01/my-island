import * as T from 'three'
import {box,group,oval,batch} from '../pets/toys.ts'

// The bumper rink is drawn at this scale inside its unchanged blocked area
// (the rink's physics runs in its own local coordinates, so play is the
// same). A low spectator terrace fills the ring between the smaller rink and
// the blocked edge, so nobody bumps into an invisible wall.
export const rinkScale=.7
export const rinkBlock={x:0,z:-5,hx:9.03,hz:6.56}
const deck=0xc99a68,plank=0xb5845a,rail=0xfff1d0,post=0x3e6f7a,leaf=0x5f9e4c
export function rinkTerrace(scene:T.Object3D){
 const root=group(scene,rinkBlock.x,0,rinkBlock.z);root.name='bumper-terrace'
 const g=group(root),{hx,hz}=rinkBlock,ix=8.5*rinkScale,iz=6*rinkScale
 // Four deck boards meeting at the corners, with plank lines.
 for(const s of [-1,1]){
  box(g,deck,0,.07,s*(iz+hz)/2,hx*2,.14,hz-iz)
  box(g,deck,s*(ix+hx)/2,.07,0,hx-ix,.14,iz*2)
  for(let i=1;i<4;i++){
   box(g,plank,0,.142,s*(iz+(hz-iz)*i/4),hx*2,.01,.03)
   box(g,plank,s*(ix+(hx-ix)*i/4),.142,0,.03,.01,iz*2)
  }
 }
 // A waist-high rail on the outer edge, with posts every metre or so.
 const rails:[number,number,number,number][]=[[-hx,-hz,hx,-hz],[-hx,hz,hx,hz],[-hx,-hz,-hx,hz],[hx,-hz,hx,hz]]
 for(const [ax,az,bx,bz] of rails){
  const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.2)
  for(let i=0;i<=n;i++)box(g,post,ax+(bx-ax)*i/n,.42,az+(bz-az)*i/n,.08,.56,.08)
  box(g,rail,(ax+bx)/2,.7,(az+bz)/2,Math.abs(bx-ax)+.12,.06,Math.abs(bz-az)+.12)
 }
 // Planters and little benches for watching the race, at people scale.
 for(const s of [-1,1]){
  for(const x of [-5.5,-2,2,5.5]){
   box(g,0x8a5a3c,x,.3,s*(hz-.85),.9,.32,.42)
   oval(g,leaf,x,.55,s*(hz-.85),.42,.26,.2)
  }
  for(const x of [-3.7,3.7]){
   box(g,0x6d4a32,x,.32,s*(iz+.75),.95,.05,.32)
   for(const e of [-1,1])box(g,post,x+e*.4,.22,s*(iz+.75),.06,.18,.28)
  }
 }
 batch(g)
 return root
}
