import type {Group} from 'three'
import {group,box,shape,batch} from './toys.ts'
import {forms} from './forms.ts'
import {carve} from './carvings.ts'

const leaf=0x48813b,tip=0x9cc849,stem=0x4e7631,amber=0xffb13c
const signs=[0xf26e29,0xf44336,0xffb13c]
const sides=[-1,1]

// Each pose is built once on first use, then toggled without rebuilding
// meshes as the garden grows, is harvested or is loaded again.
function foliage(p:Group,y:number,n:number,width:number,height:number,tilt:number){
 for(let i=0;i<n;i++){
  const node=group(p,0,y,0)
  node.rotation.y=i*2*Math.PI/n
  shape(node,forms.leaf,i%2?leaf:tip,0,0,0,width,height*(1-.1*(i%3)),width*.68).rotation.z=-tilt
 }
}
function carrots(row:Group,ripe:boolean){
 for(let j=0;j<3;j++){
  const plant=group(row,0,0,.521*(j-1))
  const h=ripe?.319:.144
  carve('beak',plant,ripe?0xf97222:amber,0,h-.254,0,.192,.283,.177)
  if(ripe){
   box(plant,0xffbc56,.047,.192,.176,.171,.026,.018)
   box(plant,0xe2561f,-.064,.104,.163,.124,.023,.019)
  }
  box(plant,stem,0,h-.031,0,.052,.139,.05)
  foliage(plant,h,5,.545,.453,.37)
 }
}
function tomatoes(row:Group,ripe:boolean){
 box(row,0x935532,0,.621,-.129,.071,1.356,.069)
 box(row,stem,0,.543,0,.065,1.14,.061)
 for(let i=0;i<3;i++){
  const s=i%2?1:-1,h=.362+i*.275
  box(row,0xe7b170,0,h,-.068,.095,.043,.227)
  const branch=group(row,s*.119,h+.08,0)
  box(branch,stem,0,0,0,.341,.042,.042).rotation.z=s*.51
  shape(branch,forms.leaf,leaf,0,.017,0,.537,.391,.541).rotation.z=-s*.511
  const fruit=group(branch,s*.093,-.073,.067)
  carve('chest',fruit,ripe?0xeb3c28:tip,0,0,0,.176,.151,.158)
  carve('crest',fruit,stem,0,.119,.022,.127,.064,.125)
  if(ripe)carve('streak',fruit,0xff9963,-.073,.043,.139,.048,.023,.012)
 }
 foliage(row,1.036,4,.573,.338,.77)
}
function squash(row:Group,ripe:boolean){
 const size=ripe?1:.7
 const p=group(row,0,0,.109)
 p.scale.setScalar(size)
 for(let i=0;i<7;i++){
  const rib=group(p,0,0,0)
  rib.rotation.y=i*2*Math.PI/7
  carve('chest',rib,ripe?(i%2?0xf08019:amber):leaf,0,.279,.222,.215,.292,.249)
 }
 box(p,stem,.028,.558,0,.106,.264,.117).rotation.z=-.307
 carve('leaf',p,tip,.154,.646,.005,.141,.087,.043)
 for(const s of sides){
  const vine=group(row,.084*s,0,.421*s)
  box(vine,stem,0,.039,0,.067,.072,.472)
  foliage(vine,.021,3,.746,.44,.803)
 }
}
function plants(plot:Group,stage:number,crop:number){
 const g=group(plot)
 g.name='crop-'+crop+'-stage-'+stage
 const tag=group(g,.856,0,-.796)
 box(tag,0x8c5330,0,.288,0,.059,.647,.059)
 box(tag,0xffedc9,0,.541,0,.361,.279,.059)
 carve(crop===0?'beak':'chest',tag,signs[crop]!,0,.524,.047,.079,.078,.026)
 carve('leaf',tag,leaf,.035,.602,.051,.062,.038,.016)
 for(const s of sides){
  const row=group(g,.414*s,0,0)
  if(stage<=1){
   for(let j=-1;j<=1;j++){
    const plant=group(row,0,0,j*.504)
    if(stage===0)carve('pin',plant,0xffda93,0,.019,0,.054,.057,.04).rotation.z=.55*j
    else foliage(plant,0,3,.46,.285,.54)
   }
  }else if(crop===0)carrots(row,stage===3)
  else if(crop===1)tomatoes(row,stage===3)
  else squash(row,stage===3)
 }
 batch(g)
 return g
}

export function bed(root:Group,frame:Group,x:number,z:number,index:number){
 const fence=group(frame,x,0,z)
 box(fence,0x73422e,0,.049,0,2.136,.136,1.937)
 for(const s of sides){
  box(fence,0xa05c38,s*1.064,.108,0,.106,.242,2.051)
  box(fence,0xc58145,0,.108,s*.989,2.12,.243,.104)
  box(fence,0x8d5132,s*.414,.122,0,.653,.118,1.742)
  for(const q of sides){
   box(fence,0xe6af67,s*1.043,.139,q*.964,.159,.307,.171)
   box(fence,0x735045,s*1.044,.293,q*.964,.061,.022,.055)
  }
 }
 for(let i=0;i<22;i++){
  const u=.868*Math.sin(i*2.14+index),v=.825*Math.cos(i*7.742)
  box(fence,i%3?0xae6841:0x673924,u,.178,v,.072,.019,.049).rotation.y=i*2
 }
 for(let j=0;j<=index;j++)box(fence,0xffda8f,(j-index*.5)*.117,.126,1.047,.055,.093,.024)
 const soil=group(root,x,.177,z)
 soil.name='plot-'+index
 const glint=carve('spark',soil,0xffe574,-.746,1.089,.389,.104,.163,.043)
 glint.visible=false
 const cache=new Map<number,Group>()
 let previous=-2
 let shown:Group|undefined
 return (stage:number,crop:number,t:number)=>{
  const key=stage<0?-1:crop*4+stage
  if(key!==previous){
   if(shown)shown.visible=false
   if(key>=0){
    shown=cache.get(key)??plants(soil,stage,crop)
    cache.set(key,shown)
    shown.visible=true
   }
   previous=key
  }
  glint.visible=stage===3
  if(glint.visible){
   glint.rotation.z=t*1.84+index
   glint.position.y=(crop===1?1.28:.875)+.093*Math.sin(t*3+index)
  }
 }
}
