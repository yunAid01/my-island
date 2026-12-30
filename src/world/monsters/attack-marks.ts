import type {IslandId} from '../land/islands.ts'

type Point={x:number,z:number}
export const threats={
 lava:'화룡의 숨결',sky:'번개 십자',ice:'서리 결정',amazon:'가시꽃',deep:'너울 파도',desert:'모래 칼날',squirrel:'도토리 충격파',moon:'별똥별'
} as const
export const tiers={
 하:{life:9,endurance:[4,6,10],pace:.81,windup:1.32,span:.9},
 중:{life:6,endurance:[6,8,14],pace:1,windup:1,span:1},
 상:{life:5,endurance:[8,12,18],pace:1.22,windup:.8,span:1.13}
} as const
export type Level=keyof typeof tiers
const {PI,abs,cos,sin,pow,max}=Math
const turn=2*PI
export const samples=120
// Polar outlines are star-shaped about the locked target. The renderer
// triangulates these exact vertices, including the valleys between rays.
function contour(id:IslandId,a:number){
 const x=cos(a),z=sin(a)
 switch(id){
  case 'lava':return .67+.86*pow(max(0,x),1.3)*(.76+.24*cos(10*a))
  case 'sky':return .59+.98*pow(cos(2*a),12)
  case 'ice':return .69+.69*pow(cos(3*a),10)+.13*pow(cos(9*a),8)
  case 'amazon':return .73+.48*pow(.5+.5*cos(5*a),.6)
  case 'deep':return .72+.25*pow(cos(a*1.5),2)+.42*pow(z,4)
  case 'desert':return 1/(.59*abs(x)+1.42*abs(z))
  case 'squirrel':return .95+.19*x+.15*cos(3*a)-.08*cos(6*a)
  case 'moon':return .69+.84*pow(1-abs(sin(2.5*a)),1.25)
 }
}
export function attackMark(id:IslandId,target:Point,foe:Point,radius:number){
 const phase=Math.atan2(target.z-foe.z,target.x-foe.x)
 const edge=Array.from({length:samples},(_,i)=>{
  const a=turn*i/samples,r=radius*contour(id,a-phase)
  return {x:r*cos(a),z:r*sin(a)}
 })
 return {x:target.x,z:target.z,edge}
}
export type AttackMark=ReturnType<typeof attackMark>
export function inMark(zone:AttackMark,p:Point){
 const x=p.x-zone.x,z=p.z-zone.z
 // Adjacent rays bracket the player. Compare to the intervening segment.
 const i=Math.floor((Math.atan2(z,x)+turn)*samples/turn)%samples
 const a=zone.edge[i]!,b=zone.edge[(i+1)%samples]!
 return (b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x)>=0
}
