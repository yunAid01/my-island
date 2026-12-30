import type {IslandId} from '../../../world/land/islands.ts'
import {type Pt,type XY,type Tones,oak,honey,espresso,brass,ivory,iron,sides,sin,cos,PI,type Tooling} from './clay.ts'

export function cabin(g:Tooling,[dark,roof,gem,pale]:Tones){
 const {bar,beam,gem:stud}=g
 bar(espresso,0,2.574,-1.084,3.68,.337,.124)
 // Raised planked porch, lap siding and two pegged trestle frames.
 bar(espresso,0,.07,0,3.98,.13,2.44)
 for(let i=-8;i<=8;i++)bar(i%2?honey:0xb0623c,i*.231,.155,0,.224,.056,2.43)
 for(let i=0;i<8;i++)bar(i%2?oak:0x82422e,0,.317+i*.294,-1.09,3.7,.287,.124)
 for(const s of sides){
  for(const z of [-1,.35]){
   const x=s*1.814
   bar(espresso,x,1.35,z,.209,2.36,.21)
   bar(honey,x,1.38,z+.109,.133,2.21,.02)
   for(const y of [.34,.54,2.14]){
    bar(iron,x,y,z,.239,.121,.25)
    stud(brass,x,y,z+.133,.05,.05,.034)
   }
   beam(oak,x,1.75,x-.526*s,2.344,z,.13,.14)
  }
  for(let j=0;j<4;j++)bar(oak,s*1.776,.329+j*.233,-.365,.12,.22,1.38)
  for(const y of [1.17,2.01])bar(espresso,s*1.765,y,-.36,.18,.101,1.41)
  for(const z of [-.71,-.39,-.07])bar(honey,s*1.78,1.588,z,.072,.78,.056)
 }
 bar(espresso,0,2.267,.373,3.8,.139,.23)
 bar(honey,0,2.285,.502,3.81,.075,.045)
 // Each rounded shingle folds over the course below it. Front roof plane
 // stops behind the anvil so that the crafting animation stays in view.
 for(const s of sides){
  const slope=s>0?.757:.891
  const length=s>0?1.02:.695
  const strip=s>0?5:3
  const angle=Math.atan(s*slope)
  bar(espresso,0,3.156-length*slope*.5,-.503+s*length/2,4.11,.138,length*Math.hypot(1,slope),0,angle)
  for(let j=0;j<strip;j++)for(let i=-6;i<=6;i++){
   const u=i*.31,l=j*length/strip,delta=length/strip
   const v=(w:number,f:number,offset=0):Pt=>[u+w,3.249-(l+f)*slope+offset+.005*j+.004*sin(i*4+j),-.503+s*(l+f)]
   const rim:XY[]=[[-.154,0],[.154,0],[.154,delta-.022],[.106,delta+.031],[0,delta+.05],[-.106,delta+.031],[-.154,delta-.022]]
   const color=(i+j*2+90)%5===0?dark:roof
   for(let k=0;k<rim.length;k++){
    const [x,y]=rim[k]!,[a,b]=rim[(k+1)%rim.length]!
    g.tri(color,v(x,y),v(a,b),v(0,delta*.58,.038),.94+.1*cos(16*i+4*j))
    if(k>1&&k<6)g.quad(dark,v(x,y),v(a,b),v(a,b,-.063),v(x,y,-.063))
   }
  }
  for(const t of sides)bar(brass,t*2.023,3.234-length*slope*.5,-.503+s*length/2,.112,.12,length*Math.hypot(1,slope)+.074,0,angle)
 }
 bar(dark,0,3.266,-.51,4.089,.154,.188)
 bar(brass,0,3.349,-.51,4.107,.036,.109)
 // Brass hooks and loose pennants on a scalloped cord beneath the eave.
 for(let i=-6;i<=6;i++){
  const x=i*.3,y=2.334-.13*cos(PI*x/1.8)
  if(i!==6)beam(brass,x,y,x+.3,2.334-.13*cos(PI*(x+.3)/1.8),.559,.022)
  if(Math.abs(i)<3)continue
  g.cut(i%2?dark:roof,.581,.038,[[x-.112,y],[x+.112,y],[x+.105,y-.15],[x,y-.24],[x-.105,y-.15]])
  stud(i%3?gem:pale,x,y-.103,.609,.057,.068,.027)
 }
}
// A different ornament breaks the ridge line on every island. It can be
// seen from behind the counter as well as from the main island footpath.
export function finial(g:Tooling,id:IslandId,[dark,roof,gem,pale]:Tones){
 const {gem:stone,turn,bar,beam,star}=g
 const x=1.317,z=-.477
 const cut=(c:number,path:XY[],f=0)=>g.cut(c,z+f,.109,path.map(([u,v])=>[x+u,3.448+v]))
 turn(dark,x,3.278,z,.352,.131,.33,8)
 turn(brass,x,3.397,z,.338,.062,.281)
 if(id==='moon'){
  const arc:XY[]=[]
  for(let i=0;i<=17;i++){
   const a=.694+i*(PI*2-1.388)/17
   arc.push([.404*cos(a),.402+.404*sin(a)])
  }
  for(let i=0;i<=14;i++){
   const a=-1.051-i*(PI*2-2.102)/14
   arc.push([.168+.282*cos(a),.402+.299*sin(a)])
  }
  cut(pale,arc)
  star(gem,x+.176,3.858,z,.18,5)
 }else if(id==='squirrel'){
  turn(brass,x,3.456,z,.183,.276,.351,10)
  turn(gem,x,3.732,z,.351,.176,.314,10)
  turn(oak,x,3.892,z,.383,.101,.338,10)
  turn(honey,x,3.993,z,.337,.143,.117,10)
  beam(oak,x,4.109,x+.122,4.304,z,.104)
  stone(ivory,x-.122,3.762,z+.28,.048,.092,.037)
 }else if(id==='deep'){
  for(let i=-3;i<=3;i++){
   const t=i*.417
   const at=(a:number,r:number):XY=>[r*sin(a),r*cos(a)]
   cut(i%2?0xff886e:0xffcc9e,[[0,0],at(t-.22,.459),at(t,.537),at(t+.22,.459)])
  }
  turn(pale,x,3.461,z+.126,.118,.134,.201)
  turn(ivory,x,3.595,z+.126,.201,.158,.104)
  star(0xffffff,x-.089,3.636,z+.315,.064)
 }else if(id==='desert'){
  for(const y of [3.465,4.127])bar(brass,x,y,z,.707,.091,.281)
  for(const s of sides)bar(dark,x+s*.279,3.815,z,.047,.632,.062)
  turn(pale,x,3.51,z,.251,.292,.009,8)
  turn(gem,x,3.802,z,.009,.292,.239,8)
 }else if(id==='sky'){
  for(const s of sides)for(let j=0;j<3;j++){
   const p=j*.105
   cut(j%2?pale:0xffffff,[[0,.029+p],[s*.407,.11+p],[s*.56,.273+p],[0,.224+p]],j*.033)
  }
  cut(gem,[[-.019,.021],[.189,.434],[.06,.411],[.196,.791],[-.212,.32],[-.067,.336]],.177)
 }else if(id==='lava'){
  cut(gem,[[-.186,.008],[-.344,.173],[-.334,.556],[-.145,.316],[-.016,.621],[-.109,.906],[.195,.607],[.204,.364],[.336,.514],[.329,.182],[.183,.008]])
  cut(pale,[[-.155,0],[-.185,.243],[-.087,.156],[.052,.475],[.149,.223],[.109,0]],.093)
 }else{
  for(let i=-2;i<=2;i++){
   const c=i%2?gem:id==='ice'?pale:roof
   const d=Math.abs(i)
   const u=x+i*.084,h=.433-.116*d
   turn(c,u,3.451,z,.078,h,.116,5,i*.147)
   turn(c,u+i*.147,3.451+h,z,.116,.341-.061*d,0,5,i*.074)
  }
  if(id==='amazon')for(const s of sides)stone(0xff6350,x+s*.091,3.592,z+.137,.111,.125,.084)
 }
}
