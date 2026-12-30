import type {Stone} from './duel-ground.ts'
import type {Region} from '../../world/land/terrain.ts'

type Point=[number,number,number]
type Palette=[number,number,number,number,number,number,number]
const {sin,cos,PI}=Math,tau=2*PI
const sides=[-1,1]

// Low relief fills the quiet spaces between floor joints. The highest
// engraving sits 5 cm above the tiles, below the combat overlays.
export function laneInlays(g:Stone,id:Exclude<Region,'home'>,palette:Palette){
 const [stone,ink,tile,cloth,metal,accent,pale]=palette
 function panel(a:number,r:number){
  const u=cos(a),v=sin(a)
  const p=(x:number,z:number,y=.008):Point=>[(r+z)*v+x*u,y,(r+z)*u-x*v]
  function line(c:number,x:number,z:number,X:number,Z:number,w:number,y=.011,gain=1){
   const scale=w/Math.max(.0001,Math.hypot(X-x,Z-z))
   const dx=scale*(Z-z),dz=scale*(x-X)
   g.quad(c,p(x-dx,z-dz,y),p(x+dx,z+dz,y),p(X+dx,Z+dz,y),p(X-dx,Z-dz,y),gain)
  }
  function shard(c:number,x:number,z:number,w:number,h:number,y:number,gain=1){
   g.tri(c,p(x,z-h,y),p(x-w,z,y),p(x,z+h,y),gain)
   g.tri(c,p(x,z-h,y),p(x+w,z,y),p(x,z+h,y),gain*.77)
  }
  function leaf(x:number,z:number,X:number,Z:number,w:number,c:number,y=.014){
   const s=w/Math.hypot(X-x,Z-z),dx=s*(Z-z),dz=s*(x-X)
   const mid=p(.44*x+.56*X,.44*z+.56*Z,y+.005)
   for(const side of sides){
    const edge=p(.44*x+.56*X+side*dx,.44*z+.56*Z+side*dz,y)
    g.tri(c,p(x,z,y),mid,edge,side>0?.93:.736)
    g.tri(c,p(X,Z,y),mid,edge,side>0?1.016:.812)
   }
  }
  function jewel(c:number,x:number,z:number,w:number,y=.012,n=7,gain=1){
   const at=(i:number)=>p(x+w*sin(tau*i/n),z+w*cos(tau*i/n),y)
   for(let j=0;j<n;j++)g.tri(c,p(x,z,y),at(j),at(j+1),gain)
  }
  return {p,line,shard,leaf,jewel}
 }
 // Engraved radial dial, with a different line of glyphs on every island.
 for(let i=0;i<16;i++){
  const a=tau*(i+.5)/16
  const {p,line,shard,jewel,leaf}=panel(a,4.322)
  const bright=i%2?pale:metal
  for(const side of sides){
   line(ink,side*.361,-.277,side*.531,0,.065)
   line(ink,side*.361,.277,side*.531,0,.065)
   jewel(bright,side*.671,.023,.046,.021,5)
  }
  switch(id){
   case 'moon':
    shard(metal,0,0,.097,.347,.016)
    shard(pale,0,0,.315,.092,.023)
    break
   case 'deep':
    for(const s of [-2,-1,0,1,2])leaf(0,.253,s*.148,-.283+.042*Math.abs(s),.076,bright)
    break
   case 'ice':
    for(let j=0;j<3;j++){
     const x=.29*cos(j*PI/3),z=.29*sin(j*PI/3)
     line(pale,x,z,-x,-z,.032,.016+j*.004)
    }
    break
   case 'lava':
    for(const s of sides)line(accent,s*.227,.191,0,-.184,.076)
    shard(metal,0,.022,.07,.204,.021)
    break
   case 'squirrel':
    jewel(accent,0,.069,.185,.013)
    line(pale,-.231,-.084,.231,-.084,.086,.022)
    line(metal,-.116,-.317,0,-.117,.046,.029)
    break
   case 'amazon':
    leaf(-.24,.201,.227,-.27,.192,bright,.018)
    line(ink,-.24,.201,.227,-.27,.027,.032)
    break
   case 'sky':
    for(const s of sides)for(let j=0;j<2;j++)
     leaf(.018*s,.21*j,s*(.414-.097*j),-.305+.243*j,.074,bright)
    break
   case 'desert':
    for(const s of sides)g.tri(bright,p(-.245,s*.24),p(.245,s*.24),p(0,0))
    break
  }
 }
 if(id==='moon'){
  // Surveyor's stars and broken constellation lines inset in the night stone.
  for(let n=0;n<5;n++){
   const {line,jewel,shard}=panel(n*tau/5+.127,11.6)
   let x=-4.5,z=-1.16
   for(let j=0;j<7;j++){
    const X=x+1.37,Z=1.54*sin(j*2.176+n*7.63)
    line(0x8273aa,x,z,X,Z,.058,.006)
    line(0xc5b1d4,x,z,X,Z,.018,.011,.83)
    const r=j%3?.087:.158
    jewel(stone,X,Z,r*1.57,.017)
    shard(pale,X,Z,r,r*1.84,.024,.88)
    shard(metal,X,Z,r*1.711,r*.791,.032,.845)
    x=X;z=Z
   }
  }
 }else if(id==='sky'){
  // Long, curling wind scrolls with split feather tips.
  for(let k=0;k<8;k++){
   const {p,leaf}=panel((k+.5)*PI/4,10.76)
   for(let stripe=0;stripe<3;stripe++){
    const at=(q:number,w:number)=>{
     const a=q*7.6-.82,r=2.91*(1-q)+.23+stripe*.26+w
     return p(r*cos(a),r*sin(a),.011+stripe*.005)
    }
    for(let j=0;j<42;j++){
     const u=j/42,v=(j+1)/42
     g.quad(stripe%2?0xf4ead0:0x87b7cb,at(u,0),at(u,.111*sin(PI*u)),at(v,.111*sin(PI*v)),at(v,0),.93)
    }
    leaf(-1.34+stripe*.25,2.041,-2.73+stripe*.49,2.75+stripe*.189,.151,0xe6ecda)
   }
  }
 }else if(id==='ice'){
  // Split glacial plates. A translucent-looking lip is set against each fissure.
  for(let i=0;i<12;i++){
   const {line,p}=panel(i*PI/6+.092,11.9)
   let x=0,z=4.537
   for(let j=0;j<6;j++){
    const X=1.66*sin(i*5.8+j*2.55),Z=z-1.31+sin(11*i+j)*.191
    const s=j%2?1:-1
    g.tri(j%2?0xb9e1f2:0x83b6d9,p(x,z,.004),p(X,Z,.004),p(s*2.14,Z+.29,.004),.875)
    line(0x639bc4,x,z,X,Z,.036,.009)
    line(0xb6edfa,x+.075,z,X+.075,Z,.025,.016)
    if(j%2===1)line(0x91dbe6,X,Z,s*2.27,Z-.76,.025,.023)
    x=X;z=Z
   }
  }
 }else if(id==='lava'){
  // Brass repairs straddle cooled fractures. Keep the molten tones on the rim.
  for(let i=0;i<11;i++){
   const {line,p,jewel}=panel(i*tau/11+.099,12.31)
   let x=.02,z=4.44
   for(let j=0;j<5;j++){
    const X=sin(i*13+j*2.73)*(1.266+j*.143),Z=z-1.56
    line(0x60465c,x,z,X,Z,.059,.011)
    line(0x67607d,x+.105,z,X+.097,Z,.019,.017)
    if(j%2===0){
     const h=(x+X)/2,d=(z+Z)/2,m=(x-X)/3.12
     line(0xc59163,h-.323,d+m*.646,h+.323,d-m*.646,.059,.023,.862)
     for(const s of sides)jewel(ink,h+s*.247,d-s*m*.494,.044,.032,6)
    }else g.tri(0x765663,p(X,Z),p(X+.38,Z+.674),p(X-.18,Z+.363),.87)
    x=X;z=Z
   }
  }
 }else if(id==='amazon'){
  // Paired fronds follow a curling stem, carved from light and dark jade.
  for(let i=0;i<8;i++){
   const {line,leaf,jewel}=panel((i+.5)*PI/4,11.7)
   let x=-.67,z=4.41
   for(let j=0;j<12;j++){
    const X=1.28*cos(j*.477-1.83),Z=z-.632,s=j%2?1:-1
    line(0x517967,x,z,X,Z,.044,.009)
    const px=X+s*(1.137+.332*cos(i*3+j))
    leaf(X,Z,px,Z-.86,.269,0x88a760)
    line(0x617d5d,X,Z,px,Z-.86,.027,.027)
    if(j%5===3)jewel(0xb8c872,X-.213*s,Z-.29,.122,.033,8)
    x=X;z=Z
   }
  }
 }else if(id==='desert'){
  for(let i=0;i<12;i++){
   const {line,jewel,shard}=panel((i+.5)*PI/6,12.247)
   for(const side of sides){
    for(const sign of sides){
     const point=(j:number)=>.19+j*.369
     for(let j=0;j<5;j++){
      const x=point(j)*side,z=(1.81+sign*.16+j*.31)*sign
      line(j%2?0xb9825d:0xedc284,x,z,x+side*.39,z+sign*.31,.133,.012)
     }
     line(0xb78861,0,.17*sign,side*1.543,1.52*sign,.075,.012)
     line(0x7f9e93,0,1.581*sign,side*1.542,1.581*sign,.056,.018)
    }
    jewel(0x8ba598,2.187*side,0,.146,.014,5)
   }
   shard(0x8d9c84,0,0,.411,.619,.022)
   shard(0xe1b36c,0,0,.265,.409,.03)
  }
 }else if(id==='deep'){
  // Eight lengths of braided rope end in brass cleats; thin iron bands
  // and countersunk studs follow the water-worn planks.
  for(let i=0;i<8;i++){
   const {line,jewel}=panel((i+.5)*PI/4,11.49)
   for(const s of sides){
    line(0x4a838e,s*.219,-4.162,s*.219,4.666,.043,.011)
    for(let k=0;k<15;k++){
     const z=k*.557-3.942
     line(s>0?0x9eb4a9:0x52798a,-.15,z,.15,z+.312*s,.048,s>0?.017:.013)
    }
   }
   for(const z of [-3.941,4.413]){
    line(0x426479,-.732,z,.732,z,.197,.02)
    for(const s of sides)jewel(0xc5b481,s*.524,z,.139,.024,8)
   }
  }
 }else{
  // Uneven tree rings extend outwards from the acorn medallion.
  for(let k=0;k<12;k++){
   const r=7.652+k*.727
   const edge=(a:number,d:number):Point=>{
    const h=r+.125*sin(a*6+k*.57)+.11*cos(a*12-1.848)+d
    return [h*sin(a),.009,h*cos(a)]
   }
   for(let i=0;i<144;i++){
    const a=tau*i/144,b=tau*(i+1)/144,w=.041+.021*cos(a*4.57)
    g.quad(k%3?0xb98963:0xe9b678,edge(a,0),edge(a,w),edge(b,w),edge(b,0))
   }
  }
  for(let j=0;j<8;j++){
   const {leaf,line}=panel((j+.5)*PI/4,11.38+1.51*sin(12*j))
   leaf(-1.52,.64,1.14,-.68,.75,0xe0ad73,.014)
   line(0x96604d,-1.686,.729,.976,-.589,.046,.026)
  }
 }
}
