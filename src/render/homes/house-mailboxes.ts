import {worldNames as mailNames} from '../online/island-storage.ts'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {bakePaint} from '../parts/bake-paint.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {allMailPosts,mailPosts} from '../../world/mail/mailbox.ts'
import {carve} from '../parts/carvings.ts'
import {group,shape} from '../pets/toys.ts'
import {letters,rings} from '../mail/mailbox-letters.ts'

const oak=0x81442e,cedar=0xc67942,ink=0x4e2d29,ivory=0xfff1c8,brass=0xf5b443,berry=0xe53142
const round=new RoundedBoxGeometry(1,1,1,1,.09)
const flat=new T.BoxGeometry()
const pin=new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2)
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.68})

function plank(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 return shape(p,Math.min(w,h,d)<.042?flat:round,c,x,y,z,w,h,d)
}

// Pack each rigid part independently so the hinges can move without
// redrawing every nail, letter stroke and panel as a separate object.
function rigid(p:T.Group,name:string){
 p.updateMatrixWorld()
 const obj=new T.Mesh(bakePaint(p),paint)
 obj.name=name
 obj.castShadow=obj.receiveShadow=true
 return obj
}

// A rolled roof over a genuinely hollow compartment, open at the front.
function arch(w:number,bottom:number){
 const path=new T.Shape()
 path.moveTo(-w,bottom);path.lineTo(w,bottom);path.lineTo(w,.64)
 path.bezierCurveTo(w,.64+.83*w,.54*w,.64+w,0,.64+w)
 path.bezierCurveTo(-.54*w,.64+w,-w,.64+.83*w,-w,.64)
 path.closePath()
 return path
}
function cut(path:T.Shape,depth:number,r=.012){
 return new T.ExtrudeGeometry(path,{depth,curveSegments:7,bevelSegments:2,bevelSize:r,bevelThickness:r})
}
const housing=arch(.755,0)
housing.holes.push(arch(.668,.083))
const shell=cut(housing,1.06),back=cut(arch(.719,.04),.041)
const panel=cut(arch(.706,.036),.059)
const lip=cut(housing,.067)
const triangle=new T.Shape()
triangle.moveTo(-.5,.26);triangle.lineTo(0,-.059);triangle.lineTo(.5,.26);triangle.closePath()
const fold=cut(triangle,.023,.005)

function frame(color:number,edge:number,side:number){
 const p=new T.Group()
 plank(p,oak,0,.075,0,.83,.15,.753)
 plank(p,cedar,0,.18,0,.679,.111,.58)
 plank(p,cedar,0,.637,0,.344,.898,.34)
 for(const s of [-1,1]){
  plank(p,oak,.128*s,.642,.167,.033,.712,.016)
  plank(p,oak,.299*s,.842,0,.126,.572,.22).rotation.z=-s*.827
  shape(p,pin,brass,.526*s,1.101,.508,.043,.043,.044)
 }
 plank(p,edge,0,.275,0,.453,.1,.437)
 plank(p,brass,0,.343,0,.415,.052,.399)
 plank(p,oak,0,1.064,0,1.364,.159,1.017)
 plank(p,cedar,0,1.146,0,1.623,.094,1.253)
 shape(p,shell,color,0,1.192,-.537)
 shape(p,back,edge,0,1.192,-.55)
 shape(p,lip,edge,0,1.192,.49)
 shape(p,lip,edge,0,1.192,-.561)
 shape(p,pin,brass,0,1.212,.621,.051,.051,1.38).rotation.y=Math.PI/2
 shape(p,pin,edge,side*.785,1.813,.11,.142,.142,.087).rotation.y=Math.PI/2
 shape(p,pin,brass,side*.869,1.813,.11,.086,.086,.108).rotation.y=Math.PI/2
 return rigid(p,'post')
}

const finishes=[
 {color:0xe35b44,edge:0x94392d,side:1,seal:'spark',wax:0xe68b22},
 {color:0x269a90,edge:0x165d60,side:-1,seal:'roseHeart',wax:berry},
 {color:0xf34d90,edge:0x983255,side:1,seal:'roseHeart',wax:0xe03d83},
 {color:0x9364c2,edge:0x5d398e,side:-1,seal:'paw',wax:0x7442b1},
 {color:0xe0a13a,edge:0x8a5c2c,side:1,seal:'leaf',wax:0x5f8a4a}
] as const
function doorPanel({color,seal,wax}:typeof finishes[number]){
 const p=new T.Group()
 shape(p,panel,color,0,-.025,-.043)
 for(const s of [-1,1]){
  const x=s*.477
  shape(p,pin,ink,x,0,0,.061,.061,.217).rotation.y=Math.PI/2
  plank(p,brass,x,.089,.033,.146,.15,.037)
  shape(p,pin,oak,x,.127,.059,.028,.028,.016)
 }
 // Brass keeper and the folded envelope relief above the owner's name.
 plank(p,brass,0,1.267,.048,.189,.226,.063)
 plank(p,oak,0,1.199,.088,.254,.087,.078)
 plank(p,brass,0,1.203,.114,.272,.065,.056)
 plank(p,ivory,0,.895,.047,.561,.315,.055)
 shape(p,fold,0xe7ab5a,0,.884,.077,.56,.61,.43)
 shape(p,fold,0xfff7de,0,.917,.091,.56,.54,.41)
 carve(seal,p,wax,0,.864,.117,.093,.077,.024)
 return rigid(p,'door')
}

const ring=new T.TorusGeometry(1,.31,5,16)
function plaque(name:string){
 const p=new T.Group()
 plank(p,oak,0,0,0,1.303,.509,.07)
 plank(p,brass,0,0,.034,1.269,.478,.047)
 plank(p,ivory,0,0,.059,1.189,.403,.026)
 for(const s of [-1,1])shape(p,pin,oak,.539*s,0,.079,.03,.03,.023)
 Array.from(name).forEach((letter,i)=>{
  const g=group(p,(i-(name.length-1)/2)*.335-.129,-.15,.087)
  g.scale.set(.0258,.025,.026)
  for(const line of letters[letter]??[]){
   for(let n=2;n<line.length;n+=2){
    const x=line[n-2]!,y=line[n-1]!,dx=line[n]!-x,dy=line[n+1]!-y
    shape(g,flat,ink,x+dx/2,y+dy/2,0,Math.hypot(dx,dy)+1.05,1.29,.98).rotation.z=Math.atan2(dy,dx)
   }
  }
  for(const [x,y,w,h] of rings[letter]??[])shape(g,ring,ink,x,y,0,w,h,1.4)
 })
 const plate=rigid(p,name)
 plate.position.set(0,.428,.059)
 plate.rotation.x=-.16
 return plate
}

function envelope(){
 const p=new T.Group()
 plank(p,ivory,0,0,0,1.007,.566,.037)
 for(const s of [-1,1])plank(p,0xd79c65,.272*s,-.123,.021,.534,.014,.012).rotation.z=-s*.594
 shape(p,fold,0xdfb176,0,.004,.024)
 shape(p,fold,0xfff9e1,0,.019,.043,1,.98,.52)
 shape(p,pin,berry,0,-.039,.071,.105,.105,.035)
 carve('roseHeart',p,ivory,0,-.036,.103,.063,.057,.014)
 return rigid(p,'letter')
}

function semaphore(){
 const p=new T.Group()
 const pennant=new T.Shape()
 pennant.moveTo(0,.727);pennant.lineTo(.419,.713);pennant.lineTo(.331,.867)
 pennant.lineTo(.436,1.031);pennant.lineTo(0,1.046);pennant.closePath()
 plank(p,brass,0,.522,0,.066,1.107,.069)
 shape(p,cut(pennant,.047),berry,0,0,-.022)
 carve('roseHeart',p,ivory,.164,.876,.031,.081,.077,.013)
 return rigid(p,'flag')
}

export function houseMailboxes(home:T.Scene,full=false){
 const root=group(home)
 root.scale.set(1/span,1/rise,1/span)
 const message=envelope(),signal=semaphore()
 const boxes=(full?allMailPosts:mailPosts).map(({owner,x,y,z})=>{
  const {side,edge,color}=finishes[owner]
  const pivot=group(root,x,y,z)
  pivot.visible=owner<mailNames.length
  pivot.name='mailbox-'+owner
  pivot.rotation.y=side*.16
  const door=doorPanel(finishes[owner]),letter=message.clone(),flag=signal.clone()
  door.add(plaque(mailNames[owner]??''))
  door.position.set(0,1.212,.621)
  letter.position.set(0,1.59,0)
  flag.scale.x=side
  flag.position.set(side*.838,1.813,.11)
  pivot.add(frame(color,edge,side),door,letter,flag)
  return {door,letter,flag,start:-Infinity}
 })
 function tick(t:number){
  for(const {door,letter,flag,start} of boxes){
   const age=t-start
   const ease=(a:number,b:number)=>T.MathUtils.smoothstep(age,a,b)
   const enter=ease(.57,1.47),unfold=ease(.08,.74)
   door.rotation.x=1.515*ease(0,.51)*(1-ease(1.51,1.98))
   letter.visible=age>=0&&age<1.86
   if(letter.visible){
    letter.scale.setScalar(.01+.99*ease(0,.24))
    letter.position.set(-.19*(1-unfold),2.16+.58*Math.sin(Math.PI*unfold)-.57*enter,1.87-1.86*enter)
    letter.rotation.set(-.42-1.15*unfold,0,.16*(1-unfold))
   }
   flag.rotation.x=-1.06+1.08*ease(1.47,2.09)*(1-ease(4.1,4.73))
  }
 }
 tick(0)
 return {tick,deliver(owner:number,t:number){
  const box=boxes[owner]
  if(box){box.start=t;tick(t)}
 }}
}
