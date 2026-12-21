import * as T from 'three'
import {carve} from './carvings.ts'
import {finishMesh} from './finishes.ts'
import {tailored} from './tailoring.ts'
import {batch,group,shape} from './toys.ts'

const cream=0xfff3ce,gold=0xffc343
const rose={cloth:0xff91b9,band:0xb63c77,hair:0x442537,bag:0xdb689b}
const sunset={cloth:0xff883b,band:0xba3e38,hair:0x823c2c,bag:0xf59b2b}

// Cut the cap on a tilted last. One crown folds over into a little point,
// while the other gathers into ten pleats under the tangerine stem.
function crown(orange:boolean){
 const rows=orange?[
  [.413,.78,0],[.463,.871,.021],[.568,.916,.078],[.674,.878,.108],
  [.782,.716,.121],[.846,.48,.125],[.888,.225,.118],[.878,.063,.116]
 ]:[
  [.423,.764,0],[.491,.834,0],[.652,.751,-.023],[.777,.564,-.084],
  [.87,.436,-.15],[.961,.325,-.224],[1.069,.23,-.31],[1.131,.119,-.43],[1.12,.024,-.561]
 ]
 const n=40,p:number[]=[],ix:number[]=[],uv:number[]=[]
 for(let i=0;i<rows.length;i++){
  const [y,r,dx]=rows[i]! as [number,number,number]
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n
   const flare=orange?.02*Math.cos(10*a):.013*Math.cos(6*a+i*.33)
   const w=r*(1+flare)
   p.push(dx+w*Math.sin(a),y+(orange?-.09:.035)*Math.sin(a)*r,
    -.046+w*.89*Math.cos(a))
   uv.push(.5+Math.sin(a)*w,y)
   const k=i*n+j,l=i*n+(j+1)%n
   if(i)ix.push(k-n,l-n,k,l-n,l,k)
  }
 }
 const end=(rows.length-1)*n
 for(let i=1;i<n-1;i++)ix.push(0,i+1,i,end,end+i,end+i+1)
 const g=new T.BufferGeometry()
 g.name=orange?'tangerine-beret':'star-cap'
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 return g
}
const roseCap=crown(false),beret=crown(true)
const star=new T.Shape()
for(let i=0;i<10;i++){
 const r=i%2?.48:1,a=Math.PI*i/5
 const x=r*Math.sin(a),y=r*Math.cos(a)
 if(i)star.lineTo(x,y)
 else star.moveTo(x,y)
}
star.closePath()
const badge=new T.ExtrudeGeometry(star,{depth:.23,bevelThickness:.09,bevelSize:.052,bevelSegments:2})

export function guestStyle(root:T.Group,role:2|3):void{
 const head=root.getObjectByName('portrait-head'),body=root.getObjectByName('portrait-body')
 if(!head||!body||head.getObjectByName('guest-headwear'))return
 const orange=role===3
 const dye=orange?sunset:rose
 head.userData.guestColor=dye.cloth

 // Only replace this visitor's references. The original owner's cached
 // fabrics and the private, animated sleeves keep their own materials.
 const palette=new Map<number,number>([
  [0x259cad,dye.band],[0x68ae55,dye.band],[0xb97537,dye.bag],[0xd95642,dye.bag],
  [0x75392c,dye.band],[0x241f29,dye.hair],[0x3b302c,dye.hair],[0xd15540,gold]
 ])
 const replacements=new Map<T.MeshStandardMaterial,T.MeshStandardMaterial>()
 body.traverse(o=>{
  if(!(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial))return
  const base=o.material
  const knit=base.name.startsWith('knit:')
  const tint=knit?dye.cloth:palette.get(base.color.getHex())
  if(tint===undefined)return
  if(knit&&base.userData.animatedSleeve){
   base.color.setHex(tint)
   return
  }
  if(!replacements.has(base)){
   const cloth=base.clone()
   cloth.color.setHex(tint)
   replacements.set(base,cloth)
  }
  o.material=replacements.get(base)!
 })
 const hat=group(head)
 hat.name='guest-headwear'
 const cap=shape(hat,orange?beret:roseCap,dye.cloth,0,0,0)
 finishMesh(cap,'knit')
 tailored(hat,'brim',dye.band,0,.438,-.046,1.659,.156,1.512)
 tailored(hat,'brim',cream,0,.399,-.046,1.669,.032,1.52)
 if(orange){
  carve('pin',hat,0x704633,.11,.936,-.04,.046,.122,.041).rotation.z=-.17
  for(const side of [-1,1]){
   carve('leaf',hat,side<0?0x428453:0x88c354,.109+side*.14,.966,-.044,.1,.171,.047).rotation.z=-side*1.05
  }
  const daisy=group(hat,-.464,.512,.627)
  daisy.rotation.y=-.57
  for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7
   carve('pin',daisy,cream,.107*Math.sin(a),.107*Math.cos(a),.015,.053,.099,.042).rotation.z=-a
  }
  carve('pin',daisy,gold,0,0,.066,.078,.078,.061)
 }else{
  shape(hat,badge,gold,-.55,1.056,.014,.143,.143,.143).rotation.z=.27
  for(const side of [-1,1]){
   const star=shape(hat,badge,cream,side*.338,.579,.633,.077,.077,.077)
   star.rotation.set(-.26,side*.46,-side*.13)
  }
  shape(hat,badge,gold,0,.51,.712,.153,.153,.16).rotation.x=-.24
 }
 batch(hat)
}
