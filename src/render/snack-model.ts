import * as T from 'three'
import {fruitModel} from './snack-fruit.ts'
import {isFruit,type FruitKind,type SnackKind} from '../world/snack.ts'
import {box,group,shape,batch} from './toys.ts'

const ease=T.MathUtils.smoothstep
function lathe(...points:[number,number][]){
 return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),24)
}
const porcelain=lathe([0,-.108],[.082,-.108],[.084,-.092],[.119,-.07],[.142,-.029],[.15,.103],[.146,.108],[.135,.105],[.127,-.023],[.101,-.061],[0,-.072])
const handle=new T.TorusGeometry(.067,.018,8,24)
const gold=new T.TorusGeometry(.149,.006,6,32)
const liquid=lathe([.133,0],[0,.001])
const curl=new T.TubeGeometry(new T.CatmullRomCurve3([
 new T.Vector3(),new T.Vector3(.016,.04,0),new T.Vector3(-.012,.09,0),new T.Vector3(.005,.137,0)
]),12,.006,5,false)
const glazes=new Map<number,T.MeshStandardMaterial>()
function tea(root:T.Group){
 const cup=shape(root,porcelain,0x2da698,0,0,0)
 const loop=shape(root,handle,0x2da698,.177,.015,0)
 glazes.set(0x2da698,cup.material)
 shape(root,gold,0xffce61,0,.092,0).rotation.x=Math.PI/2
 const drink=shape(root,liquid,0xb45521,0,.074,0)
 const steam=[-.042,.042].map(x=>shape(root,curl,0xfff5cc,x,.13,0))
 return (t:number)=>{
  const color=root.userData.teaColor??0x2da698
  if(!glazes.has(color))glazes.set(color,new T.MeshStandardMaterial({color,roughness:.58}))
  cup.material=loop.material=glazes.get(color)!
  drink.position.y=.074-.055*ease(t,1.46,2.08)
  steam.forEach((wisp,i)=>{
   const u=(t*1.2+i*.5)%1
   wisp.position.y=.112+.128*u
   wisp.scale.setScalar(Math.sin(u*Math.PI)*(1-ease(t,.64,1.12)))
  })
 }
}

function baked(bitten:boolean){
 const outline=new T.Shape()
 outline.moveTo(-.077,.076)
 outline.lineTo(0,.171);outline.lineTo(.068,.076);outline.lineTo(.17,.049)
 outline.lineTo(.095,-.042);outline.lineTo(.105,-.144);outline.lineTo(0,-.095)
 outline.lineTo(-.105,-.144);outline.lineTo(-.095,-.042)
 if(bitten){
  outline.quadraticCurveTo(-.045,-.029,-.065,.011)
  outline.quadraticCurveTo(-.023,.043,-.077,.076)
 }else outline.lineTo(-.17,.049)
 outline.closePath()
 return new T.ExtrudeGeometry(outline,{depth:.044,bevelSize:.009,bevelThickness:.008,bevelSegments:3})
}
const whole=baked(false),bitten=baked(true)
function cookie(root:T.Group){
 const biscuit=shape(root,whole,0xe99539,0,0,-.022)
 const frosting=shape(root,whole,0xffdb87,0,0,.015,.88,.88,.36)
 for(const [x,y] of [[.039,-.051],[-.016,.072],[.084,.025],[-.046,-.055]] as const)
  box(root,0x793621,x,y,.038,.032,.03,.013).rotation.z=y*31
 const crumbs=[-1,0,1].map(i=>box(root,i?0xf6b452:0x934532,0,0,0,.026,.019,.021))
 return (t:number)=>{
  biscuit.geometry=frosting.geometry=t<1.53?whole:bitten
  crumbs.forEach((crumb,i)=>{
   const u=ease(t,1.53,1.87+.085*i)
   crumb.visible=u>0&&u<1
   crumb.position.set(-.1+(i-1)*u*.15,.036-.37*u*u,.082*u)
   crumb.rotation.z=u*9+i
   crumb.scale.setScalar(.025*(1-u))
  })
 }
}

const cap=lathe([0,-.019],[.084,-.017],[.095,0],[.085,.041],[.06,.063],[.027,.076],[0,.077])
const stem=lathe([0,-.086],[.042,-.085],[.032,-.04],[.046,.012],[0,.012])
const prawn=new T.TorusGeometry(.062,.038,10,20,4.57)
const stripe=new T.TorusGeometry(.062,.04,8,4,.21)
function popcorn(root:T.Group){
 const cup=group(root),grain=new T.IcosahedronGeometry(1,0)
 const seam=new T.BoxGeometry()
 for(const side of [-1,1]){
  for(const turn of [0,Math.PI/2]){
   const row=group(cup)
   row.rotation.y=turn
   for(let i=-2;i<=2;i++){
    const part=shape(row,seam,i%2?0xfff4ca:0xd84145,i*.054,-.014,.126*side,.054,.308,.014)
    part.rotation.x=side*.127
   }
   shape(row,seam,0xffdf8d,0,.144,.148*side,.315,.025,.026)
  }
 }
 shape(cup,seam,0xe9a543,0,.139,0,.273,.021,.27)
 const kernel=(g:T.Group,x:number,y:number,z:number,r:number)=>{
  shape(g,grain,0xffbf48,x,y,z,r,r,r)
  for(let j=0;j<3;j++){
   const a=j*2.09
   shape(g,grain,0xfff1b8,x+r*.57*Math.cos(a),y+.63*r,z+r*.67*Math.sin(a),r*.779,r*.625,r*.869)
  }
 }
 for(let i=0;i<22;i++){
  const radius=.123*Math.sqrt(i/22)
  kernel(cup,radius*Math.sin(i*2.4),.207-radius*.34,radius*Math.cos(i*2.4),.03+.009*Math.sin(i))
 }
 batch(cup)
 const piece=group(root)
 piece.name='popcorn-kernel'
 kernel(piece,0,0,0,.053)
 return (t:number)=>{
  piece.visible=t<1.61
  piece.scale.setScalar(1-ease(t,1.48,1.61))
 }
}
function skewer(root:T.Group,kind:Exclude<SnackKind,'popcorn'|'tea'|'cookie'|FruitKind>){
 box(root,0xb46b2d,.19,0,0,.495,.024,.024)
 box(root,0xf4bc6f,.369,0,0,.144,.054,.043)
 const first=group(root)
 for(const piece of [first,group(root,.209,0,0)]){
  if(kind==='shrimp'){
   shape(piece,prawn,0xf57139,0,0,0).rotation.z=-.74
   for(const a of [.15,1.26,2.37])shape(piece,stripe,0xffd08b,0,0,0).rotation.z=a
   for(const i of [-1,1])box(piece,0xc83d22,.024+i*.014,-.064,0,.045,.07,.036).rotation.z=i*.66
  }else if(kind==='mushroom'){
   shape(piece,cap,0xa85326,0,.019,0)
   shape(piece,stem,0xffe8bd,0,0,0)
   for(const x of [-.032,.032])box(piece,0xf9bd69,x,.05,.077,.012,.047,.01).rotation.z=-.48
  }else{
   box(piece,0xd56230,0,0,0,.159,.157,.142).rotation.x=.18
   for(const x of [-.043,0,.043])box(piece,0x863425,x,.002,.074,.015,.109,.014).rotation.z=.235
   box(piece,0xfca96a,0,.049,.073,.154,.024,.011).rotation.z=-.06
  }
 }
 box(root,0x72ac3a,.106,0,0,.044,.125,.117).rotation.x=.55
 return (t:number)=>{first.scale.setScalar(1-ease(t,1.46,1.61));first.visible=t<1.61}
}
export function snackModel(kind:SnackKind){
 const root=new T.Group()
 const update=kind==='popcorn'?popcorn(root):kind==='tea'?tea(root):kind==='cookie'?cookie(root):isFruit(kind)?fruitModel(root,kind):skewer(root,kind)
 return {root,update}
}
