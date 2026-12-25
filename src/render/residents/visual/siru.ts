import * as T from 'three'
import {contactShade} from '../../daylight.ts'
import {group} from '../../toys.ts'

const {sin,cos,PI}=Math,tau=2*PI
const honey=0xde8438,curl=0xffdfad,toast=0x9c4e24,milk=0xfff0d3,ink=0x352231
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
 const head=sculpt(({loft,bead,pipe,patch})=>{
  // A red Shiba's short wedge, high-set ears and unbroken cream urajiro.
  loft(honey,[[-.344,0,0,.06],[-.31,.22,.22,.08],[-.235,.394,.318,.046],
   [-.132,.469,.365,.049],[-.055,.465,.382,.025],[.085,.437,.376],
   [.21,.393,.332],[.31,.313,.25],[.37,.21,.177],[.404,0,0]],.008,48)
  for(const s of sides){
   loft(toast,[[.156,0,0,-.04,.29*s],[.226,.182,.11,-.023,.292*s],
    [.329,.162,.119,-.02,.317*s],[.455,.104,.092,.012,.343*s],
    [.555,.051,.051,.038,.366*s],[.593,.022,.025,.048,.373*s],[.602,0,0,.051,.373*s]],.008)
   patch(12,12,(u,v)=>{
    const a=2*u-1,f=(1-v)**.82
    return [s*(.304+.068*v+.117*a*f),.295+.249*v+.036*a*a*f,.109+.013*sin(v*PI)-.013*a*a-.018*v]
   },(u,v)=>v<.14||u<.1||u>.9?curl:0xe59a79)
   // Cream cheek sweeps from the lower jaw towards the outer corners of the eyes.
   patch(24,14,(u,v)=>{
    const a=u*1.55,y=-.315+.125*u+v*(.256+.075*u-.089*sin(PI*u))
    const r=.35+.102*cos(5.1*(y+.082))-.064*(1-v)**2
    return [s*r*sin(a),y,.061+.83*r*cos(a)+.005]
   },milk)
   bead(curl,s*.199,.144,.348,.062,.028,.019)
   bead(0xffaa7b,s*.298,-.095,.347,.048,.019,.012)
   pipe(ink,.011,[[0,-.148,.546],[.029*s,-.177,.532],[.088*s,-.18,.512],[s*.134,-.139,.49]])
  }
  loft(milk,[[-.318,0,0,.195],[-.279,.147,.134,.288],[-.216,.224,.168,.33],
   [-.143,.225,.183,.352],[-.083,.168,.155,.365],[.004,.084,.086,.349],[.02,0,0,.343]],.008)
  bead(0xf77978,0,-.206,.51,.052,.051,.024)
  loft(ink,[[-.153,0,0,.533],[-.133,.055,.037,.532],[-.089,.09,.05,.524],[-.061,.077,.04,.522],[-.05,0,0,.521]])
  bead(0xfff1d2,-.023,-.073,.567,.019,.008,.006)
 })
 const eyes=sculpt(({patch,bead})=>{
  for(const s of sides){
   patch(16,12,(u,v)=>{
    const a=tau*u,r=sin(PI*v)
    return [s*(.196+.062*r*sin(a)),.023*r*sin(a)-.048*cos(PI*v),.346+.043*r*cos(a)-.021*r*sin(a)]
   },ink)
   bead(0xfffcf0,.196*s-.013,.013,.389,.012)
  }
 })
 const neck=sculpt(({loft})=>loft(curl,[[.562,0,0],[.694,.248,.252],[.833,.297,.267],[.927,.237,.216],[.946,0,0]],.04))
 const arm=sculpt(({loft})=>loft(honey,[[-.284,0,0,.016],[-.246,.089,.099,.021],[-.157,.118,.112,.023],[-.031,.104,.118],[.069,.108,.087],[.113,0,0]],.043))
 const paw=sculpt(({loft,pipe})=>{
  loft(curl,[[0,.087,.094,.014],[.029,.132,.153,.03],[.104,.127,.14,.022],[.16,.103,.091],[.245,.088,.086],[.27,0,0]],.031)
  for(const s of sides)pipe(toast,.007,[[s*.042,.052,.184],[s*.042,.087,.166],[s*.042,.105,.157]])
 })
 const tail=sculpt(({patch})=>{
  // A tapering spiral, with the pale underside curling back towards the spine.
  patch(24,44,(u,v)=>{
   const a=-1.8+5.93*v,r=.31-.154*v,b=u*tau
   const thick=(.07+.055*sin(PI*v))*(1-v**8)
   return [.026+(r+thick*cos(b))*cos(a),.293+(r+thick*cos(b))*sin(a),-.154+.09*cos(a)+thick*sin(b)]
  },(u,v)=>v>.78||cos(tau*u)<-.46?milk:honey)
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
 const tail=piece(body,parts.tail,'siru-plume',.184,.358,-.245)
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
  tail.rotation.set(.071*sin(t*4),-.22+.53*sin(t*7.01+joy),-.23-.194*sin(t*7))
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
