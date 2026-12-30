import * as T from 'three'
import {group} from '../../pets/toys.ts'

type Point=[number,number,number]
const {sin,cos,PI}=Math
const gold=0xffbc51,coral=0xff6649,ivory=0xffedd4,ink=0x143f56,lagoon=0x29bbaa
const oak=0x784139,cedar=0xc16a43,honey=0xf5a04d

// Bake the unchanging facets in the exhibit's own coordinates. One paint pass
// for all the masonry, rigging and shell ridges; the pearl has its own glaze.
function relief(){
 const positions:number[]=[],colors:number[]=[],dye=new T.Color()
 function face(color:number,...points:Point[]){
  dye.setHex(color)
  for(let j=2;j<points.length;j++)for(const k of [0,j-1,j]){
   positions.push(...points[k]!)
   colors.push(dye.r,dye.g,dye.b)
  }
 }
 function join(a:Point[],b:Point[],color:number,accent=color){
  a.forEach((p,i)=>{
   const j=(i+1)%a.length
   face(i%2?color:accent,p,a[j]!,b[j]!,b[i]!)
  })
 }
 function prism(color:number,x:number,y:number,z:number,w:number,h:number,d:number,bevel=.02){
  const r=Math.min(w*.17,h*.19,d*.18,bevel)
  const ring=(v:number,a:number,b:number):Point[]=>[
   [x-a,v,z-b],[x-a,v,z+b],[x+a,v,z+b],[x+a,v,z-b]]
  const lo=ring(y-h/2,w/2-r,d/2-r),hi=ring(y+h/2,w/2-r,d/2-r)
  const foot=ring(y-h/2+r,w/2,d/2),rim=ring(y+h/2-r,w/2,d/2)
  face(color,...lo.slice().reverse());join(lo,foot,color);join(foot,rim,color);join(rim,hi,color);face(color,...hi)
 }
 function beam(color:number,a:Point,b:Point,r:number,end=r,n=6){
  const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
  const u=new T.Vector3(0,0,1).cross(axis).normalize()
  if(u.lengthSq()<.01)u.set(1,0,0)
  const v=new T.Vector3().crossVectors(axis,u)
  const ring=(p:Point,width:number)=>Array.from({length:n},(_,i)=>{
   const t=2*PI*i/n
   return new T.Vector3(...p).addScaledVector(u,width*cos(t)).addScaledVector(v,width*sin(t)).toArray()
  })
  const bottom=ring(a,r),top=ring(b,end)
  join(bottom,top,color)
  face(color,...top);face(color,...bottom.reverse())
 }
 function star(x:number,y:number,z:number,r:number,phase:number){
  const edge:Point[]=[]
  for(let i=0;i<10;i++){
   const angle=phase+.2*PI*i,w=i%2?.44*r:r
   edge.push([x+w*sin(angle),y+w*cos(angle),z])
  }
  edge.forEach((a,i)=>face(i%2?coral:0xff9361,a,edge[(i+1)%10]!,[x,y,z+.36*r]))
  for(let i=0;i<5;i++){
   const a=x+.33*r*sin(phase+.4*PI*i),b=y+.33*r*cos(phase+.4*PI*i)
   beam(0xffdd7c,[a,b,z+.21*r],[a,b,z+.29*r],r*.067,r*.055,5)
  }
 }
 // Two low, uneven strata keep the model bedded in the gravel.
 function bed(){
  const tier=(y:number,a:number,b:number):Point[]=>Array.from({length:19},(_,i)=>{
   const t=2*PI*i/19,r=1+.042*cos(5*t)
   return [a*r*cos(t),y,b*r*sin(t)]
  })
  const base=tier(0,1.93,.87),rim=tier(.117,2.04,.94),sand=tier(.194,1.85,.83)
  join(base,rim,0x6e7174,0x7d8983);join(rim,sand,0xcf9764,0xdba76f)
  face(0xf0c890,...sand)
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const x=s*(1.43+j*.089),z=.04+.1*cos(j*2),h=.36+.31*sin(j*1.1)**2
   const a:Point=[x,.138,z],b:Point=[x+s*.071,h,z+.077],c:Point=[x+s*(.09*j-.09),h+.233,z-.1]
   const left:Point=[b[0]-.101,b[1],b[2]-.067],right:Point=[b[0]+.101,b[1],b[2]-.067]
   face(0x167b78,a,b,left);face(lagoon,left,b,c)
   face(0x2b9582,a,right,b);face(0x80d78a,b,right,c)
  }
 }
 function finish(root:T.Group,name:string){
  const geo=new T.BufferGeometry()
  geo.name=name
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const surface=new T.MeshStandardMaterial({roughness:.68,side:T.DoubleSide,vertexColors:true})
  const model=new T.Mesh(geo,surface)
  model.name=name;model.castShadow=model.receiveShadow=true
  root.add(model)
 }
 return {face,join,prism,beam,star,bed,finish}
}

function ship(root:T.Group){
 const {face,beam,star,bed,finish}=relief()
 bed()
 // Successive courses curl up at the bow. The stern lists into the sand.
 const sections=[-1.86,-1.54,-1.08,-.59,0,.62,1.21,1.65,1.95]
 function hull(x:number,s:number,h:number):Point{
  const u=x/1.95
  return [x*(.86+.14*h),.096+.081*x+.12*u*u+h*(.7+.14*u*u),
   s*(.35+.23*h)*(1-.8*u**4)]
 }
 for(const s of [-1,1]){
  for(let j=1;j<sections.length;j++){
   const a=sections[j-1]!,b=sections[j]!
   for(let i=0;i<5;i++){
    const h=i*.2,k=h+.191
    if(j===2&&i===4)continue
    face(i===4?0x147a79:(i+j)%2?cedar:0xad553c,hull(a,s,h),hull(b,s,h),hull(b,s,k),hull(a,s,k))
   }
   beam(oak,hull(a,s,1),hull(b,s,1),.043)
   if(j===2||j===6)continue
   const l=hull(a,s,1),r=hull(b,s,1)
   const high=(p:Point):Point=>[p[0],p[1]+.19,p[2]]
   beam(honey,l,high(l),.031);beam(honey,r,high(r),.031)
   beam(gold,high(l),high(r),.033)
  }
 }
 for(let j=1;j<sections.length;j++){
  const a=sections[j-1]!,b=sections[j]!
  face(j%2?oak:0x8d4d39,hull(a,-1,1),hull(a,1,1),hull(b,1,1),hull(b,-1,1))
 }
 for(let j=-2;j<=2;j++){
  const x=.55*j,[,y,z]=hull(x,1,.59)
  beam(oak,[x,y,z-.062],[x,y,z+.053],.172,.158,12)
  beam(gold,[x,y,z+.05],[x,y,z+.083],.142,.134,12)
  beam(ink,[x,y,z+.079],[x,y,z+.092],.104,.104,12)
  beam(0x92e9ed,[x-.05,y+.045,z+.09],[x-.05,y+.045,z+.1],.018)
 }
 const top:Point=[-.45,2.46,-.11]
 beam(oak,[-.095,.74,-.11],top,.096,.054,9)
 beam(honey,[-1.21,1.85,-.04],[.47,2.14,-.04],.05,.041)
 for(const s of [-1,1])beam(0xf7d293,hull(1.37*s,1,1),[-.395,2.17,-.081],.013)
 // The sail bows out from a straight yard. Tears split its lower edge.
 function linen(i:number,t:number):Point{
  const u=i/16
  const fray=[.19,0,.013,.033,.12,.032,.018,.008,.061,.25,0,.05,.014,.1,.052,.022,.19][i]!
  return [-1.148+1.55*u+.165*t,1.87+.257*u-t*(.853-fray),-.012+.236*sin(t*PI)+.047*sin(u*PI)]
 }
 for(let i=0;i<16;i++)for(let j=0;j<5;j++){
  const a=j/5,b=a+.2
  face(j===1?coral:i%2?ivory:0xffddaf,linen(i,a),linen(i+1,a),linen(i+1,b),linen(i,b))
 }
 const clew=hull(1.57,1,.99)
 const tack:Point=[.56,1.125,.139],peak:Point=[-.234,2.08,.028]
 const hem:Point=[.492,1.204,.143],tip:Point=[clew[0]-.16,clew[1]+.095,clew[2]-.025]
 face(0xfdb355,hem,tack,clew,tip)
 face(0xffefce,peak,hem,tip)
 face(coral,top,[-.417,2.26,-.11],[-1.05,2.21,-.033],[-.881,2.347,-.059])
 face(coral,top,[-.881,2.347,-.059],[-1.087,2.452,.007])
 star(-1.474,.457,.509,.255,.36)
 finish(root,'reef-wreck')
}

function shell(root:T.Group){
 const {bed,face,beam,star,finish}=relief()
 bed()
 // Two fluted fans share a hinge. Each lip undulates with the ribs and
 // curls back on itself, leaving a dark seam between the two valves.
 for(const lid of [false,true]){
  function valve(i:number,j:number):Point{
   const a=(i/54-.5)*2.575,crest=.5-.5*cos(PI*i/3),t=j/10
   const r=t*(.967+.065*crest),edge=j===10?.07:0
   const curl=.11*crest*r-.237*sin(t*PI)
   const x=1.96*sin(a)*r
   if(lid)return [x,.274+2.06*cos(a)*r,-.552+.32*r+curl-edge]
   return [x,.282+.26*r*r+.58*curl-edge,-.55+1.55*cos(a)*r]
  }
  const palette=lid?[0xa766ad,0xe98ab5,0xffafc4,0xffdacd]:[0xae5ca4,0xf085b9,0xff9aad,0xffc8b6]
  for(let i=0;i<54;i++)for(let j=0;j<10;j++){
   const color=j===9?ivory:j===8?gold:palette[Math.min(i%6,5-i%6)+(j>5?1:0)]!
   const a=valve(i,j),b=valve(i+1,j),c=valve(i+1,j+1),d=valve(i,j+1)
   if(!j)face(color,a,c,d);else face(color,a,b,c,d)
  }
 }
 beam(0xffc076,[0,.18,.145],[0,.356,.145],.53,.43,16)
 const pearl=new T.Mesh(new T.SphereGeometry(.682,32,22),new T.MeshStandardMaterial({
  color:0xfff6f6,roughness:.21,metalness:.08,emissive:0xb1e7ff,emissiveIntensity:.48
 }))
 pearl.position.set(0,.928,.143)
 pearl.name='moon-pearl'
 root.add(pearl)
 for(const [x,y,r] of [[-.221,1.202,.092],[-.074,1.31,.044]] as const){
  const z=.143+Math.sqrt(.682**2-x*x-(y-.928)**2)
  beam(0xffffff,[x,y,z-.014],[x,y,z+.009],r,r*.97,12)
 }
 star(1.29,.357,.751,.217,.069)
 finish(root,'scalloped-valves')
}

function ruins(root:T.Group){
 const {bed,beam,prism,face,join,star,finish}=relief()
 bed()
 const warm=0xffdb9c,stone=0xc28467,trim=0x347c83
 for(let j=-2;j<=2;j++)prism(j%2?stone:warm,j*.734,.218,-.013,.717,.163,.994)
 for(const s of [-1,1]){
  const x=.883*s
  prism(0x996464,x,.362,0,.744,.184,.733)
  prism(warm,x,.494,0,.597,.109,.596)
  beam(stone,[x,.523,0],[x,1.214,0],.278,.225,12)
  for(let k=0;k<10;k++){
   const a=k*PI/5
   beam(0xf6cb8c,[x+.23*cos(a),.536,.23*sin(a)],[x+.19*cos(a),1.179,.19*sin(a)],.062,.048)
  }
  prism(trim,x,1.174,0,.531,.118,.542)
  prism(warm,x,1.286,0,.672,.141,.664)
  prism(gold,x,1.207,0,.558,.037,.567)
  // Broken outer columns are different heights, with moss in the cracks.
  const off=x+s*.791
  for(let i=0;i<(s===1?2:4);i++)prism(i%2?0xcd9471:0xecbb88,off,.388+i*.197,-.179,.481,.194,.528)
  prism(0x62946f,off,s===1?.707:1.104,-.16,.501,.073,.57)
 }
 // Individually cut voussoirs and a projecting central keystone.
 for(let k=-5;k<=5;k++){
  const a=(k+5)*PI/11+.007,b=(k+6)*PI/11-.007
  const outer=k===0?1.21:1.055+.035*cos(k*2)
  const inner=k===0?.586:.682
  const curve=(r:number,t:number,z:number):Point=>[r*cos(t),1.335+r*sin(t),z]
  const block=(z:number)=>[curve(inner,a,z),curve(outer,a,z),curve(outer,b,z),curve(inner,b,z)]
  const front=block(k===0?.423:.314),back=block(-.324)
  join(front,back,stone)
  face(k===0?trim:k%2?warm:0xe6b38b,...front)
  face(stone,...back.reverse())
 }
 face(gold,[0,2.018,.436],[.127,2.247,.46],[0,2.462,.436],[-.127,2.247,.46])
 star(-.879,.85,.308,.253,.143)
 finish(root,'tide-arch')
}
export function oceanDecor(parent:T.Group){
 for(const build of [ship,shell,ruins])build(group(parent))
}
