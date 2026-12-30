import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {type Point,oak,cider,honey,gold,cream,red,berry,ink,iron,teal,bulb,bolt,pi,block,curve} from './wood.ts'

export function lanterns(frame:T.Group,light:T.Group){
 for(let i=-4;i<=4;i++)
  block(frame,[0xbd713e,0xcf814b,0xd48a4c][(i+4)%3]!,0,0,.29*i,4.14-.07*Math.abs(i%2),.12,.282)
 for(const s of [-1,1]){
  const x=s*1.84,z=-1.085
  block(frame,oak,x,1.39,z,.165,2.69,.165)
  block(frame,cider,x,1.42,z+.074,.132,2.55,.035)
  block(frame,iron,x,.2,z,.26,.34,.26)
  for(const y of [.34,2.48,2.66])block(frame,honey,x,y,z,.24,.077,.24)
  block(frame,0xf7faff,x,2.748,z,.27,.126,.263)
  for(const y of [.23,2.57])shape(frame,bolt,gold,x,y,z+.135,.035,.028,.035).rotation.x=pi/2
  for(const k of [-1,1]){
   carve('leaf',frame,teal,x+.076*k,2.33,z+.14,.085,.159,.028).rotation.z=-k*.6
   block(frame,red,x+.064*k,2.13,z+.151,.069,.246,.027).rotation.z=k*.28
  }
  shape(frame,bulb,red,x,2.27,z+.209,.091,.091,.091)
 }
 const wire=(u:number):Point=>[u*1.84,2.18+.408*u*u,-1.037]
 curve(frame,ink,.018,[-1,-.5,0,.5,1].map(wire))
 for(let i=-4;i<=4;i++){
  const [x,y,z]=wire(i*.215)
  block(frame,ink,x,y-.055,z,.082,.118,.083)
  if(i===0){
   carve('spark',light,0xffdd72,x,y-.236,z,.145,.222,.05)
  }else{
   const color=[0xff9a72,0xffe092,0x8ff7d5][(i+4)%3]!
   shape(light,bulb,color,x,y-.184,z,.105,.129,.105)
   block(frame,gold,x,y-.305,z,.07,.046,.07)
  }
 }
}
export function picnic(frame:T.Group){
 const p=group(frame,.908,0,.05)
 for(const s of [-1,1]){
  const x=.59*s
  block(p,oak,x,.345,0,.108,.11,1.9)
  for(const k of [-1,1]){
   block(p,cider,x,.461,k*.424,.139,.938,.123).rotation.x=-k*.59
   block(p,honey,x,.274,k*.804,.124,.443,.132)
   shape(p,bolt,iron,x+s*.078,.34,k*.517,.028,.025,.028).rotation.z=pi/2
   block(p,k>0?honey:cider,0,.519,s*(.793+k*.097),1.9,.113,.182)
  }
 }
 block(p,cider,0,.838,0,1.92,.126,1.019)
 // Gingham cloth wraps down both ends. Adjacent checks share a fold line.
 const hem=[[-1.035,.651],[-1.015,.777],[-.985,.891],[-.923,.922],
  ...Array.from({length:11},(_,i)=>[(i-5)*.154,.922]),[.923,.922],[.985,.891],[1.015,.777],[1.035,.651]] as [number,number][]
 for(let i=1;i<hem.length;i++){
  const [a,h]=hem[i-1]!,[b,k]=hem[i]!
  for(let j=-3;j<=3;j++){
   const tone=i%2?j%2?red:0xffaca1:j%2?0xffaca1:cream
   block(p,tone,(a+b)/2,(h+k)/2,j*.15,Math.hypot(b-a,k-h),.018,.15).rotation.z=Math.atan2(k-h,b-a)
  }
 }
 const enamel=new T.LatheGeometry([[0,0],[.134,0],[.178,.026],[.168,.039],[.123,.02],[0,.02]].map(([x,y])=>new T.Vector2(x,y)),16)
 for(const s of [-1,1]){
  const z=.258*s,x=.326*s
  shape(p,enamel,cream,x,.933,z)
  for(const k of [0,1])block(p,oak,x+.212+k*.042,.948,z,.021,.022,.287).rotation.y=.091*k
  const mug=group(p,x-.362*s,.93,z)
  shape(mug,bolt,s>0?teal:berry,0,.098,0,.09,.19,.09)
  shape(mug,bolt,cream,0,.189,0,.096,.024,.096)
  shape(mug,bolt,oak,0,.202,0,.077,.009,.077)
  curve(mug,cream,.019,[[-.075,.152,0],[-.147,.145,0],[-.147,.062,0],[-.073,.062,0]])
 }
 for(const k of [-1,1]){
  const x=k*.131
  block(p,k>0?gold:red,x,1.043,0,.133,.225,.133)
  shape(p,bolt,cream,x,1.172,0,.047,.064,.047)
 }
}
