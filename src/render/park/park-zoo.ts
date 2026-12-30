import * as T from 'three'
import {batch,box,group,oval,shape} from '../pets/toys.ts'
import {zooSite,zooAnimals,zooOpen} from '../../world/park/park-zones.ts'

const limb=new T.CylinderGeometry(1,1,1,10),noseRoom={giraffe:1.15,elephant:1.95,zebra:1.05}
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
 // Grass to graze on, thinning out into the sand.
 for(const [gx,gz,w,d,c] of [[-1.4,-1.7,2.7,1.5,0xb9bf6a],[-1.6,-1.8,2.1,1.1,0x9dba58],[-2.6,2.1,1.9,1.2,0xb9bf6a],[-2.7,2.1,1.4,.8,0x9dba58]] as const)oval(g,c,gx,c===0x9dba58?.036:.033,gz,w,.02,d)
 oval(g,0x5aa9c4,2.4,.035,-2.2,1.25,.02,.8)
 oval(g,0x8fc7d6,2.3,.04,-2.25,.9,.02,.55)
 for(const [rx,rz,s] of [[-4.4,-3,.6],[-3.7,-3.4,.42],[4.3,2.7,.5],[-4.6,3.3,.38],[1,3.4,.34]])oval(g,0x9c8a78,rx!,s!*.45,rz!,s!,s!*.75,s!*.85)
 // Acacia: a forked trunk and a flat, wide canopy just over the giraffe's horns.
 shape(g,limb,0x6e4a30,-3.2,1.72,-.8,.13,3.44,.13)
 for(const s of [-1,1])shape(g,limb,0x6e4a30,-3.2+s*.35,3.38,-.8,.06,.9,.06).rotation.z=-s*.6
 oval(g,0x6f9e48,-3.2,3.93,-.8,1.5,.28,1.2)
 oval(g,0x80b055,-3.0,4.1,-.7,1.1,.2,.9)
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
/** The animals are the ones that live on 꾸버랜드, a size smaller. They arrive after the game itself, and are sculpted when somebody first comes near. */
export function parkZoo(scene:T.Scene){
 const home=paddock(scene)
 let animals:ReturnType<typeof import('../zoo/herd.ts')['herd']>|undefined,asked=false,last=0
 return (t:number,eye:T.Vector3,me:{x:number,z:number}|null)=>{
  const dt=Math.min(.1,Math.max(0,t-last));last=t
  if(!home.visible)return
  if(!asked&&Math.hypot(eye.x-zooSite.x,eye.z-zooSite.z)<60){
   asked=true
   void import('../zoo/herd.ts').then(({herd})=>{
    animals=herd(zooAnimals.map(a=>({...a,yard:{ground:()=>.04,roam:3.4,open:(x0,z0,x1,z1,wide)=>zooOpen(x0,z0,x1,z1,wide,noseRoom[a.kind]*(a.size/.7),a.kind==='giraffe'?.8:0)}})),{near:45,most:4,cast:true})
    scene.add(animals.root)
   }).catch(()=>{asked=false})
  }
  animals?.step(dt,t,eye,me)
 }
}
