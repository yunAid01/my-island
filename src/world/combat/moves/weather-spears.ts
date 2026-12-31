import {c,set,tau} from './key.ts'
/** 번개 깃털창: quick as a flash, changing its line in the middle of the stroke. */
export const skySpear=set('spear','sky',[
 {id:'bolt-zigzag',name:'번개 지그재그',both:true,shove:.15,lift:.1,keys:[
  {t:.12,pitch:-.12,yaw:.3,lean:-.1,twist:-.8,dip:.06,shift:-.2,arm:[-.5,-.35],off:[-1.4,-.1],press:.05},
  {t:c,pitch:.04,yaw:0,lean:.24,twist:.36,dip:.1,shift:.22,arm:[-1.28,.1],off:[-1.1,0]},
  {t:.33,pitch:-.2,yaw:-.5,lean:.04,twist:-.45,dip:.04,shift:0,arm:[-.8,-.4],off:[-1.3,0]},
  {t:.42,pitch:-.12,yaw:-.28,lean:.24,twist:.3,dip:.08,shift:.26,arm:[-1.4,0],off:[-1.2,0],cut:true},
  {t:.5,pitch:.1,yaw:.5,lean:.06,twist:-.3,dip:.06,shift:.02,arm:[-.8,-.2],off:[-1.2,.2]},
  {t:.6,pitch:.08,yaw:.22,lean:.3,twist:.45,dip:.13,shift:.32,arm:[-1.25,.15],off:[-1.1,.1],cut:true},
  {t:.75,pitch:-.05,yaw:.08,lean:.08,twist:0,dip:.05,shift:.06,arm:[-1.05,-.2],off:[-1.1,0]}]},
 {id:'bolt-wing',name:'날갯짓 베기',both:false,shove:-.6,lift:.8,keys:[
  {t:.13,pitch:.35,yaw:1.35,lean:.18,twist:.75,dip:.16,arm:[-.9,.7],off:[.6,.7],press:.1},
  {t:c,pitch:.02,yaw:.04,lean:.06,twist:0,shift:.1,arm:[-1.28,-.1],off:[-.2,1.2],hop:.12},
  {t:.42,pitch:-.75,yaw:-1.2,lean:-.14,twist:-.6,tilt:.12,arm:[-1.75,-1.2],off:[-1.3,1.6],hop:.52,press:-.08},
  {t:.6,pitch:-.5,yaw:-1.3,lean:.08,twist:-.55,dip:.12,arm:[-1.4,-1.2],off:[-.5,1.1],press:.12},
  {t:.75,pitch:-.5,yaw:-1.25,lean:.02,twist:-.45,dip:.02,arm:[-1.35,-1.1],off:[-.6,.9]}]},
 {id:'bolt-strike',name:'낙뢰 꽂기',both:true,shove:0,lift:-.95,keys:[
  {t:.17,pitch:-.55,yaw:-.5,lean:-.24,twist:-.55,arm:[-2,-1],off:[-2.1,0],hop:.95,press:-.13,kick:.7},
  {t:c,pitch:.34,yaw:.02,lean:.3,twist:.1,shift:.1,arm:[-1.35,-.05],off:[-1.3,0],hop:.34},
  {t:.35,pitch:.5,yaw:.03,lean:.36,twist:.1,dip:.18,shift:.12,arm:[-1.1,-.05],off:[-1.1,0],press:.17},
  {t:.46,pitch:.46,yaw:.03,lean:.3,twist:.08,dip:.1,shift:.1,arm:[-1.1,-.05],off:[-1.1,0],press:-.03},
  {t:.75,pitch:.44,yaw:.05,lean:.22,twist:.06,dip:.1,shift:.06,arm:[-1.02,-.08],off:[-1,0]}]},
 {id:'bolt-return',name:'돌아치는 바람',both:true,shove:.9,lift:.1,keys:[
  {t:.12,pitch:-.15,yaw:-1.5,lean:-.02,twist:-.75,tilt:.08,arm:[-1.25,-1.05],off:[-1.5,-.5],press:.05},
  {t:c,pitch:.08,yaw:0,lean:.14,twist:.1,dip:.08,shift:.1,arm:[-1.2,-.1],off:[-1.3,.1]},
  {t:.38,pitch:.2,yaw:1.25,lean:.14,twist:.75,dip:.13,arm:[-1.05,.65],off:[-.7,.9],press:.05},
  {t:.55,pitch:-.05,yaw:-1.15,lean:.06,twist:-.6,dip:.04,shift:.06,arm:[-1.2,-.85],off:[-1.4,-.3],cut:true},
  {t:.75,pitch:-.15,yaw:-1.35,lean:0,twist:-.55,dip:.02,arm:[-1.15,-.9],off:[-1.3,-.3]}]},
 {id:'bolt-cyclone',name:'깃털 회오리',both:false,shove:1.2,lift:.45,keys:[
  {t:.1,pitch:.15,yaw:1.2,lean:.08,twist:.5,dip:.14,arm:[-1.05,.55],off:[.3,1.1],press:.1},
  {t:c,pitch:.05,yaw:.03,lean:.04,twist:-.1,shift:.06,arm:[-1.28,-.15],off:[-.4,1.4],hop:.3},
  {t:.6,pitch:-.05,yaw:-.45,lean:.02,twist:-.25,arm:[-1.3,-.5],off:[-.4,1.6],spin:-tau,hop:.44,press:-.06,cut:true},
  {t:.75,pitch:.05,yaw:-1,lean:.1,twist:-.4,dip:.12,arm:[-1.15,-.8],off:[-.6,1],spin:-tau,press:.09}]}
])
/** 빙하 결정창: slow to gather, cold and heavy when it arrives, sliding on as if on ice. */
export const iceSpear=set('spear','ice',[
 {id:'frost-icicle',name:'고드름 찌르기',both:true,shove:0,lift:.05,keys:[
  {t:.15,pitch:.1,yaw:.12,lean:-.02,twist:-.85,dip:.2,shift:-.26,arm:[-.45,-.3],off:[-1.2,-.1],press:.12},
  {t:c,pitch:-.03,yaw:.02,lean:.34,twist:.4,dip:.18,shift:.3,arm:[-1.32,.12],off:[-1.2,0]},
  {t:.56,pitch:-.03,yaw:.02,lean:.36,twist:.44,dip:.2,shift:.42,arm:[-1.32,.12],off:[-1.2,0]},
  {t:.75,pitch:-.08,yaw:.05,lean:.1,twist:-.1,dip:.1,shift:.1,arm:[-1,-.2],off:[-1.15,0]}]},
 {id:'frost-crack',name:'얼음 깨기',both:true,shove:0,lift:-.7,keys:[
  {t:.15,pitch:-1.05,yaw:-0.95,lean:-.2,twist:-.5,arm:[-1.9,-1.15],off:[-2,0],hop:.2,press:-.07},
  {t:c,pitch:.18,yaw:.02,lean:.3,twist:.05,dip:.12,shift:.1,arm:[-1.2,-.05],off:[-1.3,0]},
  {t:.34,pitch:.36,yaw:.03,lean:.36,twist:.08,dip:.17,shift:.1,arm:[-1.05,-.02],off:[-1.1,0],press:.12},
  {t:.46,pitch:-.45,yaw:-.12,lean:-.04,twist:-.12,shift:.06,arm:[-1.6,-.4],off:[-1.7,0],hop:.12,press:-.05},
  {t:.57,pitch:.42,yaw:.03,lean:.42,twist:.08,dip:.2,shift:.14,arm:[-1.02,-.02],off:[-1,0],press:.18,cut:true},
  {t:.75,pitch:.36,yaw:.05,lean:.26,twist:.06,dip:.12,shift:.06,arm:[-1,-.05],off:[-1,0]}]},
 {id:'frost-skate',name:'빙판 돌기',both:false,shove:1.2,lift:.15,keys:[
  {t:.12,pitch:.22,yaw:-1.45,lean:.2,twist:-.7,dip:.19,arm:[-.95,-1],off:[-1.1,1],press:.11},
  {t:c,pitch:.16,yaw:0,lean:.18,twist:.15,dip:.17,shift:.1,arm:[-1.12,-.25],off:[0,1.3]},
  {t:.62,pitch:.14,yaw:.5,lean:.1,twist:.35,dip:.13,shift:.08,arm:[-1.15,.05],off:[.2,1.6],spin:tau,kick:.45,cut:true},
  {t:.75,pitch:.14,yaw:.95,lean:.1,twist:.45,dip:.1,arm:[-1.12,.35],off:[.2,1.2],spin:tau}]},
 {id:'frost-blizzard',name:'눈보라 쓸기',both:true,shove:-1,lift:.15,keys:[
  {t:.14,pitch:.1,yaw:1.5,lean:.06,twist:.85,tilt:-.08,dip:.12,arm:[-1.05,.75],off:[-.5,.9],press:.09},
  {t:c,pitch:.1,yaw:.03,lean:.18,twist:0,dip:.13,shift:.12,arm:[-1.18,-.1],off:[-1.3,0]},
  {t:.46,pitch:.04,yaw:-1.45,lean:.08,twist:-.8,tilt:.1,dip:.1,shift:.1,arm:[-1.12,-1],off:[-1.4,-.5]},
  {t:.74,pitch:-.05,yaw:-1.6,lean:0,twist:-.66,tilt:.05,dip:.04,arm:[-1.1,-1],off:[-1.4,-.4]}]},
 {id:'frost-heave',name:'빙산 밀어 올리기',both:true,shove:0,lift:1.15,keys:[
  {t:.15,pitch:.42,yaw:-.2,lean:.36,twist:-.35,dip:.21,shift:-.08,arm:[-.55,-.45],off:[-1,0],press:.16},
  {t:c,pitch:.1,yaw:0,lean:.2,twist:.05,dip:.1,shift:.18,arm:[-1.18,-.05],off:[-1.3,0]},
  {t:.5,pitch:-.9,yaw:.12,lean:-.24,twist:.12,shift:.16,arm:[-2,-.3],off:[-2,.2],hop:.1,press:-.1},
  {t:.75,pitch:-.7,yaw:.15,lean:-.08,twist:.1,dip:.04,shift:.05,arm:[-1.65,-.3],off:[-1.6,.2],press:.03}]}
])
