import * as T from 'three'
import {contactShade} from './daylight.ts'
import {group} from './toys.ts'

const {sin,cos,PI}=Math,tau=2*PI
const honey=0xe6a13b,curl=0xffc965,toast=0xb76728,milk=0xffe9af,ink=0x352231
const plum=0x692454,berry=0xaa2853,thread=0xf3aa8a,gold=0xffc04b
const sides=[-1,1] as const
type Row=[number,number,number,number?,number?]
type Point=[number,number,number]
type Pt=(u:number,v:number)=>Point

// Assemble each joint once. The indoor and outdoor dogs share the sculpt and
// cloth, while their walk, head tilt, eyes and tail have independent transforms.
function sculpt(draw:(a:ReturnType<typeof builder>)=>void){
 const a=builder()
 draw(a)
 return a.finish()
}
function builder(){
 const vertices:number[]=[],colors:number[]=[],indices:number[]=[],dye=new T.Color()
 function vertex(p:Point,c:number){
  vertices.push(...p)
  dye.setHex(c);colors.push(dye.r,dye.g,dye.b)
  return vertices.length/3-1
 }
 function patch(nx:number,ny:number,point:Pt,shade:number|((u:number,v:number)=>number)){
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   const u=j/nx,v=i/ny
   const k=vertex(point(u,v),typeof shade==='number'?shade:shade(u,v))
   if(i&&j)indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
  }
 }
 function loft(c:number,rows:Row[],wave=0,n=26){
  patch(n,rows.length-1,(u,v)=>{
   const [y,w,d,z=0,x=0]=rows[Math.round(v*(rows.length-1))]!
   const a=u*tau,f=1+wave*(sin(7*a+11*y)+.58*cos(11*a-16*y))
   return [x+w*f*sin(a),y,z+d*f*cos(a)]
  },c)
 }
 function bead(c:number,x:number,y:number,z:number,w:number,h=w,d=w){
  patch(12,8,(u,v)=>[x+w*sin(tau*u)*sin(PI*v),y-h*cos(PI*v),z+d*cos(tau*u)*sin(PI*v)],c)
 }
 function pipe(c:number,r:number,path:Point[],closed=false){
  const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),closed)
  const tube=new T.TubeGeometry(line,Math.max(8,path.length*2),r,6,closed)
  const points=tube.attributes.position!,offset=vertices.length/3
  for(let i=0;i<points.count;i++)vertex([points.getX(i),points.getY(i),points.getZ(i)],c)
  for(const i of tube.index!.array)indices.push(i+offset)
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
 }
 return {patch,loft,bead,pipe,finish}
}

function vest(){
 return sculpt(({patch,pipe,bead})=>{
  // The two diagonal rows of stitches pinch the batting at their crossings.
  const puff=(u:number,v:number)=>Math.abs(sin(PI*(8*u+3*v))*sin(PI*(8*u-3*v)))
  const at=(u:number,v:number,pad=0):Point=>{
   const a=u*tau,r=.354+.056*sin(PI*(v+.086))-.045*v**5+.019*puff(u,v)+pad
   const collar=.135*Math.exp(-a*a*2.63)*v**6
   return [r*sin(a),.199+.675*v-collar,r*.863*cos(a)]
  }
  patch(112,42,(u,v)=>at(u-.5,v),(u,v)=>{
   const f=puff(u,v)
   return f<.029?0x471a47:f<.174?0x58194c:plum
  })
  for(const v of [.016,.996]){
   pipe(berry,.031,Array.from({length:48},(_,j)=>at(j/48-.5,v,.006)),true)
   pipe(thread,.007,Array.from({length:48},(_,j)=>at(j/48-.5,v>.5?.951:.066,.015)),true)
  }
  // The print follows the curved panels on all four sides, even on the back.
  function leaf(u:number,v:number,r:number,a:number,c:number){
   patch(4,4,(s,t)=>{
    const x=sin(t*PI)*r*(s-.5)*.85,y=t*r
    return at(u+(x*cos(a)-y*sin(a))/2.45,v+(x*sin(a)+y*cos(a))/.683,.009+.013*sin(PI*s)*sin(PI*t))
   },c)
  }
  for(let i=0;i<10;i++)for(let row=0;row<2;row++){
   const u=(i+.5+(row?.081:-.043))/10-.5,v=.273+.393*row+.036*sin(i*3.7+row)
   const radius=.076+.014*cos(i*1.43+row)
   leaf(u,v,.113,2.213+i*1.94,0x70b968)
   leaf(u,v,.111,3.294+i*1.94,0xa6db77)
   for(let j=0;j<5;j++)leaf(u,v,radius,tau*j/5+i*.568,
    [0xff7477,0xffbfd3,0xf55d9e,0xffb653][(i+row+j%2)%4]!)
   const [x,y,z]=at(u,v,.023)
   bead(milk,x,y,z,.021)
  }
  for(const side of sides)pipe(berry,.019,Array.from({length:13},(_,i)=>at(side*.011,.041+i*.075,.012)))
  for(const v of [.158,.398,.636]){
   const [x,y,z]=at(0,v,.035)
   bead(gold,x,y,z,.037,.036,.018)
   for(const side of sides)bead(ink,x+.011*side,y,z+.017,.005)
  }
 })
}
const colors=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})
function tailor(){
 const head=sculpt(({loft,bead,pipe})=>{
  loft(honey,[[-.344,0,0,.059],[-.311,.253,.242,.053],[-.236,.384,.337,.03],
   [-.136,.445,.366,.043],[-.045,.451,.39,.019],[.072,.447,.376],[.183,.416,.344],
   [.247,.372,.29],[.331,.276,.203],[.385,.15,.13],[.402,0,0]],.022,56)
  for(const s of sides){
   // Floppy ears widen at the tips and fold forward at the cheeks.
   loft(toast,[[-.253,0,0,.025,s*.483],[-.219,.111,.11,.034,.502*s],
    [-.136,.149,.146,.022,.494*s],[.016,.131,.147,.014,.46*s],
    [.168,.131,.113,-.021,.415*s],[.263,.085,.076,-.034,.336*s],[.27,0,0,0,.31*s]],.064,32)
   loft(curl,[[-.196,0,0,.189,s*.323],[-.114,.115,.103,.196,s*.322],
    [-.062,.111,.111,.199,s*.31],[-.021,0,0,.165,s*.31]],.067)
   bead(0xff885c,s*.268,-.114,.325,.068,.035,.018)
   bead(milk,.074*s,-.142,.374,.124,.092,.083)
   pipe(ink,.011,[[0,-.126,.452],[.024*s,-.16,.462],[.069*s,-.17,.464],[s*.104,-.146,.457]])
  }
  for(let i=-1;i<=1;i++){
   const x=i*.154
   loft(curl,[[.232,0,0,.232,x],[.267,.103,.08,.222,x],[.318,.119,.116,.181,x],
    [.394,.095,.08,.147,x+.029],[.43,0,0,.122,x+.077]],.042)
  }
  bead(0xf97975,0,-.198,.42,.059,.061,.026)
  loft(ink,[[-.144,0,0,.456],[-.125,.049,.037,.45],[-.083,.082,.05,.457],[-.05,.065,.036,.455],[-.042,0,0,.45]])
  bead(0xfff6cf,-.021,-.069,.506,.018,.008,.006)
 })
 const eyes=sculpt(({bead})=>{
  for(const s of sides){
   bead(ink,.188*s,0,.354,.057,.066,.044)
   bead(0xfffcf0,.188*s-.017,.024,.395,.015)
  }
 })
 const neck=sculpt(({loft})=>loft(curl,[[.562,0,0],[.694,.248,.252],[.833,.297,.267],[.927,.237,.216],[.946,0,0]],.04))
 const arm=sculpt(({loft})=>loft(honey,[[-.284,0,0,.016],[-.246,.089,.099,.021],[-.157,.118,.112,.023],[-.031,.104,.118],[.069,.108,.087],[.113,0,0]],.043))
 const paw=sculpt(({loft,pipe})=>{
  loft(curl,[[0,.087,.094,.014],[.029,.132,.153,.03],[.104,.127,.14,.022],[.16,.103,.091],[.245,.088,.086],[.27,0,0]],.031)
  for(const s of sides)pipe(toast,.007,[[s*.042,.052,.184],[s*.042,.087,.166],[s*.042,.105,.157]])
 })
 const tail=sculpt(({loft})=>{
  loft(honey,[[0,.039,.04],[.114,.101,.117,-.119,.091],[.232,.159,.162,-.185,.171],[.361,.152,.133,-.186,.188],[.471,.098,.092,-.11,.163],[.518,0,0,-.062,.118]],.059)
  loft(curl,[[.36,0,0,-.095,.14],[.409,.122,.113,-.094,.148],[.486,.139,.091,-.067,.132],[.551,.097,.079,-.046,.038],[.57,0,0,-.045,-.096]],.057)
 })
 return {head,eyes,arm,paw,neck,tail,vest:vest()}
}
let kit:ReturnType<typeof tailor>|undefined

export function siruModel(parent:T.Object3D){
 const parts=kit??=tailor()
 const root=group(parent),body=group(root)
 root.name='siru-companion'
 root.userData.petName='시루'
 contactShade(root,1.36)()
 function piece(parent:T.Group,form:T.BufferGeometry,name:string,x=0,y=0,z=0){
  const m=new T.Mesh(form,colors)
  m.name=name
  m.position.set(x,y,z)
  m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
 }
 piece(body,parts.neck,'siru-ruff')
 piece(body,parts.vest,'floral-quilt')
 const face=group(body,0,1.117,.036)
 piece(face,parts.head,'siru-face')
 const eyes=piece(face,parts.eyes,'siru-eyes',0,.036,0)
 const tail=piece(body,parts.tail,'siru-plume',.197,.342,-.225)
 const legs=sides.map(side=>{
  const arm=piece(body,parts.arm,'siru-sleeve',side*.383,.636,.049)
  const foot=piece(root,parts.paw,'siru-'+(side<0?'left':'right'),side*.176,0,.038)
  return {arm,foot,side}
 })
 function tick(t:number,speed:number,excited=false){
  const beat=sin(t*9.3),stride=beat*speed,joy=excited?1:0
  const bow=joy*.079*sin(t*4.15)
  body.position.y=.008*sin(t*2.7)+.031*Math.abs(stride)+.012*joy
  body.rotation.set(.026*speed+bow*.45,.089*stride,.046*stride)
  face.rotation.set(-.214+.044*sin(3.25*t)+bow,.16*sin(t*1.84),.073*sin(t*2.06)+bow)
  eyes.scale.y=1-.91*Math.max(0,cos(t*1.72+1.14))**158
  tail.rotation.set(.071*sin(t*4),-.336+.729*sin(t*7.01+joy),-.47-.246*sin(t*7))
  for(const {arm,foot,side} of legs){
   const phase=side*stride
   arm.rotation.set(-.284+.62*phase-joy*.42,0,side*(.412+.052*sin(t*3.86)+joy*(.463+.283*beat)))
   foot.position.z=.038+.138*phase
   foot.position.y=.097*speed*Math.max(0,side*cos(t*9.3))
   foot.rotation.x=-.29*phase
  }
 }
 tick(0,0)
 return {root,tick}
}
