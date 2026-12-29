import * as T from 'three'
import type {DesignerOutfit} from '../../../world/designer-clothes.ts'
import type {Team,TeamPattern} from '../../../world/lck-clothes.ts'
import {cord,lid,panel,plain,type Shell,type Spot} from './surface.ts'
import {print,sliced} from './t1-mark.ts'
import {teamMarks} from './team-marks.ts'

// Patterns of the team kits, drafted on the shell of the shared shirt.
const turn=Math.PI/180,{lerp}=T.MathUtils,round=2*Math.PI
type Edge=(u:number)=>Spot
const sides=[-1,1] as const
// A panel on one side of the body, facing out on both.
const face=(p:T.Group,s:Shell,color:number,k:number,near:Edge,far:Edge,nu:number,nv:number,lift:number)=>{
 const on=(edge:Edge):Edge=>u=>{const [a,y]=edge(u);return [a*k*turn,y]}
 return k>0?panel(p,s,color,on(near),on(far),nu,nv,lift):panel(p,s,color,on(far),on(near),nu,nv,lift)
}
const band=(p:T.Group,s:Shell,color:number,low:number,high:number,lift:number)=>
 panel(p,s,color,u=>[0,lerp(low,high,u)],u=>[round,lerp(low,high,u)],2,40,lift)
const patterns:Record<TeamPattern,(p:T.Group,s:Shell,o:DesignerOutfit)=>void>={
 // Three slashes on each side, pointed at both ends.
 claw:(p,s,o)=>sides.forEach(k=>[0,1,2].forEach(i=>{
  const line=(e:number):Edge=>u=>[40+i*17+26*u+e*(5.2*Math.sin(Math.PI*u)+.3),lerp(.35+.02*i,.56+.02*i,u)]
  face(p,s,o.trim,k,line(-1),line(1),10,2,.006)
 })),
 rugby:(p,s,o)=>{band(p,s,o.trim,.425,.475,.006);band(p,s,0xf6f4f2,.495,.51,.006)},
 hem:(p,s,o)=>{band(p,s,o.trim,.335,.415,.006);band(p,s,0x252328,.43,.442,.006)},
 side:(p,s,o)=>sides.forEach(k=>{
  face(p,s,0x252328,k,u=>[74,lerp(.33,.70,u)],u=>[106,lerp(.33,.70,u)],10,5,.006)
  face(p,s,o.trim,k,u=>[62+6*u,lerp(.33,.70,u)],u=>[74,lerp(.33,.70,u)],10,2,.007)
 }),
 pulse:(p,s,o)=>{cord(p,s,o.trim,.0115,([[-88,.47],[-34,.47],[-24,.53],[-10,.38],[4,.56],[15,.43],[22,.47],[88,.47]] as const).map(([a,y])=>[a*turn,y] as Spot),5)},
 // A pair of pricked ears below each shoulder and a bright hem.
 ears:(p,s,o)=>{
  band(p,s,o.trim,.335,.365,.006)
  sides.forEach(k=>[56,84].forEach(a=>face(p,s,o.trim,k,u=>[a-12*(1-u),lerp(.42,.56,u)],u=>[a+12*(1-u),lerp(.42,.56,u)],8,3,.006)))
 },
 sash:(p,s,o)=>{for(const [shift,wide,color] of [[0,.075,o.trim],[.10,.018,0xf6f4f2]] as const){
  const y=(a:number)=>.44+.075*Math.sin(a+.35)+shift-.05
  panel(p,s,color,u=>[u*round,y(u*round)+wide],u=>[u*round,y(u*round)],44,2,.006)
 }},
 scales:(p,s,o)=>[0,1].forEach(row=>{for(let i=0;i<18;i++){
  const c=(i+row/2)*round/18,h=row?.065:.085,y=.335+row*.07,half=(u:number)=>round/36*(1-u)**.75
  panel(p,s,row?o.trim:o.team!.shoulder,u=>[c-half(u),y+h*u],u=>[c+half(u),y+h*u],6,3,row?.006:.009)
 }}),
 pinstripe:(p,s,o)=>sides.forEach(k=>[30,46,62,78,94].forEach(a=>face(p,s,o.trim,k,u=>[a,lerp(.33,.56+.0012*a,u)],u=>[a+3.4,lerp(.33,.56+.0012*a,u)],8,1,.006)))
}
// Worn on the left chest like the T1 mark; tall marks are drawn narrower.
const marks:Record<string,readonly [width:number,y:number]>={GEN:[.21,.655],HLE:[.25,.665],DK:[.235,.665],KT:[.22,.655],NS:[.185,.655],BFX:[.205,.655],DNS:[.115,.672],KRX:[.18,.655],BRO:[.195,.655]}
const points=(flat:readonly number[])=>Array.from({length:flat.length/2},(_,i)=>[flat[2*i]!,flat[2*i+1]!] as const)
export function teamShirt(p:T.Group,s:Shell,o:DesignerOutfit,team:Team){
 plain(p,s,o.color,16)
 for(const k of sides){
  if(team.shoulder!==o.color)face(p,s,team.shoulder,k,u=>[58,lerp(.70,.90,u)],u=>[118,lerp(.70,.90,u)],8,5,.007)
  cord(p,s,o.trim,.0085,[[26,.895],[44,.80],[66,.70]].map(([a,y])=>[a!*k*turn,y!] as Spot))
 }
 lid(p,s,o.color);patterns[team.pattern](p,s,o)
 const [width,y]=marks[team.code]!
 teamMarks[team.code]!.forEach(([color,shapes],i)=>print(p,s,sliced(shapes.map(drawn=>drawn.map(points))),color||team.ink,.17,y,width,.007+.0022*i))
}
