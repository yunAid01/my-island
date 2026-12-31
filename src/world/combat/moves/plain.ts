import {c,set,tau} from './key.ts'
// Each row: the wind-up, the bite, the follow-through and the last held pose.
// `shove` and `lift` say where the blow sends whoever it hits: across and up.
export const plainSword=set('sword','sword',[
 {id:'crosscut',name:'가로베기',both:false,shove:.7,lift:.1,keys:[
  {t:.13,pitch:-.35,yaw:-1.75,lean:-.06,twist:-.62,tilt:.08,arm:[-1.19,-1.35],off:[-1.1,.5],press:.06},
  {t:c,pitch:.12,yaw:0,lean:.16,twist:.12,tilt:-.05,dip:.05,shift:.1,arm:[-1.25,-.12],off:[.35,.8]},
  {t:.42,pitch:.3,yaw:1.5,lean:.12,twist:.72,tilt:-.1,dip:.05,shift:.08,arm:[-1.19,.75],off:[.6,.7]},
  {t:.7,pitch:.4,yaw:1.66,lean:.07,twist:.6,tilt:-.07,dip:.03,arm:[-1.1,.7],off:[.4,.6]}]},
 {id:'backhand',name:'되돌려 베기',both:false,shove:-.7,lift:.35,keys:[
  {t:.13,pitch:.4,yaw:1.6,lean:.14,twist:.76,tilt:-.1,dip:.1,arm:[-1.09,.8],off:[.4,.4],press:.07},
  {t:c,pitch:-.02,yaw:0,lean:.05,twist:0,tilt:.04,dip:.02,shift:.1,arm:[-1.28,-.1],off:[-.5,.9]},
  {t:.42,pitch:-.72,yaw:-1.5,lean:-.1,twist:-.66,tilt:.12,shift:.05,arm:[-1.36,-1.25],off:[-1.1,.9]},
  {t:.7,pitch:-.85,yaw:-1.62,lean:-.07,twist:-.55,tilt:.09,arm:[-1.32,-1.25],off:[-.8,.7]}]},
 {id:'cleave',name:'뛰어 내려찍기',both:true,shove:0,lift:-.6,keys:[
  {t:.15,pitch:-1.15,yaw:-1.35,roll:1.2,lean:-.2,twist:-.6,arm:[-2.2,-1.25],off:[-2.1,.1],hop:.42,press:-.07},
  {t:c,pitch:.2,yaw:.02,roll:1.57,lean:.36,twist:.04,dip:.12,shift:.12,arm:[-1.22,-.08],off:[-1.42,-.2],hop:.04},
  {t:.37,pitch:.5,yaw:.1,roll:1.57,lean:.42,twist:.1,dip:.17,shift:.12,arm:[-1.02,-.02],off:[-1,-.2],press:.12},
  {t:.72,pitch:.46,yaw:.1,roll:1.57,lean:.3,twist:.08,dip:.12,shift:.08,arm:[-1,-.05],off:[-.8,-.1]}]},
 {id:'rise',name:'별빛 올려베기',both:false,shove:-.25,lift:.95,keys:[
  {t:.13,pitch:.6,yaw:-1.1,roll:-1.1,lean:.26,twist:-.6,dip:.17,arm:[-.7,-.9],off:[-.9,.5],press:.1},
  {t:c,pitch:.06,yaw:-.06,roll:-1.3,lean:.08,twist:.02,shift:.12,arm:[-1.26,-.12],off:[.1,.9],hop:.06},
  {t:.42,pitch:-1.1,yaw:.75,roll:-1.2,lean:-.16,twist:.5,arm:[-1.95,.2],off:[.7,1],hop:.26,press:-.06},
  {t:.58,pitch:-0.85,yaw:1.05,roll:-1.1,lean:.02,twist:.48,dip:.06,arm:[-1.7,.3],off:[.5,.8],press:.08},
  {t:.72,pitch:-.8,yaw:.9,roll:-.8,lean:.02,twist:.4,arm:[-1.55,.3],off:[.35,.6]}]},
 {id:'whirl',name:'회오리 베기',both:false,shove:1.1,lift:.2,keys:[
  {t:.1,pitch:.02,yaw:-1.5,lean:.04,twist:-.5,dip:.1,arm:[-1.16,-1.3],off:[-.6,1.1],spin:-.35,press:.08},
  {t:c,pitch:.1,yaw:-.02,lean:.1,twist:.35,shift:.08,arm:[-1.25,-.5],off:[-.3,1.35],hop:.1},
  {t:.6,pitch:.16,yaw:.5,lean:.08,twist:.4,dip:.04,arm:[-1.2,.1],off:[-.2,1.4],spin:tau,hop:.05,cut:true},
  {t:.74,pitch:.26,yaw:1.2,lean:.08,twist:.5,dip:.1,arm:[-1.14,.5],off:[.2,1],spin:tau,press:.05}]},
 {id:'lunge',name:'파고들어 찌르기',both:false,shove:0,lift:.08,keys:[
  {t:.14,pitch:-.06,yaw:-.3,lean:-.1,twist:-.8,dip:.12,shift:-.16,arm:[-.55,-.6],off:[-1.45,.1],press:.07},
  {t:c,pitch:.02,yaw:.02,lean:.3,twist:.42,dip:.13,shift:.24,arm:[-1.35,.12],off:[.85,.5]},
  {t:.44,pitch:.02,yaw:.03,lean:.33,twist:.48,dip:.15,shift:.26,arm:[-1.35,.12],off:[.95,.5]},
  {t:.72,pitch:-.3,yaw:-.35,lean:.06,twist:-.1,dip:.05,shift:.04,arm:[-1.12,-.4],off:[.1,.5]}]}
])
export const plainSpear=set('spear','spear',[
 {id:'jab',name:'곧은 찌르기',both:true,shove:0,lift:.06,keys:[
  {t:.14,pitch:-.03,yaw:.16,lean:-.08,twist:-.72,dip:.08,shift:-.18,arm:[-.5,-.35],off:[-1.4,-.1],press:.05},
  {t:c,pitch:.02,yaw:.03,lean:.24,twist:.34,dip:.1,shift:.2,arm:[-1.28,.1],off:[-1.1,0]},
  {t:.4,pitch:.02,yaw:.03,lean:.27,twist:.38,dip:.11,shift:.21,arm:[-1.28,.1],off:[-1.1,0]},
  {t:.7,pitch:-.12,yaw:.06,lean:0,twist:-.3,dip:.04,shift:-.05,arm:[-.95,-.3],off:[-1.1,0]}]},
 {id:'reap',name:'크게 쓸기',both:true,shove:1,lift:.12,keys:[
  {t:.13,pitch:.05,yaw:-1.55,lean:.04,twist:-.75,tilt:.06,dip:.08,arm:[-1.07,-.95],off:[-1.4,-.6],press:.06},
  {t:c,pitch:.1,yaw:0,lean:.14,twist:.1,dip:.12,shift:.1,arm:[-1.19,-.1],off:[-1.3,.1]},
  {t:.42,pitch:.16,yaw:1.35,lean:.1,twist:.75,tilt:-.06,dip:.1,arm:[-1.14,.7],off:[-.7,.9]},
  {t:.7,pitch:.2,yaw:1.5,lean:.06,twist:.64,dip:.06,arm:[-1.1,.65],off:[-.6,.8]}]},
 {id:'double',name:'물결 두 번 찌르기',both:true,shove:.2,lift:.15,keys:[
  {t:.13,pitch:.16,yaw:.1,lean:-.04,twist:-.66,dip:.14,shift:-.14,arm:[-.5,-.3],off:[-1.2,0],press:.08},
  {t:c,pitch:.06,yaw:.02,lean:.2,twist:.3,dip:.12,shift:.16,arm:[-1.24,.08],off:[-1.1,0]},
  {t:.4,pitch:-.1,yaw:.1,lean:-.02,twist:-.45,dip:.05,shift:-.08,arm:[-.7,-.3],off:[-1.2,0]},
  {t:.52,pitch:-.16,yaw:.02,lean:.24,twist:.4,dip:.06,shift:.24,arm:[-1.42,.1],off:[-1.3,0],cut:true},
  {t:.74,pitch:-.14,yaw:.05,lean:.08,twist:.05,dip:.03,shift:.06,arm:[-1.15,-.1],off:[-1.1,0]}]},
 {id:'topple',name:'높이 내려치기',both:true,shove:0,lift:-.55,keys:[
  {t:.15,pitch:-1.1,yaw:-1.0,lean:-.16,twist:-.5,arm:[-1.85,-1.15],off:[-2,.1],hop:.3,press:-.06},
  {t:c,pitch:.14,yaw:.02,lean:.3,twist:.06,dip:.12,shift:.1,arm:[-1.21,-.05],off:[-1.3,0],hop:.03},
  {t:.37,pitch:.4,yaw:.05,lean:.36,twist:.1,dip:.16,shift:.1,arm:[-1.05,-.02],off:[-1,0],press:.12},
  {t:.72,pitch:.36,yaw:.05,lean:.26,twist:.08,dip:.11,shift:.06,arm:[-1,-.05],off:[-.9,0]}]},
 {id:'hoist',name:'걷어 올리기',both:true,shove:.15,lift:1,keys:[
  {t:.14,pitch:.5,yaw:-.45,lean:.26,twist:-.45,dip:.17,arm:[-.7,-.55],off:[-1.2,-.2],press:.1},
  {t:c,pitch:.08,yaw:.02,lean:.12,twist:.08,dip:.08,shift:.14,arm:[-1.21,-.05],off:[-1.3,0]},
  {t:.42,pitch:-.95,yaw:.42,lean:-.18,twist:.35,shift:.08,arm:[-2.1,-.35],off:[-1.9,.5],hop:.14,press:-.05},
  {t:.7,pitch:-.9,yaw:.45,lean:-.1,twist:.28,arm:[-1.85,-.35],off:[-1.5,.5]}]},
 {id:'pinwheel',name:'바람개비 창',both:false,shove:1.2,lift:.25,keys:[
  {t:.09,pitch:.02,yaw:-1.35,lean:.06,twist:-.45,dip:.12,arm:[-1.12,-1],off:[-.7,1.1],spin:-.3,press:.08},
  {t:c,pitch:.08,yaw:-.02,lean:.1,twist:.3,shift:.08,arm:[-1.21,-.45],off:[-.3,1.3],hop:.12},
  {t:.6,pitch:.12,yaw:.45,lean:.08,twist:.4,dip:.03,arm:[-1.18,.1],off:[0,1.35],spin:tau,hop:.05,cut:true},
  {t:.74,pitch:.22,yaw:1.1,lean:.07,twist:.45,dip:.1,arm:[-1.12,.45],off:[.1,1],spin:tau,press:.05}]}
])
