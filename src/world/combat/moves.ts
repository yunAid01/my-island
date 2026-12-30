import type {Weapon} from '../forge/equipment.ts'
import {contact} from './beat.ts'

/** One key of a move. Angles are radians in the fighter's own space: the blade
 *  points along +z, `pitch` lowers it and `yaw` turns it to the fighter's left. */
export type Key={t:number,pitch:number,yaw:number,roll?:number,lean?:number,twist?:number,tilt?:number,dip?:number,shift?:number,
 arm?:readonly [number,number],off?:readonly [number,number],spin?:number,hop?:number}
export type Move={id:string,name:string,weapon:Weapon,both:boolean,shove:number,lift:number,keys:readonly [Key,Key,Key,Key]}
const tau=Math.PI*2,c=contact
// Each row: the wind-up, the bite, the follow-through and the last held pose.
// `shove` and `lift` say where the blow sends whoever it hits: across and up.
export const moves:readonly Move[]=[
 {id:'crosscut',name:'가로베기',weapon:'sword',both:false,shove:.7,lift:.1,keys:[
  {t:.13,pitch:-.35,yaw:-1.75,lean:-.06,twist:-.62,tilt:.08,arm:[-1.19,-1.35],off:[-1.1,.5]},
  {t:c,pitch:.12,yaw:0,lean:.16,twist:.12,tilt:-.05,dip:.05,shift:.1,arm:[-1.25,-.12],off:[.35,.8]},
  {t:.38,pitch:.3,yaw:1.5,lean:.12,twist:.72,tilt:-.1,dip:.05,shift:.08,arm:[-1.19,.75],off:[.6,.7]},
  {t:.5,pitch:.34,yaw:1.62,lean:.09,twist:.66,tilt:-.08,dip:.03,arm:[-1.14,.72],off:[.45,.6]}]},
 {id:'backhand',name:'되돌려 베기',weapon:'sword',both:false,shove:-.7,lift:.35,keys:[
  {t:.13,pitch:.4,yaw:1.5,lean:.14,twist:.7,tilt:-.1,dip:.09,arm:[-1.09,.8],off:[.4,.4]},
  {t:c,pitch:-.02,yaw:0,lean:.05,twist:0,tilt:.04,dip:.02,shift:.1,arm:[-1.28,-.1],off:[-.5,.9]},
  {t:.38,pitch:-.72,yaw:-1.5,lean:-.1,twist:-.66,tilt:.12,shift:.05,arm:[-1.36,-1.25],off:[-1.1,.9]},
  {t:.5,pitch:-.78,yaw:-1.58,lean:-.08,twist:-.6,tilt:.1,arm:[-1.32,-1.25],off:[-.9,.7]}]},
 {id:'cleave',name:'뛰어 내려찍기',weapon:'sword',both:true,shove:0,lift:-.6,keys:[
  {t:.15,pitch:-1.15,yaw:-1.2,lean:-.2,twist:-.6,arm:[-2.2,-1.25],off:[-2.1,.1],hop:.42},
  {t:c,pitch:.2,yaw:.02,lean:.36,twist:.04,dip:.12,shift:.12,arm:[-1.22,-.08],off:[-1.42,-.2],hop:.04},
  {t:.36,pitch:.5,yaw:.1,lean:.42,twist:.1,dip:.17,shift:.12,arm:[-1.02,-.02],off:[-1,-.2]},
  {t:.52,pitch:.48,yaw:.1,lean:.34,twist:.08,dip:.14,shift:.08,arm:[-1.00,-.05],off:[-.8,-.1]}]},
 {id:'whirl',name:'회오리 베기',weapon:'sword',both:false,shove:1.1,lift:.2,keys:[
  {t:.1,pitch:.02,yaw:-1.5,lean:.04,twist:-.5,dip:.1,arm:[-1.16,-1.3],off:[-.6,1.1],spin:-.35},
  {t:c,pitch:.1,yaw:-.02,lean:.1,twist:.35,shift:.08,arm:[-1.25,-.5],off:[-.3,1.35],spin:tau,hop:.16},
  {t:.37,pitch:.22,yaw:1.15,lean:.1,twist:.55,dip:.12,arm:[-1.19,.45],off:[.2,1.25],spin:tau},
  {t:.5,pitch:.26,yaw:1.3,lean:.08,twist:.5,dip:.08,arm:[-1.14,.5],off:[.2,1],spin:tau}]},
 {id:'lunge',name:'파고들어 찌르기',weapon:'sword',both:false,shove:0,lift:.08,keys:[
  {t:.14,pitch:-.06,yaw:-.3,lean:-.1,twist:-.8,dip:.12,shift:-.16,arm:[-0.55,-.6],off:[-1.45,.1]},
  {t:c,pitch:.02,yaw:.02,lean:.3,twist:.42,dip:.13,shift:.24,arm:[-1.35,.12],off:[.85,.5]},
  {t:.33,pitch:.02,yaw:.03,lean:.32,twist:.46,dip:.14,shift:.25,arm:[-1.35,.12],off:[.9,.5]},
  {t:.46,pitch:-.3,yaw:-.35,lean:.05,twist:-.1,dip:.05,shift:.02,arm:[-1.12,-.4],off:[.1,.5]}]},

 {id:'jab',name:'곧은 찌르기',weapon:'spear',both:true,shove:0,lift:.06,keys:[
  {t:.14,pitch:-.03,yaw:.16,lean:-.08,twist:-.72,dip:.08,shift:-.18,arm:[-0.50,-.35],off:[-1.4,-.1]},
  {t:c,pitch:.02,yaw:.03,lean:.24,twist:.34,dip:.1,shift:.2,arm:[-1.28,.1],off:[-1.1,0]},
  {t:.32,pitch:.02,yaw:.03,lean:.25,twist:.36,dip:.1,shift:.2,arm:[-1.28,.1],off:[-1.1,0]},
  {t:.47,pitch:-.12,yaw:.06,lean:0,twist:-.3,dip:.04,shift:-.05,arm:[-0.95,-.3],off:[-1.1,0]}]},
 {id:'reap',name:'크게 쓸기',weapon:'spear',both:true,shove:1,lift:.12,keys:[
  {t:.13,pitch:.05,yaw:-1.55,lean:.04,twist:-.75,tilt:.06,dip:.08,arm:[-1.07,-.95],off:[-1.4,-.6]},
  {t:c,pitch:.1,yaw:0,lean:.14,twist:.1,dip:.12,shift:.1,arm:[-1.19,-.1],off:[-1.3,.1]},
  {t:.38,pitch:.16,yaw:1.35,lean:.1,twist:.75,tilt:-.06,dip:.1,arm:[-1.14,.7],off:[-.7,.9]},
  {t:.5,pitch:.18,yaw:1.45,lean:.08,twist:.68,dip:.07,arm:[-1.12,.65],off:[-.6,.8]}]},
 {id:'topple',name:'높이 내려치기',weapon:'spear',both:true,shove:0,lift:-.55,keys:[
  {t:.15,pitch:-1.3,yaw:-.75,lean:-.16,twist:-.5,arm:[-1.85,-1.15],off:[-2,.1],hop:.3},
  {t:c,pitch:.14,yaw:.02,lean:.3,twist:.06,dip:.12,shift:.1,arm:[-1.21,-.05],off:[-1.3,0],hop:.03},
  {t:.35,pitch:.4,yaw:.05,lean:.36,twist:.1,dip:.16,shift:.1,arm:[-1.05,-.02],off:[-1,0]},
  {t:.5,pitch:.38,yaw:.05,lean:.3,twist:.08,dip:.13,shift:.06,arm:[-1.00,-.05],off:[-.9,0]}]},
 {id:'hoist',name:'걷어 올리기',weapon:'spear',both:true,shove:.15,lift:1,keys:[
  {t:.14,pitch:.5,yaw:-.45,lean:.26,twist:-.45,dip:.17,arm:[-0.70,-.55],off:[-1.2,-.2]},
  {t:c,pitch:.08,yaw:.02,lean:.12,twist:.08,dip:.08,shift:.14,arm:[-1.21,-.05],off:[-1.3,0]},
  {t:.36,pitch:-.95,yaw:.42,lean:-.18,twist:.35,shift:.08,arm:[-2.10,-.35],off:[-1.9,.5],hop:.14},
  {t:.5,pitch:-.95,yaw:.42,lean:-.12,twist:.3,arm:[-1.90,-.35],off:[-1.6,.5]}]},
 {id:'pinwheel',name:'바람개비 창',weapon:'spear',both:false,shove:1.2,lift:.25,keys:[
  {t:.09,pitch:.02,yaw:-1.35,lean:.06,twist:-.45,dip:.12,arm:[-1.12,-1],off:[-.7,1.1],spin:-.3},
  {t:c,pitch:.08,yaw:-.02,lean:.1,twist:.3,shift:.08,arm:[-1.21,-.45],off:[-.3,1.3],spin:tau,hop:.2},
  {t:.37,pitch:.18,yaw:1.05,lean:.1,twist:.5,dip:.12,arm:[-1.16,.4],off:[.1,1.2],spin:tau},
  {t:.5,pitch:.22,yaw:1.2,lean:.07,twist:.45,dip:.08,arm:[-1.12,.45],off:[.1,1],spin:tau}]}
]
export const movesOf=(weapon:Weapon)=>moves.filter(m=>m.weapon===weapon)
/** Which move follows: a quick second press goes on with the set, and a pause starts at a fresh place. */
export function nextMove(weapon:Weapon,last:{index:number,at:number}|undefined,now:number){
 const count=movesOf(weapon).length
 return last&&now-last.at<30?(last.index+1)%count:0
}
