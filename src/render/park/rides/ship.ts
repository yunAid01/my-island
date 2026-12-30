import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {shipSeats} from '../../theme-park/ship-seats.ts'
import {sin,cos,tau,scarlet,berry,mango,lemon,cream,teal,navy,oak,wood,biscuit,ink,assemble,plank,stud,strut,cord,cutout,star,ring,steps} from './joinery.ts'

// Each station gives the distance from midships, beam at the waterline,
// and sheer. The keel and gunwales taper up together towards both ends.
function longboat(p:T.Group){
 const half=[[0,.917,0],[.87,.879,.016],[1.51,.754,.103],[1.947,.527,.319],[2.285,.32,.628],[2.59,.057,1.196]] as const
 const frames=[...half.slice(1).reverse().map(([x,w,y])=>[-x,w,y] as const),...half]
 const section=[[.046,-.624],[.531,-.512],[.792,-.31],[.946,-.078],[1,.149],[.98,.228]] as const
 for(const s of [-1,1]){
  for(let i=1;i<section.length;i++){
   const points:number[]=[],index:number[]=[]
   frames.forEach(([x,w,y],j)=>{
    for(const [u,h] of [section[i-1]!,section[i]!])points.push(x,h+y,s*w*u)
    const k=j*2
    if(j)index.push(k-2,k-1,k,k,k-1,k+1)
   })
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setIndex(index)
   g.computeVertexNormals()
   shape(p,g,[navy,oak,wood,biscuit,berry,mango][i]!,0,0,0)
  }
  cord(p,lemon,.048,frames.map(([x,w,y])=>[x,y+.222,w*s]))
  for(let i=-2;i<=2;i++){
   const x=i*.63,z=(.93-.069*x*x)*s
   const shield=group(p,x,.039+.05*x*x,z)
   shield.rotation.y=.18*x*s
   cutout(shield,i%2?teal:scarlet,[[-.231,.218],[.23,.218],[.198,-.075],[0,-.281],[-.191,-.078]],.074)
   star(shield,lemon,0,.021,s*.079,.146)
   stud(shield,cream,0,.026,s*.114,.052)
  }
  // Curled golden figureheads and inlaid eyes.
  const bow=group(p)
  bow.scale.x=s
  cutout(bow,mango,[[2.15,.266],[2.33,.976],[2.173,1.368],[2.358,1.728],[2.523,1.548],
   [2.81,1.658],[2.737,1.445],[3.033,1.304],[2.98,1.124],[2.672,1.18],[2.495,1.094],[2.55,.783]],.166)
  for(const face of [-1,1])stud(bow,ink,2.57,1.364,face*.117,.061)
  cord(bow,lemon,.045,[[2.195,.697,.09],[1.707,.515,.473],[1.226,.462,.695],[.759,.458,.775]])
  cord(bow,lemon,.045,[[2.195,.697,-.09],[1.707,.515,-.473],[1.226,.462,-.695],[.759,.458,-.775]])
  for(const z of [-.74,.74])plank(bow,teal,.758,.226,z,.083,.49,.083)
  plank(bow,wood,.861,.279,0,.242,.088,1.57)
  plank(bow,wood,1.249,.379,0,.132,.236,1.499)
 }
 for(let i=-7;i<=7;i++){
  const u=Math.abs(i)/7
  plank(p,i%2?biscuit:0xe6a257,.268*i,-.048+.29*u**5,0,.263,.089,1.589-.664*u**3)
 }
 for(const z of [-.766,.766])plank(p,lemon,0,.47,z,1.52,.068,.067)
}
export function ship(root:T.Group){
 const y=5.768,drop=4.59
 assemble(root,'ship-jetty',p=>{
  plank(p,teal,0,.084,0,8.58,.168,3.78)
  for(let i=-8;i<=8;i++)plank(p,i%2?wood:biscuit,.49*i,.186,0,.483,.076,3.716)
  steps(p,2.017)
 })
 assemble(root,'ship-braces',p=>{
  for(const s of [-1,1]){
   for(const side of [-1,1]){
    const x=side*3.74,z=1.372*s
    plank(p,navy,x,.415,z,.766,.417,.65)
    strut(p,teal,.286,[x,.453,z],[0,y,z])
    for(let i=0;i<7;i++){
     const k=i/7
     stud(p,lemon,x*(1-k),.524+(y-.524)*k,z+.169*s,.067)
    }
   }
   strut(p,mango,.136,[-1.201,y-1.626,1.366*s],[1.201,y-1.626,1.366*s])
  }
 },.517)
 assemble(root,'ship-axle',p=>{
  plank(p,navy,0,y,0,.27,.27,3.23)
  ring(p,mango,0,y,1.631,.424,.08)
  for(let i=0;i<8;i++){
   const a=tau*i/8
   strut(p,biscuit,.093,[0,y,1.573],[.603*sin(a),y+.603*cos(a),1.573])
   stud(p,mango,.6*sin(a),y+.6*cos(a),1.573,.085)
  }
  star(p,lemon,0,y,1.75,.289)
 },1.036)
 const swing=group(root,0,y)
 assemble(swing,'golden-longboat',p=>longboat(group(p,0,-drop)),1.65)
 assemble(swing,'ship-suspension',p=>{
  for(const z of [-.658,.658]){
   for(const s of [-1,1]){
    strut(p,navy,.099,[0,0,z],[s*1.47,-drop+.047,z])
    strut(p,mango,.047,[0,-.074,z+.072],[s*1.47,-drop+.115,z+.072])
    stud(p,mango,s*1.46,-drop+.112,z,.146)
   }
   cord(p,cream,.02,[[-.764,-2.327,z],[0,-2.443,z],[.764,-2.327,z]])
   for(let i=-2;i<=2;i++){
    const x=i*.292,h=-2.432+.18*x*x
    cutout(p,i%2?lemon:scarlet,[[x-.116,h],[x+.116,h],[x,h-.214]],.02,z)
   }
  }
 },2.365)
 const seats=shipSeats(swing,-drop)
 function tick(t:number){
  swing.rotation.z=.844*sin(t*tau/4.51)
 }
 return {seat:seats[0]!,seats,tick}
}
