import {type SkylineSite} from '../../../world/sky/skyline.ts'
import {ground} from '../../../world/travel/journey.ts'
import {type XY,type Point,type Island,sin,cos,PI,sides,ivory,gold,lemon,reef,snow,cyan,amber,jade,lime,palettes,type Model,type Update} from './stone.ts'

export function terrace(m:Model,id:Island,site:SkylineSite,seed:number){
 const [shade,main,trim]=palettes[id]
 const level=(x:number,z:number)=>(ground(id,seed,site.x+x,site.z+z)??site.y)-site.y
 // Keep the aisle clear outside the footprint. Each tread has a buried riser
 // so the downhill side still meets the terrain on a sloping site.
 const foot=Math.min(.086,Math.max(-.39,level(0,4.09)+.059))
 const rise=(.53-foot)/4
 for(let i=0;i<4;i++){
  const top=.53-rise*(i+1),z=3.352+.21*i,w=2.34+.176*i
  const bottom=Math.min(-site.foundation,level(-w/2,z),level(w/2,z))
  m.stone(shade,0,(top+bottom)/2-.027,z,w-.059,top-bottom-.054,.211)
  m.stone(main,0,top-.034,z,w,.068,.243)
  m.stone(trim,0,top-.013,z+.116,w-.095,.026,.017)
 }
 const crystal=id==='ice'||id==='lava'||id==='moon'
 const light=id==='ice'||id==='moon'?cyan:id==='lava'?gold:lemon
 for(const s of sides){
  const x=s*1.809,z=3.713
  m.stone(shade,x,.176-site.foundation/2,z,.577,site.foundation+.352,.641)
  m.stone(main,x,.381,z,.615,.101,.664)
  m.tower(trim,x,.511,z,.237,.169,.174,6)
  m.tower(shade,x,.654,z,.166,.188,.164,6)
  m.tower(trim,x,.777,z,.194,.294,.091,6)
  m.tower(light,x,1.013,z,.205,.227,.395,6)
  for(const a of [-1,1])m.stone(shade,x+a*.191,1.022,z+.084,.038,.421,.041)
  m.tower(shade,x,1.281,z,.325,.086,.177,6)
  m.jewel(trim,x,1.428,z,.089,.133,.089)

  // Break up the straight edge with tucked stones and local flora or crystals.
  const pebbles=[[5.087,2.743,.32],[5.225,3.209,.207],[4.952,3.52,.421],
   [4.486,3.526,.253],[4.154,3.629,.179],[3.45,3.553,.129],[5.021,-3.128,.391],
   [4.629,-3.543,.249],[5.161,-2.654,.183]] as const
  pebbles.forEach(([u,v,r],i)=>{
   const x=u*s,z=v+.072*sin(i+s),y=level(x,z)
   m.cobble(i%3===0?main:shade,x,y+r*.156,z,r,i*2.137+s)
   if(i!==0&&i!==3&&i!==7)return
   for(let j=-1;j<=1;j++){
    const h=.286+.17*cos(i+j+s*.6)
    if(crystal)m.jewel(j?trim:light,x+.114*j,y+.168+h*.49,z+.127,.098,h,.102,-.39*j)
    else m.plate(j?jade:id==='deep'?0xff797a:lime,x,y+.047,z+.161,.042,
     [[0,0],[-.075,h*.52],[.046,h+.163],[.093,h*.413]],.517*j+s*.19,-.146)
   }
  })
 }
}
export function harp(m:Model,notes:Model):Update{
 const {stone,jewel,plate,cord,lathe}=m
 lathe(reef,0,.5,0,[[2.682,0],[2.674,.369],[2.351,.457],[1.757,1.043],[1.52,1.256],[1.827,1.637],[1.899,1.846],[0,1.846]])
 for(const y of [.782,1.212,2.184])m.ring(gold,0,y,0,y<1?2.692:y<2?2.13:1.884,PI/2,.087)
 for(let i=-3;i<=3;i++)jewel(ivory,i*.53,1.37,Math.sqrt(4.9-i*i*.27),.18,.371,.137,i*.11)
 for(const s of sides){
  const outline:XY[]=[[0,1.92],[1.986*s,2.24],[2.965*s,3.646],[3.486*s,6.32],[3.228*s,8.73],[3.436*s,10.547],[2.986*s,11.214],[2.46*s,10.651],[2.665*s,7.789],[2.712*s,5.343],[2.077*s,3.826],[0,3.082]]
  plate(ivory,0,0,0,1.33,outline)
  for(let j=0;j<5;j++){
   const h=3.36+j*1.036,x=s*(2.634+.087*j)
   plate(j%2?0xb3e8ec:snow,x,h,-.708,.39,[[0,0],[s*.887,.422],[s*1.794,1.766],[s*1.943,2.653],[s*1.082,1.764],[0,1.242]])
   cord(gold,.049,[[x,h+.33,-.459],[x+s*1.149,h+.985,-.459],[x+s*1.749,h+2.029,-.46]])
  }
  cord(gold,.124,outline.slice(0,7).map(([x,h])=>[x,h,.742]))
  jewel(reef,s*3.03,10.523,.762,.254,.514,.155)
  m.star(lemon,s*2.998,11.381,0,.484,4)
 }
 const bridge:Point[]=[]
 for(let i=-5;i<=5;i++){
  const x=i*.496,bottom=2.767+.039*i*i,h=9.368+.425*sin(i*.911)+.03*i*i
  bridge.push([x,h,0])
  stone(i%2?gold:lemon,x,(bottom+h)/2,0,.039,h-bottom,.054)
  for(const y of [bottom,h])m.disc(gold,x,y,.342,.131,.162)
  if(i%2){
   const y=6.517+1.211*cos(i*4.61)
   notes.disc(i%3?reef:gold,x-.082,y,.534,.166,.078)
   notes.stone(reef,x+.037,y+.281,.543,.063,.586,.078)
   notes.jewel(lemon,x+.137,y+.544,.556,.157,.119,.052)
  }
 }
 cord(amber,.281,bridge)
 cord(lemon,.067,bridge.map(([x,y])=>[x,y+.064,.302]))
 return (obj,t)=>{obj.position.y=.934*sin(1.6*t);obj.rotation.z=.046*sin(t*3.2)}
}
