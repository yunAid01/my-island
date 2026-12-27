import * as T from 'three'
import {roundPosterior} from '../../posterior-head.ts'
import {faceWide} from './trace.ts'

// Jinju's cheeks finish in a broad, almost level chin.
const skull=[[-.572,.05,.07],[-.56,.29,.29],[-.532,.403,.387],[-.498,.459,.421],[-.449,.501,.449],[-.39,.526,.468],[-.31,.544,.485],
 [-.15,.567,.5],[.02,.572,.505],[.18,.555,.483],[.32,.49,.432],[.43,.4,.354],[.51,.29,.265],
 [.558,.16,.153],[.575,0,0]] as const
function contour(a:number,y:number,rim=0){
 const j=skull.findIndex(r=>r[0]>=y),b=skull[j]!,a0=skull[Math.max(0,j-1)]!
 const k=j?(y-a0[0])/(b[0]-a0[0]):0
 const x=Math.sin(a),z=Math.cos(a),d=(Math.abs(x)**3+Math.abs(z)**3)**(-1/3)
 return new T.Vector3((T.MathUtils.lerp(a0[1],b[1],k)+rim)*x*d,y,(T.MathUtils.lerp(a0[2],b[2],k)+rim)*z*d)
}
function shell(){
 const spots:T.Vector3[]=[],index:number[]=[]
 function wrap(rows:number,n:number,point:(i:number,j:number)=>T.Vector3){
  const base=spots.length
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   spots.push(point(i,j))
   if(!j)continue
   const l=base+(j-1)*n+i,r=base+(j-1)*n+(i+1)%n
   index.push(l,r,l+n,r,r+n,l+n)
  }
 }
 function finish(uv=false){
  const geo=new T.BufferGeometry().setFromPoints(spots)
  if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(spots.flatMap(p=>[p.z<-.1?.02:.5+p.x/faceWide,p.z<-.1?.02:.5+p.y/faceWide]),2))
  geo.setIndex(index)
  return roundPosterior(geo)
 }
 return {wrap,finish}
}
export function skullShape(){
 const s=shell()
 s.wrap(skull.length,40,(i,j)=>contour(i*Math.PI/20,skull[j]![0]))
 return s.finish(true)
}

// Follow each lock around the part, over the ear and into the nape.
// Sample the two narrow openings beside the central fringe more finely.
const fringe=[[-3.142,-.305],[-2.4,-.239],[-1.82,-.074],[-1.34,.004],[-1.07,.048],[-.81,.062],
 [-.63,.08],[-.44,.094],[-.37,.128],[-.26,.241],[-.185,.357],[-.17,.234],[-.184,.128],[-.153,.075],
 [-.101,.057],[.019,.051],[.104,.069],[.139,.115],[.119,.236],[.1,.365],[.178,.265],[.264,.178],
 [.36,.106],[.445,.09],[.65,.083],[.916,.072],[1.24,.024],[1.65,-.023],[2.1,-.142],[2.6,-.269]] as const
export function hairShape(){
 const s=shell(),n=fringe.length*3
 const locks=new T.CatmullRomCurve3(fringe.map(([a,y])=>new T.Vector3(Math.sin(a),y,Math.cos(a))),true)
 const lip=locks.getPoints(n)
 s.wrap(15,n,(i,j)=>{
  const v=lip[i]!,a=Math.atan2(v.x,v.z),t=Math.max(0,j-2)/12
  const y=T.MathUtils.lerp(v.y,.575,Math.sin(t*Math.PI/2))
  const ridge=.007*Math.cos(19*a+4*t)+.004*Math.cos(9*a-2*t)
  const rim=j===0?-.034:j===1?.016:(.045+ridge+.02*Math.sin(t*Math.PI))*Math.cos(t*Math.PI/2)
  const p=contour(a,y,rim)
  p.y+=.054*t+.018*Math.sin(t*Math.PI)-.025*Math.exp(-55*p.x*p.x)*t
  if(j===1)p.y-=.007
  return p
 })
 // Gather into one low, slightly off-centre loop behind the right ear.
 s.wrap(13,24,(i,j)=>{
  const a=i*Math.PI/12,b=(j-6)*Math.PI/12,lobe=Math.cos(b)*(1+.052*Math.cos(6*a+2*b))
  return new T.Vector3(.631+.153*lobe*Math.sin(a)+.028*Math.sin(b),.132+.147*Math.sin(b),-.308+.158*lobe*Math.cos(a))
 })
 const geo=s.finish(),p=geo.getAttribute('position'),sway=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){
  const tip=T.MathUtils.smoothstep(p.getZ(i),.31,.48)*(1-T.MathUtils.smoothstep(p.getY(i),.04,.36))
  sway[3*i]=tip*.038;sway[3*i+1]=tip*.007;sway[3*i+2]=tip*.014
 }
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[new T.BufferAttribute(sway,3)]
 return geo
}
