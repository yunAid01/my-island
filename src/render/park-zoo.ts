import * as T from 'three'
import {batch,box,group,oval,shape} from './toys.ts'
import {zooSite,zooAnimals,zooPose,type ZooKind} from '../world/park-zones.ts'

const limb=new T.CylinderGeometry(1,1,1,10)
type Leg={hip:T.Group,knee:T.Group,front:boolean,side:number}
type Beast={root:T.Group,legs:Leg[],neck:T.Group,head:T.Group,tail:T.Group,extra:T.Group[],kind:ZooKind}

// Two-segment legs pivot at the hip or shoulder and bend at the knee, so the
// hooves or feet plant on the ground under the body.
function leg(body:T.Group,x:number,y:number,z:number,upper:number,lower:number,r:number,coat:number,foot:number,front:boolean,side:number){
 const hip=group(body,x,y,z),thigh=group(hip)
 shape(thigh,limb,coat,0,-upper/2,0,r,upper,r)
 const knee=group(hip,0,-upper,0),shin=group(knee)
 oval(shin,coat,0,0,0,r*1.05)
 shape(shin,limb,coat,0,-lower/2,0,r*.8,lower,r*.8)
 shape(shin,limb,foot,0,-lower+.03,0,r*1.05,.07,r*1.05)
 batch(thigh);batch(shin)
 return {hip,knee,front,side}
}
function giraffe(root:T.Group):Beast{
 const coat=0xe5a650,patch=0x8a4f24,pale=0xf5dcae,hoof=0x3a2a22
 const body=group(root,0,0,0),torso=group(body,0,2.0,0)
 // A torso that slopes down from high withers to the rump.
 const t=oval(torso,coat,0,0,0,.42,.38,.85);t.rotation.x=-.18
 oval(torso,pale,0,-.18,.05,.34,.24,.7)
 for(const [x,y,z] of ([[.36,.08,.35],[-.36,.05,.1],[.37,-.05,-.3],[-.37,.1,-.45],[.3,.24,.05],[-.3,.22,.55],[0,.36,-.1],[.38,.1,.62]] as [number,number,number][]))oval(torso,patch,x,y,z,.04,.13,.15).rotation.y=x>0?.05:-.05
 batch(torso)
 const legs=[[.2,.62],[-.2,.62],[.2,-.6],[-.2,-.6]].map(([x,z],i)=>leg(body,x!,1.78,z!,.9,.88,.095,coat,hoof,i<2,x!>0?1:-1))
 const neck=group(body,0,2.18,.66);neck.rotation.x=.42
 const n=group(neck)
 shape(n,limb,coat,0,.68,0,.15,1.4,.17)
 for(let i=0;i<5;i++)oval(n,patch,(i%2?.13:-.13),.25+i*.25,.02,.03,.08,.08)
 for(let i=0;i<7;i++)box(n,patch,0,.2+i*.2,-.15,.05,.16,.06)
 batch(n)
 const head=group(neck,0,1.42,.02),h=group(head)
 h.rotation.x=1.05
 oval(h,coat,0,.1,0,.15,.3,.14)
 oval(h,pale,0,.36,0,.11,.14,.11)
 for(const s of [-1,1]){
  shape(h,limb,coat,s*.06,-.12,-.06,.025,.18,.025).rotation.z=s*.2
  oval(h,patch,s*.068,-.22,-.07,.04)
  oval(h,coat,s*.16,-.06,-.04,.09,.04,.05).rotation.z=s*.5
  oval(h,0x24181a,s*.12,.02,.07,.03,.035,.03)
 }
 batch(h)
 const tail=group(body,0,2.0,-.82),tl=group(tail)
 shape(tl,limb,coat,0,-.35,0,.025,.7,.025);oval(tl,patch,0,-.72,0,.05,.1,.05)
 batch(tl);tail.rotation.x=-.25
 return {root,legs,neck,head,tail,extra:[],kind:'giraffe'}
}
function elephant(root:T.Group):Beast{
 const hide=0x9aa0a8,dark=0x7b8088,toe=0xe6dccb
 const body=group(root),torso=group(body,0,1.35,0)
 oval(torso,hide,0,0,0,.72,.66,1.05)
 oval(torso,dark,0,-.35,0,.6,.3,.85)
 oval(torso,hide,0,.12,-.6,.62,.56,.55)
 batch(torso)
 const legs=[[.38,.55],[-.38,.55],[.38,-.6],[-.38,-.6]].map(([x,z],i)=>leg(body,x!,1.05,z!,.5,.52,.2,hide,toe,i<2,x!>0?1:-1))
 const neck=group(body,0,1.5,.95)
 const head=group(neck,0,.05,.2),h=group(head)
 oval(h,hide,0,.08,.1,.48,.5,.46)
 for(const s of [-1,1]){
  oval(h,0x24181a,s*.27,.15,.42,.04,.045,.03)
  shape(h,limb,toe,s*.2,-.28,.42,.035,.32,.035).rotation.x=1.1
 }
 batch(h)
 const ears=[-1,1].map(s=>{const e=group(head,s*.42,.12,0),m=group(e);oval(m,hide,s*.22,0,0,.3,.42,.06);oval(m,0xd3a5a5,s*.22,0,.04,.2,.3,.03);batch(m);return e})
 const trunk=group(head,0,-.12,.48),tr=group(trunk)
 for(let i=0;i<6;i++)shape(tr,limb,hide,0,-.12-i*.17,i*.035,.13-i*.013,.2,.13-i*.013)
 batch(tr)
 const tail=group(body,0,1.55,-1.08),tl=group(tail)
 shape(tl,limb,dark,0,-.3,0,.03,.6,.03);batch(tl);tail.rotation.x=-.2
 return {root,legs,neck,head,tail,extra:[trunk,...ears],kind:'elephant'}
}
function zebra(root:T.Group):Beast{
 const coat=0xf7f3ea,stripe=0x262426,hoof=0x2b2525
 const body=group(root),torso=group(body,0,.95,0)
 oval(torso,coat,0,0,0,.3,.33,.62)
 for(let i=0;i<8;i++){const z=-.5+i*.14,k=Math.sqrt(Math.max(.15,1-(z/.62)**2));oval(torso,stripe,0,0,z,.305*k,.335*k,.025)}
 batch(torso)
 const legs=[[.15,.42],[-.15,.42],[.15,-.42],[-.15,-.42]].map(([x,z],i)=>leg(body,x!,.78,z!,.4,.38,.055,coat,hoof,i<2,x!>0?1:-1))
 const neck=group(body,0,1.08,.5);neck.rotation.x=.75
 const n=group(neck)
 shape(n,limb,coat,0,.25,0,.11,.55,.14)
 for(let i=0;i<4;i++)shape(n,limb,stripe,0,.08+i*.13,0,.113,.03,.143)
 for(let i=0;i<6;i++)box(n,stripe,0,.06+i*.09,-.12,.04,.08,.05)
 batch(n)
 const head=group(neck,0,.52,0),h=group(head)
 h.rotation.x=1.2
 oval(h,coat,0,.1,0,.1,.24,.11)
 oval(h,stripe,0,.3,0,.08,.08,.085)
 for(const s of [-1,1]){oval(h,coat,s*.07,-.12,-.04,.03,.08,.03).rotation.z=s*.3;oval(h,stripe,s*.09,.0,.07,.022,.026,.02)}
 batch(h)
 const tail=group(body,0,1.0,-.62),tl=group(tail)
 shape(tl,limb,coat,0,-.22,0,.02,.44,.02);oval(tl,stripe,0,-.46,0,.04,.08,.04)
 batch(tl);tail.rotation.x=-.3
 return {root,legs,neck,head,tail,extra:[],kind:'zebra'}
}
let signTexture:T.CanvasTexture|undefined
function sign(text:string){
 if(typeof document==='undefined')return
 const c=document.createElement('canvas');c.width=384;c.height=110
 const g=c.getContext('2d')!
 g.fillStyle='#6b4a2c';g.fillRect(0,0,384,110);g.strokeStyle='#f3d27a';g.lineWidth=8;g.strokeRect(5,5,374,100)
 g.fillStyle='#fff6dc';g.textAlign='center';g.textBaseline='middle';g.font='bold 52px Jua,sans-serif';g.fillText(text,192,57)
 signTexture=new T.CanvasTexture(c);signTexture.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(1.9,.55),new T.MeshBasicMaterial({map:signTexture,toneMapped:false}))
}
// The paddock: savanna sand, a pond, rocks, an acacia, hay, a timber fence on
// three sides and a low wall with a viewing deck where visitors stand.
function paddock(scene:T.Scene){
 const {x,z,hx,hz}=zooSite
 const root=group(scene,x,0,z);root.name='park-zoo'
 const g=group(root)
 box(g,0xe2c48c,0,.015,0,hx*2,.05,hz*2)
 oval(g,0xd4b277,-1.2,.03,1.4,2.4,.03,1.5)
 oval(g,0x5aa9c4,2.4,.035,-2.2,1.25,.02,.8)
 oval(g,0x8fc7d6,2.3,.04,-2.25,.9,.02,.55)
 for(const [rx,rz,s] of [[-4.4,-3,.6],[-3.7,-3.4,.42],[4.3,2.7,.5],[-4.6,3.3,.38],[1,3.4,.34]])oval(g,0x9c8a78,rx!,s!*.45,rz!,s!,s!*.75,s!*.85)
 // Acacia: a forked trunk and a flat, wide canopy for the giraffe to browse.
 shape(g,limb,0x6e4a30,-3.2,1.3,-.8,.12,2.6,.12)
 for(const s of [-1,1])shape(g,limb,0x6e4a30,-3.2+s*.35,2.55,-.8,.06,.9,.06).rotation.z=-s*.6
 oval(g,0x6f9e48,-3.2,3.05,-.8,1.5,.28,1.2)
 oval(g,0x80b055,-3.0,3.22,-.7,1.1,.2,.9)
 for(const [hx2,hz2] of [[3.6,2.4],[3.2,2.9]])oval(g,0xd8b45c,hx2!,.2,hz2!,.45,.25,.38)
 box(g,0x8a6a48,3.2,.25,-.5,.9,.22,.35)
 // Fence: posts and two rails on the west, north and south sides.
 const post=0x8a6a48,rail=0xb38b5e
 const run=(ax:number,az:number,bx:number,bz:number)=>{
  const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.1)
  for(let i=0;i<=n;i++){const t=i/n;box(g,post,ax+(bx-ax)*t,.55,az+(bz-az)*t,.12,1.1,.12)}
  for(const y of [.45,.9]){const r=box(g,rail,(ax+bx)/2,y,(az+bz)/2,Math.abs(bx-ax)+.1,.07,Math.abs(bz-az)+.1)}
 }
 run(-hx,-hz,hx,-hz);run(-hx,hz,hx,hz);run(-hx,-hz,-hx,hz)
 // East: a low stone wall with a timber deck and a rail for watching.
 box(g,0xcdbb9e,hx,.3,0,.4,.6,hz*2)
 box(g,0x9d7a52,hx+.75,.08,0,1.3,.12,hz*1.4)
 for(let i=-3;i<=3;i++)box(g,post,hx+.12,.8,i*1.2,.07,.45,.07)
 box(g,rail,hx+.12,1.02,0,.07,.06,hz*1.75)
 batch(g)
 const label=sign('꾸버 동물원')
 if(label){label.position.set(hx+.24,1.45,-hz+.7);label.rotation.y=Math.PI/2;root.add(label)
  const p=group(root);box(p,post,hx+.18,.8,-hz+.05,.1,1.6,.1);box(p,post,hx+.18,.8,-hz+1.35,.1,1.6,.1);batch(p)}
 return root
}
export function parkZoo(scene:T.Scene){
 const home=paddock(scene)
 const beasts=zooAnimals.map(a=>{
  const root=group(scene)
  root.name='park-zoo-'+a.kind
  return a.kind==='giraffe'?giraffe(root):a.kind==='elephant'?elephant(root):zebra(root)
 })
 return (t:number)=>{
  if(!home.visible)return
  beasts.forEach((b,i)=>{
   const p=zooPose(i,t)
   b.root.position.set(p.x,0,p.z);b.root.rotation.y=p.yaw
   const swing=p.stride*(b.kind==='elephant'?.28:.42)
   for(const l of b.legs){
    // Diagonal pairs move together; the knee folds as the leg swings back.
    const s=Math.sin(p.phase+(l.front===(l.side>0)?0:Math.PI))
    l.hip.rotation.x=s*swing
    l.knee.rotation.x=l.front?Math.max(0,-s)*swing*1.1:-Math.max(0,s)*swing*1.1
   }
   b.root.position.y=p.stride*.025*Math.abs(Math.sin(p.phase))
   b.tail.rotation.z=.25*Math.sin(t*2.3+i)
   b.neck.rotation.z=.05*Math.sin(t*.8+i)
   if(b.kind==='giraffe')b.head.rotation.x=.12*Math.sin(t*.6+i)
   if(b.kind==='zebra')b.neck.rotation.x=.75+(p.stride?0:.5+.2*Math.sin(t*1.1))
   if(b.kind==='elephant'){
    b.extra[0]!.rotation.x=-.25+.22*Math.sin(t*1.3)
    b.extra[0]!.rotation.z=.12*Math.sin(t*.9)
    b.extra[1]!.rotation.y=.3+.15*Math.sin(t*2.1);b.extra[2]!.rotation.y=-.3-.15*Math.sin(t*2.1)
   }
  })
 }
}
