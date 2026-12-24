import * as T from 'three'
import {landmarks,type Landmark} from '../world/theme-park.ts'
import {group,oval,shape} from './toys.ts'
import {cream,gold,sides,cut} from './transport.ts'
import {paint} from './park-island.ts'
import {red,rose,teal,navy,blue,purple,mint,sun,bar,gem,hoop,lathe,star,flag} from './park-craft.ts'

const {PI,sin,cos}=Math
const colors=[rose,teal,purple,blue]
function spoke(g:T.Group,index:number,count:number){
 const p=group(g)
 p.rotation.y=index*PI*2/count
 return p
}
function station(r:number,c:number){
 const g=new T.Group()
 lathe(g,c,[[r,-.12],[r,.16],[r-.14,.23],[0,.23]],48)
 hoop(g,gold,0,.215,0,r-.19,.086).rotation.x=PI/2
 // Painted enamel rim, inset stone border, and riveted decoration within the old footprint.
 hoop(g,navy,0,.085,0,r-.035,.065).rotation.x=PI/2
 hoop(g,cream,0,.231,0,r-.94,.047).rotation.x=PI/2
 for(let i=0;i<48;i++){
  const p=spoke(g,i,48)
  bar(p,i%3===0?gold:cream,0,.136,r-.028,.13,.072,.063)
 }
 for(let i=0;i<24;i++){
  const p=spoke(g,i,24)
  bar(p,i%2?cream:gold,0,.236,r-.62,.411,.013,.41).rotation.y=PI/4
 }
 for(const side of sides){
  const p=group(g,side*1.53,0,r+.03)
  bar(p,navy,0,.59,0,.212,1.32,.21)
  gem(p,gold,0,1.28,0,.2)
  flag(p,0,1.88,0,c)
 }
 for(let i=0;i<2;i++)bar(g,i?gold:cream,0,.032+i*.058,r+.295-i*.282,2.85,.202,.32)
 return g
}
// The avatar sits at 65% scale, with its hip .26 above the seat origin.
function chair(g:T.Group,c:number){
 bar(g,navy,0,.124,0,.85,.167,.65)
 bar(g,c,0,.221,0,.806,.086,.56)
 // Bowed back shell and a contrasting plush inset, with curved headrest.
 cut(g,c,[[-.435,.15],[.435,.15],[.435,.52],[.32,.69],[-.32,.69],[-.435,.52]],.15,.032,0,0,-.31)
 oval(g,cream,0,.48,-.216,.315,.144,.075)
 bar(g,navy,0,.194,-.19,.78,.072,.1)
 bar(g,sun,0,.472,.307,.814,.057,.062)
 for(const s of sides){
  bar(g,navy,.342*s,.336,.306,.044,.305,.037)
  bar(g,navy,.24*s,.471,.307,.126,.071,.079)
  bar(g,navy,.273*s,.029,.222,.219,.054,.269)
 }
}
function tower(root:T.Group,r:number){
 const steel=station(r-.21,red),lift=group(root),deck=new T.Group()
 for(const s of sides)for(const v of sides){
  bar(steel,red,.969*s,9.29,.969*v,.24,18.2,.24)
  bar(steel,gold,1.11*s,9.29,.969*v,.071,18.2,.105)
 }
 for(let i=0;i<4;i++){
  const p=spoke(steel,i,4)
  for(let j=0;j<9;j++){
   bar(p,cream,0,1.27+j*2,.97,.146,2.71,.116).rotation.z=j%2?.77:-.77
   bar(p,navy,0,2.25+j*2,.97,2.02,.129,.138)
   gem(p,sun,.985,2.25+j*2,1.13,.112)
  }
 }
 lathe(steel,navy,[[0,18.25],[2.46,18.25],[2.443,18.82],[2.23,19.17],[1.96,19.41],[0,19.41]],38)
 for(let i=0;i<12;i++){
  const crown=spoke(steel,i,12)
  bar(crown,red,0,18.57,2.35,.27,.45,.17)
  gem(crown,sun,0,18.57,2.463,.112)
 }
 lathe(steel,red,[[.001,19.37],[1.83,19.37],[1.60,19.62],[.78,19.96],[.14,20.13]],28)
 gem(steel,gold,0,20.23,0,.197)
 for(const y of [18.32,18.81])hoop(steel,gold,0,y,0,2.44,.08).rotation.x=PI/2
 for(let i=0;i<4;i++)star(spoke(steel,i,4),0,20.15,.31,1.354)
 root.add(paint(steel,'tower-mast'))
 lathe(deck,red,[[1.58,.57],[1.58,-.13],[3.25,-.13],[3.28,.025],[1.79,.025],[1.79,.57],[1.58,.57]],32)
 hoop(deck,gold,0,.018,0,3.24,.053).rotation.x=PI/2
 const seats=[-.5,.5,-1.5,1.5].map((n,i)=>{
  const p=spoke(deck,n,10),mount=spoke(lift,n,10)
  chair(group(p,0,.018,2.49),colors[i]!)
  return group(mount,0,.018,2.49)
 })
 lift.add(paint(deck,'tower-gondola'))
 return {seats,tick(t:number){
  const u=t%13,free=Math.max(0,u-8)
  // 1.55 s of free fall, followed by a short magnetic brake section.
  const braking=Math.max(0,free-1.55)
  const h=free<1.55?14.9*T.MathUtils.smoothstep(u,.38,6.7)-4.905*free*free:
   braking<.41?(14.9-4.905*1.55**2)*(1-braking/.41)**2:0
  lift.position.y=.44+h
 }}
}
function cups(root:T.Group,r:number){
 const base=station(r-.21,purple),plate=new T.Group(),rotor=group(root)
 root.add(paint(base,'cups-plaza'))
 lathe(plate,mint,[[6,.23],[6,.34],[5.8,.39],[0,.39]],40)
 for(let i=0;i<16;i++){
  const p=spoke(plate,i,16)
  star(p,0,.396,5.53,.343,i%2?cream:sun).rotation.x=-PI/2
 }
 lathe(plate,rose,[[1.44,.39],[1.6,.51],[.903,.68],[1.382,1.42],[1.46,2.09],[.856,2.84],[.864,3.09],[0,3.09]],24)
 hoop(plate,gold,-1.45,1.99,0,.725,.151)
 for(let k=0;k<10;k++){
  const panel=spoke(plate,k,10)
  star(panel,0,1.75,1.435,.153,cream)
  bar(panel,gold,0,1.30,1.35,.095,.21,.038).rotation.z=.33
 }
 hoop(plate,cream,0,1.4,0,1.36,.047).rotation.x=PI/2
 hoop(plate,gold,0,2.15,0,1.412,.043).rotation.x=PI/2
 const spout=group(plate,1,1.488)
 spout.rotation.z=-.75
 lathe(spout,cream,[[.479,0],[.319,.97],[.384,1.84],[.235,1.84],[.221,1.5]])
 for(const y of [.855,2.767,3.079])hoop(plate,gold,0,y,0,y<1?1.073:.914,.063).rotation.x=PI/2
 gem(plate,gold,0,3.27,0,.302)
 rotor.add(paint(plate,'cups-teapot'))
 const seats=colors.map((c,i)=>{
  const stand=group(spoke(rotor,i,4),0,.397,3.93),cup=new T.Group()
  lathe(cup,cream,[[1.485,0],[1.498,.069],[1.075,.044],[0,.044]],28)
  lathe(cup,c,[[.559,.044],[.787,.181],[.941,.465],[.984,.725],[.889,.725],[.715,.256],[0,.256]],24)
  hoop(cup,gold,0,.71,0,.951,.052).rotation.x=PI/2
  hoop(cup,c,1.101,.443,0,.301,.083)
  for(let k=0;k<8;k++){
   const shell=spoke(cup,k,8)
   star(shell,0,.472,.926,.147,cream).rotation.x=.314
   bar(shell,gold,0,.26,.841,.095,.09,.065)
  }
  hoop(cup,cream,0,.61,0,.957,.032).rotation.x=PI/2
  hoop(cup,gold,0,.145,0,.729,.031).rotation.x=PI/2
  chair(group(cup,0,.257),c)
  stand.add(paint(cup,'porcelain-cup'))
  return group(stand,0,.257)
 })
 return {seats,tick(t:number){
  rotor.rotation.y=.467*t
  seats.forEach((s,i)=>s.parent!.rotation.y=(i%2?-1:1)*((1.05+i*.236)*t+.27*sin(1.46*t)))
 }}
}
function swing(root:T.Group,r:number){
 const support=station(r-.21,teal),roof=new T.Group(),rotor=group(root,0,5.84)
 lathe(support,teal,[[1.77,.226],[1.7,.715],[.713,1.165],[.498,5.127],[.969,5.86]],16)
 for(let i=0;i<11;i++)hoop(support,i%2?gold:cream,0,1.19+i*.364,0,.708-.019*i,.044).rotation.x=PI/2
 root.add(paint(support,'swing-column'))
 for(let i=0;i<12;i++){
  lathe(roof,i%2?blue:cream,[[0,0],[3.881,0],[3.902,.529],[3.35,.75],[2.671,1],[1.72,1.38],[.56,2.016],[0,2.366]],5,i*PI/6,PI/6)
  const p=spoke(roof,i,12)
  star(p,0,.264,3.881,.261)
  gem(p,gold,0,-.048,3.862,.131)
  cut(p,i%2?blue:cream,[[-.96,0],[.96,0],[.8,-.2],[.54,-.35],[0,-.45],[-.54,-.35],[-.8,-.2]],.09,.012,0,0,3.835)
  gem(p,gold,0,-.39,3.89,.078)
 }
 hoop(roof,gold,0,.512,0,3.89,.104).rotation.x=PI/2
 flag(roof,0,2.98,0,rose)
 rotor.add(paint(roof,'swing-canopy'))
 const pair=new T.Group()
 for(const s of sides){
  bar(pair,navy,s*.473,-2.36,0,.039,4.748,.036)
  for(let j=0;j<12;j++){
   const link=shape(pair,new T.TorusGeometry(.056,.012,5,12),gold,s*.473,-.16-j*.396,0,.72,1.75,.75)
   link.rotation.y=j%2?PI/2:0
  }
 }
 const ropes=paint(pair,'swing-chains')
 const swings=Array.from({length:6},(_,i)=>{
  const pivot=group(spoke(rotor,i,6),0,0,3.342),seat=group(pivot,0,-5.084)
  pivot.add(ropes.clone())
  const chairFrame=new T.Group(),c=colors[i%4]!
  chair(chairFrame,c)
  for(const s of sides){
   bar(chairFrame,c,s*.457,.233,0,.108,.41,.56)
   gem(chairFrame,gold,s*.473,.407,0,.079)
  }
  seat.add(paint(chairFrame,'swing-basket'))
  return {seat,pivot}
 })
 return {seats:[0,1,5,3].map(i=>swings[i]!.seat),tick(t:number){
  const cycle=t*.553
  rotor.rotation.y=1.14*t-1.357*sin(cycle)
  const omega=1.14-.75*cos(cycle)
  // Solve tan(a) = w²r/g with the radius of the tilted chair.
  let angle=.5
  for(let i=0;i<4;i++)angle=Math.atan(omega**2*(3.342+4.677*sin(angle))/9.81)
  swings.forEach(({pivot,seat},i)=>{
   pivot.rotation.x=-angle-.021*sin(3*t+i)
   seat.rotation.x=-pivot.rotation.x
   // The hinge is on the upper rim, .407 above the seat.
   seat.position.y=-4.677-.407*cos(pivot.rotation.x)
   seat.position.z=.407*sin(pivot.rotation.x)
  })
 }}
}
function attraction(scene:T.Scene,r:Landmark){
 const root=group(scene,r.x,0,r.z)
 root.name='park-'+r.kind
 const {seats,tick}=({tower,cups,swing})[r.kind](root,r.radius)
 for(const seat of seats)seat.name='ride-seat'
 tick(0)
 return {root,seats,tick,seat:seats[0]!}
}
export function parkFrontier(scene:T.Scene){
 const rides=new Map<number,ReturnType<typeof attraction>>()
 for(const r of landmarks)rides.set(r.site,attraction(scene,r))
 function tick(t:number,active:number,elapsed:number,walk?:{x:number,z:number}){
  for(const r of landmarks){
   const ride=rides.get(r.site)!
   const behind=walk&&walk.z<r.z&&r.z-walk.z<r.radius+13&&Math.abs(walk.x-r.x)<r.radius+.43
   ride.root.visible=active===r.site||!behind
   if(ride.root.visible)ride.tick(active===r.site?elapsed:t)
  }
 }
 return {get:(site:number)=>rides.get(site),tick}
}
