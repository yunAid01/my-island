import * as T from 'three'
import {finishMesh} from '../parts/finishes.ts'
import {batch,group,shape} from './toys.ts'

const mint=0x66daac,ink=0x14212b,cream=0xfff4a1,teal=0x1698a5
type Ring=[number,number,number,number?,number?]
// Horizontal cross sections: height, half-width, depth, forward and side offsets.
function loft(name:string,rings:Ring[],n=20){
 const p:number[]=[],faces:number[]=[]
 rings.forEach(([y,w,d,z=0,x=0],i)=>{
  for(let j=0;j<n;j++){
   const a=j*Math.PI*2/n
   p.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
   const k=i*n+j,l=i*n+(j+1)%n
   if(i)faces.push(k-n,l-n,k,k,l-n,l)
  }
 })
 const end=(rings.length-1)*n
 for(let i=1;i<n-1;i++)faces.push(0,i+1,i,end,end+i,end+i+1)
 const g=new T.BufferGeometry()
 g.name=name
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(faces)
 g.computeVertexNormals()
 return g
}
function stroke(points:number[][],radius:number){
 const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
 return new T.TubeGeometry(curve,points.length*3,radius,7)
}
function plaque(path:number[][],depth:number,bevel:number){
 const drawing=new T.Shape(path.map(([x,y])=>new T.Vector2(x,y)))
 drawing.closePath()
 return new T.ExtrudeGeometry(drawing,{depth,bevelEnabled:true,bevelThickness:bevel,
  bevelSize:bevel,bevelSegments:3}).translate(0,0,-depth/2)
}

// The lower rings flare out towards both cheeks and the smiling muzzle.
const head=loft('cheeks',[
 [-.343,.072,.068,.079],[-.331,.188,.172,.083],[-.304,.278,.244,.085],
 [-.261,.361,.306,.079],[-.206,.403,.342,.067],[-.132,.417,.362,.06],
 [-.083,.409,.364,.053],[-.024,.384,.352,.033],[.059,.371,.33,.011],
 [.126,.349,.309,.004],[.198,.309,.274],[.259,.246,.216],
 [.302,.165,.165],[.325,.096,.099],[.333,.04,.041]
],36)
const ear=loft('mint-ear',[
 [0,.058,.044],[.057,.091,.053,0,.026],[.121,.073,.044,-.012,.065],
 [.174,.036,.025,-.022,.099],[.184,.007,.008,-.026,.115]
],14)
const horn=plaque([[-.039,0],[-.031,.243],[-.021,.255],[.021,.255],[.032,.246],
 [.032,.164],[.084,.164],[.095,.155],[.095,.11],[.084,.1],[.032,.1],[.028,0]],.045,.013)
const eye=new T.SphereGeometry(1,16,12)
eye.name='eye'
const glint=new T.SphereGeometry(1,10,7)
const whisker=stroke([[0,0,0],[.052,.024,-.025],[.105,.016,-.048],[.175,-.029,-.062],
 [.22,-.039,-.075],[.265,-.018,-.089],[.285,.024,-.09]],.011)
const smile=stroke([[-.225,-.132,.366],[-.191,-.158,.387],[-.13,-.168,.404],
 [0,-.144,.43],[.135,-.168,.404],[.183,-.167,.391],[.233,-.137,.365]],.01)
const fang=plaque([[-.025,0],[0,-.032],[.025,0]],.011,.003)
const ribs:Ring[]=[
 [-.285,.081,.131],[-.263,.178,.213],[-.222,.263,.277],[-.145,.305,.306],
 [-.048,.322,.316],[.077,.31,.296],[.158,.286,.255],[.234,.245,.217],[.319,.168,.183,.042]
]
const body=loft('haunch',ribs,40)

// Paint the breast panel along the same changing cross sections as the
// chest. Projecting the three curved bands keeps the edges smooth on a turn.
function front(x:number,y:number){
 let i=1
 while(i<ribs.length-1&&ribs[i]![0]<y)i++
 const a=ribs[i-1]!,b=ribs[i]!,u=(y-a[0])/(b[0]-a[0])
 const w=a[1]+(b[1]-a[1])*u,d=a[2]+(b[2]-a[2])*u
 return d*Math.sqrt(Math.max(0,1-(x/w)**2))
}
function breast(){
 const p:number[]=[],index:number[]=[],n=16
 const outline=[[-.28,.039],[-.271,.086],[-.263,.114],[-.246,.143],[-.222,.155],
  [-.184,.163],[-.145,.167],[-.091,.168],[-.048,.163],[0,.157],[.048,.147],[.077,.133],
  [.098,.117],[.12,.089],[.136,.06],[.143,.026],[.144,.012]] as const
 outline.forEach(([y,w],i)=>{
  for(let j=0;j<=n;j++){
   const x=w*(2*j/n-1)
   p.push(x,y,front(x,y)+.004)
   const k=i*(n+1)+j
   if(i&&j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}
const bib=breast()
const stripes=[-.168,-.066,.038].map(base=>stroke([-.113,-.064,0,.064,.113].map(x=>{
 const y=base+1.1*x*x
 return [x,y,front(x,y)+.006]
}),.009))
const foot=loft('little-foot',[
 [-.103,.061,.061,.015],[-.099,.077,.089,.01],[-.075,.086,.1,.012],
 [-.026,.093,.102,.009],[.046,.112,.118],[.112,.129,.124,-.005],[.188,.11,.109,-.008]
],16)
const arm=loft('flipper',[
 [-.278,.019,.022,.063,.111],[-.259,.057,.055,.052,.103],
 [-.211,.07,.073,.038,.088],[-.129,.071,.084,.01,.066],
 [-.027,.063,.077,0,.025],[.035,.038,.043]
],16)
const tailForm=loft('tapered-tail',[
 [0,.237,.227,.074],[.093,.234,.211,.041],[.198,.208,.176,.001],
 [.302,.182,.144,-.024],[.408,.155,.118,-.036],[.548,.122,.092,-.036],
 [.68,.092,.072,-.022],[.786,.065,.046,.004],[.854,.037,.028,.028],[.884,.009,.009,.047]
]).rotateX(-Math.PI/2)
// A row of rounded, laterally flattened fins runs from nape to tail tip.
const spine=loft('wing',[
 [-.53,.19,.74],[0,.31,.91],[.456,.23,.774,-.069],[.782,.163,.529,-.116],[.908,.062,.217,-.153]
],12)

function skin(parent:T.Group,model:T.BufferGeometry,x=0,y=0,z=0){
 const m=shape(parent,model,mint,x,y,z)
 finishMesh(m,'glaze')
 return m
}

export function dragonForms(bodyJoint:T.Group,face:T.Group,flight:T.Group){
 const chest=group(bodyJoint),horns=group(face),ears=group(face),eyes=group(face,0,.024)
 const tail=group(bodyJoint,0,-.076,-.144),spines=group(tail)
 horns.name='dragon-horns';tail.name='dragon-tail';spines.name='dragon-spines'
 skin(face,head)
 skin(tail,tailForm)
 skin(chest,body)
 shape(chest,bib,cream,0,0,0)
 for(const stripe of stripes)shape(chest,stripe,mint,0,0,0).name='belly-stripe'
 shape(face,smile,ink,0,0,0)
 const tooth=shape(face,fang,0xfffbea,.149,-.171,.403)
 tooth.name='fang';tooth.rotation.y=.37
 const feet:T.Mesh[]=[],arms:T.Group[]=[],paws:T.Group[]=[],feelers:T.Group[]=[]
 const nose=group(face),shine=group(eyes)
 for(const s of [-1,1]){
  const h=shape(horns,horn,cream,s*.101,.274,-.013,s,1,1)
  h.rotation.set(-.2,0,-s*.201)
  const e=skin(ears,ear,s*.215,.17,-.021)
  e.name='mint-ear';e.scale.x=s
  const footMesh=skin(flight,foot,s*.193,.103,.026)
  footMesh.name=s<0?'left':'right'
  feet.push(footMesh)
  const shoulder=group(bodyJoint,s*.254,.012,.034)
  shoulder.name=s<0?'wing-left':'wing-right'
  const paw=group(shoulder)
  paw.name=s<0?'front-left':'front-right'
  skin(paw,arm).scale.x=s
  arms.push(shoulder)
  paws.push(paw)
  const side=group(face,s*.273,-.087,.291)
  shape(side,whisker,ink,0,0,0,s)
  side.name=s<0?'whisker-left':'whisker-right'
  feelers.push(side)
  const iris=shape(eyes,eye,0x070d14,s*.138,0,.345,.036,.053,.021)
  iris.rotation.set(-.37,s*.34,0)
  shape(shine,glint,0xffffff,s*.138+.014,.001,.364-s*.005,.014,.015,.01)
  shape(nose,glint,ink,s*.032,-.082,.42,.013,.014,.01)
 }
 batch(shine);batch(nose);batch(horns)
 const crest=group(bodyJoint)
 for(const [y,z,size,tilt] of [[.612,-.177,.098,1.44],[.47,-.246,.107,1.17],[.307,-.238,.116,1.54],[.149,-.261,.105,1.19]] as const){
  const fin=shape(crest,spine,teal,0,y,z,size,size,size)
  fin.rotation.x=-tilt
  finishMesh(fin,'feather')
 }
 for(const [y,z,size] of [[.26,-.066,.109],[.159,-.217,.108],[.095,-.37,.092],[.059,-.516,.079],[.055,-.646,.059]] as const){
  const fin=shape(spines,spine,teal,0,y,z,size,size,size)
  fin.rotation.x=-size*3.7
  finishMesh(fin,'feather')
 }
 batch(crest);batch(spines)
 return {horns,eyes,ears,tail,chest,arms,paws,feet,feelers}
}
