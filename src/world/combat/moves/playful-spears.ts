import {c,set,tau} from './key.ts'
/** 진주 삼지창: every stroke swells, breaks and runs back like a wave. */
export const deepSpear=set('spear','deep',[
 {id:'tide-swell',name:'너울 찌르기',both:true,shove:0,lift:.4,keys:[
  {t:.14,pitch:-.4,yaw:.1,lean:-.16,twist:-.7,shift:-.18,arm:[-.9,-.45],off:[-1.7,0],hop:.12,press:-.04},
  {t:c,pitch:.14,yaw:.02,lean:.28,twist:.34,dip:.14,shift:.22,arm:[-1.2,.1],off:[-1.1,0]},
  {t:.4,pitch:.24,yaw:.02,lean:.32,twist:.38,dip:.19,shift:.28,arm:[-1.1,.1],off:[-1,0],press:.09},
  {t:.58,pitch:-.35,yaw:.04,lean:-.02,twist:.1,dip:.02,shift:.16,arm:[-1.6,-.05],off:[-1.5,0],hop:.1,press:-.05,cut:true},
  {t:.75,pitch:-.12,yaw:.05,lean:.04,twist:-.05,dip:.06,shift:.02,arm:[-1.15,-.2],off:[-1.2,0],press:.03}]},
 {id:'tide-net',name:'그물 걷기',both:true,shove:-.5,lift:1,keys:[
  {t:.14,pitch:.5,yaw:.45,lean:.28,twist:.3,dip:.19,arm:[-.75,.1],off:[-1,.2],press:.12},
  {t:c,pitch:.08,yaw:.02,lean:.14,twist:0,dip:.08,shift:.14,arm:[-1.21,-.05],off:[-1.3,0]},
  {t:.44,pitch:-1,yaw:-.95,lean:-.22,twist:-.6,tilt:.12,arm:[-1.95,-1.1],off:[-2,.1],hop:.2,press:-.07},
  {t:.58,pitch:-.65,yaw:-1.5,lean:-.1,twist:-.8,tilt:.14,dip:.1,arm:[-1.5,-1.2],off:[-1.6,-.3],press:.09},
  {t:.75,pitch:-.55,yaw:-1.45,lean:-.04,twist:-.62,tilt:.08,dip:.03,arm:[-1.35,-1.1],off:[-1.5,-.3]}]},
 {id:'tide-drill',name:'소용돌이 찌르기',both:true,shove:.5,lift:.2,keys:[
  {t:.13,pitch:.02,yaw:.14,roll:-3.4,lean:-.08,twist:-.8,dip:.1,shift:-.2,arm:[-.5,-.35],off:[-1.4,-.1],press:.07},
  {t:c,pitch:.02,yaw:.02,roll:0,lean:.24,twist:.34,dip:.1,shift:.22,arm:[-1.28,.1],off:[-1.1,0]},
  {t:.58,pitch:-.02,yaw:.02,roll:9.42,lean:.3,twist:.42,dip:.13,shift:.38,arm:[-1.32,.12],off:[-1.15,0],cut:true},
  {t:.75,pitch:-.1,yaw:.06,roll:9.42,lean:.04,twist:-.15,dip:.05,shift:.06,arm:[-1,-.25],off:[-1.1,0]}]},
 {id:'tide-ebb',name:'밀물과 썰물',both:true,shove:1,lift:.05,keys:[
  {t:.13,pitch:.2,yaw:-1.5,lean:.14,twist:-.8,dip:.17,arm:[-.95,-.95],off:[-1.3,-.5],press:.09},
  {t:c,pitch:.12,yaw:0,lean:.18,twist:.1,dip:.13,shift:.16,arm:[-1.18,-.1],off:[-1.3,.1]},
  {t:.4,pitch:0,yaw:1.3,lean:.08,twist:.8,dip:.04,shift:.18,arm:[-1.25,.7],off:[-.8,.9],hop:.05},
  {t:.62,pitch:.26,yaw:-.6,lean:.02,twist:-.4,dip:.17,shift:-.12,arm:[-.85,-.6],off:[-1.2,-.1],press:.07,cut:true},
  {t:.75,pitch:.15,yaw:-.8,lean:.02,twist:-.4,dip:.08,shift:-.05,arm:[-.95,-.65],off:[-1.2,-.1]}]},
 {id:'tide-breaker',name:'해일 내려치기',both:true,shove:0,lift:-.8,keys:[
  {t:.16,pitch:-1.1,yaw:-.85,lean:-.28,twist:-.5,arm:[-2,-1.15],off:[-2.1,0],hop:.6,press:-.1,kick:.5},
  {t:c,pitch:.16,yaw:.02,lean:.32,twist:.06,dip:.1,shift:.14,arm:[-1.22,-.05],off:[-1.3,0],hop:.05},
  {t:.36,pitch:.42,yaw:.05,lean:.42,twist:.1,dip:.2,shift:.18,arm:[-1,-.02],off:[-1,0],press:.18},
  {t:.58,pitch:.3,yaw:.55,lean:.22,twist:.4,dip:.13,shift:.12,arm:[-1.05,.3],off:[-.9,.4]},
  {t:.75,pitch:.26,yaw:.6,lean:.14,twist:.35,dip:.08,shift:.05,arm:[-1.05,.3],off:[-.9,.4]}]}
])
/** 황금 도토리창: a squirrel at play. It hops, bonks and wags its tail. */
export const squirrelSpear=set('spear','squirrel',[
 {id:'acorn-bonk',name:'도토리 콩콩',both:true,shove:0,lift:-.5,keys:[
  {t:.14,pitch:-.95,yaw:-.7,lean:-.14,twist:-.4,arm:[-1.8,-1.05],off:[-1.9,0],hop:.32,press:-.08,kick:.4},
  {t:c,pitch:.14,yaw:.02,lean:.26,twist:.05,dip:.1,shift:.1,arm:[-1.21,-.05],off:[-1.3,0],press:.05},
  {t:.36,pitch:-.35,yaw:.02,lean:.04,twist:.05,shift:.1,arm:[-1.55,-.15],off:[-1.6,0],hop:.2,press:-.07},
  {t:.46,pitch:.22,yaw:.03,lean:.28,twist:.06,dip:.14,shift:.14,arm:[-1.15,-.05],off:[-1.2,0],press:.13,cut:true},
  {t:.55,pitch:-.2,yaw:.03,lean:.06,twist:.05,shift:.1,arm:[-1.4,-.12],off:[-1.5,0],hop:.12,press:-.05},
  {t:.64,pitch:.24,yaw:.04,lean:.26,twist:.06,dip:.13,shift:.12,arm:[-1.12,-.05],off:[-1.2,0],press:.11,cut:true},
  {t:.76,pitch:.12,yaw:.05,lean:.12,twist:.04,dip:.05,shift:.05,arm:[-1.1,-.1],off:[-1.15,0]}]},
 {id:'acorn-hop',name:'깡충 찌르기',both:true,shove:0,lift:.3,keys:[
  {t:.13,pitch:.05,yaw:.12,lean:.04,twist:-.65,dip:.2,shift:-.16,arm:[-.5,-.35],off:[-1.3,-.1],press:.16},
  {t:c,pitch:.06,yaw:.02,lean:.14,twist:.3,shift:.2,arm:[-1.25,.08],off:[-1.2,0],hop:.22,press:-.07},
  {t:.4,pitch:.05,yaw:.06,lean:.12,twist:-.4,dip:.18,shift:.06,arm:[-.7,-.3],off:[-1.2,0],press:.15},
  {t:.55,pitch:.1,yaw:.02,lean:.2,twist:.36,shift:.3,arm:[-1.25,.1],off:[-1.2,0],hop:.32,press:-.08,cut:true},
  {t:.68,pitch:.06,yaw:.04,lean:.14,twist:.1,dip:.15,shift:.14,arm:[-1.1,-.05],off:[-1.15,0],press:.12},
  {t:.76,pitch:0,yaw:.05,lean:.06,twist:0,dip:.03,shift:.08,arm:[-1.1,-.12],off:[-1.15,0]}]},
 {id:'acorn-wag',name:'꼬리 살랑 쓸기',both:true,shove:.7,lift:.1,keys:[
  {t:.12,pitch:.1,yaw:-1.35,lean:.16,twist:-.7,tilt:.16,dip:.12,arm:[-1.05,-.85],off:[-1.4,-.5],press:.07},
  {t:c,pitch:.12,yaw:0,lean:.18,twist:.1,dip:.1,shift:.1,arm:[-1.18,-.1],off:[-1.3,.1]},
  {t:.36,pitch:.1,yaw:.95,lean:.2,twist:.7,tilt:-.2,dip:.12,shift:.1,arm:[-1.12,.5],off:[-.9,.7],press:.05},
  {t:.48,pitch:.1,yaw:-.7,lean:.2,twist:-.55,tilt:.2,dip:.12,shift:.12,arm:[-1.1,-.6],off:[-1.4,-.2],press:.05,cut:true},
  {t:.6,pitch:.1,yaw:.6,lean:.2,twist:.5,tilt:-.18,dip:.12,shift:.1,arm:[-1.12,.3],off:[-1,.5],press:.05,cut:true},
  {t:.75,pitch:.06,yaw:.15,lean:.08,twist:.12,dip:.04,shift:.05,arm:[-1.12,-.05],off:[-1.2,.2]}]},
 {id:'acorn-putt',name:'도토리 굴려 치기',both:true,shove:.25,lift:1.1,keys:[
  {t:.15,pitch:-.15,yaw:-1.4,lean:.12,twist:-.9,tilt:.1,dip:.08,arm:[-1.2,-1],off:[-1.5,-.5],press:.05},
  {t:c,pitch:.24,yaw:-.02,lean:.28,twist:.08,dip:.16,shift:.08,arm:[-1.05,-.08],off:[-1.2,.1]},
  {t:.46,pitch:-.85,yaw:1.05,lean:-.1,twist:.85,tilt:-.1,shift:.04,arm:[-1.85,.6],off:[-1.1,1],hop:.1,press:-.07,kick:.25},
  {t:.75,pitch:-.8,yaw:1.1,lean:-.06,twist:.75,arm:[-1.65,.6],off:[-1,.9],kick:.1}]},
 {id:'acorn-twirl',name:'데굴데굴 돌기',both:false,shove:1.1,lift:.3,keys:[
  {t:.11,pitch:.12,yaw:-1.3,lean:.1,twist:-.6,dip:.17,arm:[-1.05,-.95],off:[-.7,1.1],press:.14},
  {t:c,pitch:.1,yaw:-.02,lean:.08,twist:.2,shift:.06,arm:[-1.2,-.3],off:[-1.5,1.2],hop:.18,press:-.05},
  {t:.42,pitch:.1,yaw:.1,lean:.06,twist:.2,dip:.08,arm:[-1.18,-.15],off:[-1.7,1.2],spin:3.3,press:.1},
  {t:.62,pitch:.06,yaw:.35,lean:.02,twist:.25,arm:[-1.2,0],off:[-1.9,1.1],spin:tau,hop:.24,press:-.06,cut:true},
  {t:.76,pitch:.14,yaw:.7,lean:.1,twist:.35,dip:.12,arm:[-1.12,.25],off:[-1,1],spin:tau,press:.1}]}
])
