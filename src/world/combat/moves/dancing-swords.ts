import {c,set,tau} from './key.ts'
/** 모래초승달 검: a dance on the balls of the feet, long drawing cuts and a free arm held out like a scarf. */
export const desertSword=set('sword','desert',[
 {id:'dune-draw',name:'초승달 긋기',both:false,shove:.8,lift:.05,keys:[
  {t:.13,pitch:-.1,yaw:-1.8,lean:.12,twist:-.85,tilt:.12,dip:.16,arm:[-1.05,-1.4],off:[-1.5,.3],press:.09},
  {t:c,pitch:.18,yaw:-.02,lean:.2,twist:.05,dip:.17,shift:.12,arm:[-1.18,-.2],off:[.1,1.2]},
  {t:.48,pitch:.05,yaw:1.7,lean:.06,twist:.95,tilt:-.16,dip:.14,shift:.12,arm:[-1.3,.85],off:[.3,1.55]},
  {t:.74,pitch:-0.2,yaw:1.65,lean:-.05,twist:.7,tilt:-.1,dip:.02,shift:.04,arm:[-1.5,.8],off:[.1,1.3]}]},
 {id:'dune-dance',name:'모래바람 춤',both:false,shove:1.1,lift:.25,keys:[
  {t:.11,pitch:-.2,yaw:1.4,lean:0,twist:.7,dip:.08,arm:[-1.25,.75],off:[.2,1.3],press:.06},
  {t:c,pitch:.06,yaw:.04,lean:.08,twist:-.1,shift:.1,arm:[-1.28,-.1],off:[-.2,1.45],hop:.08},
  {t:.58,pitch:-.05,yaw:-.7,lean:.02,twist:-.35,arm:[-1.3,-.65],off:[-.1,1.6],spin:-tau,hop:.16,press:-.04,kick:.35,cut:true},
  {t:.75,pitch:-.2,yaw:-1.5,lean:.04,twist:-.6,dip:.1,arm:[-1.2,-1.2],off:[-1,1],spin:-tau,press:.05}]},
 {id:'dune-mirage',name:'신기루 베기',both:false,shove:-.5,lift:.7,keys:[
  {t:.13,pitch:.6,yaw:1.2,roll:.9,lean:.2,twist:.75,tilt:.18,dip:.18,shift:-.06,arm:[-.75,.7],off:[.8,.8],press:.1},
  {t:c,pitch:.04,yaw:.05,roll:1,lean:.08,twist:0,tilt:.05,shift:.12,arm:[-1.28,-.05],off:[-.4,1.1]},
  {t:.44,pitch:-1.05,yaw:-1.05,roll:1.1,lean:-.16,twist:-.65,tilt:-.18,arm:[-2,-1.1],off:[-.2,1.5],hop:.16,press:-.06,kick:.5},
  {t:.74,pitch:-.9,yaw:-1.25,roll:.8,lean:-.04,twist:-.5,tilt:-.08,arm:[-1.7,-1.15],off:[-.4,1.2],press:.03}]},
 {id:'dune-hook',name:'초승달 걸어 당기기',both:false,shove:-.25,lift:-.4,keys:[
  {t:.14,pitch:-1.05,yaw:-1.1,roll:1.3,lean:-.14,twist:-.5,arm:[-2.1,-1.15],off:[-1.5,.4],hop:.2,press:-.05},
  {t:c,pitch:.1,yaw:.05,roll:1.57,lean:.28,twist:.12,dip:.08,shift:.2,arm:[-1.28,-.02],off:[.4,.9]},
  {t:.36,pitch:.34,yaw:.12,roll:1.7,lean:.32,twist:.2,dip:.14,shift:.2,arm:[-1.1,.02],off:[.7,.8],press:.08},
  {t:.56,pitch:.22,yaw:-.85,roll:2.6,lean:-.14,twist:-.75,dip:.1,shift:-.2,arm:[-.55,-.8],off:[-1.4,.3],cut:true},
  {t:.75,pitch:.05,yaw:-1.05,roll:2.4,lean:-.04,twist:-.6,dip:.05,shift:-.08,arm:[-.8,-.95],off:[-1.1,.5]}]},
 {id:'dune-wave',name:'모래 물결 세 번',both:false,shove:.6,lift:.2,keys:[
  {t:.11,pitch:.25,yaw:-1.5,lean:.14,twist:-.6,dip:.14,arm:[-.95,-1.2],off:[-1,.9],press:.07},
  {t:c,pitch:.1,yaw:0,lean:.14,twist:.08,dip:.06,shift:.1,arm:[-1.25,-.1],off:[0,1.2]},
  {t:.35,pitch:-.25,yaw:1.2,lean:.02,twist:.6,shift:.1,arm:[-1.45,.6],off:[.4,1.4],hop:.06},
  {t:.48,pitch:.3,yaw:-1.05,lean:.16,twist:-.5,dip:.14,shift:.16,arm:[-1,-.95],off:[-.7,1.3],press:.06,cut:true},
  {t:.63,pitch:-.3,yaw:1.25,lean:0,twist:.7,shift:.2,arm:[-1.45,.65],off:[.5,1.5],hop:.08,cut:true},
  {t:.75,pitch:-.2,yaw:1.4,lean:.02,twist:.6,dip:.04,shift:.1,arm:[-1.3,.65],off:[.3,1.2]}]}
])
/** 별무리 검: as light as on the moon, long floats and soft landings. */
export const moonSword=set('sword','moon',[
 {id:'star-fall',name:'별똥별 베기',both:false,shove:.4,lift:-.4,keys:[
  {t:.15,pitch:-1.05,yaw:-1.25,roll:.9,lean:-.18,twist:-.65,arm:[-2.15,-1.25],off:[-1.9,.8],hop:.78,press:-.1,kick:.5},
  {t:c,pitch:.14,yaw:0,roll:1,lean:.24,twist:.1,shift:.14,arm:[-1.24,-.1],off:[.3,1.1],hop:.26},
  {t:.46,pitch:.45,yaw:1,roll:1,lean:.24,twist:.6,dip:.12,shift:.12,arm:[-1.05,.55],off:[.7,1.1],press:.08},
  {t:.74,pitch:.3,yaw:1.2,roll:.6,lean:.08,twist:.5,dip:.03,shift:.04,arm:[-1.1,.6],off:[.4,.9]}]},
 {id:'star-moonsault',name:'달빛 공중제비',both:false,shove:0,lift:1.1,keys:[
  {t:.13,pitch:.55,yaw:-.7,roll:-1.4,lean:.26,twist:-.45,dip:.2,arm:[-.7,-.75],off:[-.9,.6],press:.13},
  {t:c,pitch:.02,yaw:0,roll:-1.57,lean:-.02,twist:0,shift:.12,arm:[-1.3,-.1],off:[-.6,.9],hop:.14},
  {t:.4,pitch:-1.15,yaw:-.7,roll:-1.57,lean:-.2,twist:-.1,shift:.04,arm:[-1.9,-.85],off:[-1.4,.9],hop:.95,press:-.06,flip:-2.4,kick:.4},
  {t:.62,pitch:-1.1,yaw:-.85,roll:-1.2,lean:.06,twist:-.15,dip:.12,shift:-.1,arm:[-1.75,-.95],off:[-.9,1.2],flip:-tau,press:.13,cut:true},
  {t:.75,pitch:-.9,yaw:-.95,roll:-.8,lean:0,twist:-.2,shift:-.05,arm:[-1.55,-.95],off:[-.6,.9],flip:-tau}]},
 {id:'star-halo',name:'달무리 그리기',both:false,shove:1,lift:.3,keys:[
  {t:.12,pitch:-.15,yaw:-1.6,lean:0,twist:-.65,dip:.08,arm:[-1.25,-1.35],off:[-.8,1.1],press:.06},
  {t:c,pitch:.04,yaw:0,lean:.06,twist:.15,shift:.08,arm:[-1.3,-.15],off:[-.4,1.4],hop:.2},
  {t:.64,pitch:-.12,yaw:.4,lean:-.02,twist:.3,arm:[-1.42,.05],off:[-.7,1.5],spin:tau,hop:.34,press:-.05,cut:true},
  {t:.75,pitch:-.05,yaw:.8,lean:.06,twist:.35,dip:.06,arm:[-1.3,.35],off:[-.3,1.2],spin:tau,hop:.05,press:.04}]},
 {id:'star-stitch',name:'별자리 잇기',both:false,shove:.1,lift:.25,keys:[
  {t:.13,pitch:-.25,yaw:-.35,lean:-.1,twist:-.7,shift:-.14,arm:[-.8,-.7],off:[-1.5,.2],press:.03},
  {t:c,pitch:.02,yaw:.02,lean:.24,twist:.35,dip:.06,shift:.22,arm:[-1.34,.08],off:[.8,.8]},
  {t:.38,pitch:-.55,yaw:.45,lean:.02,twist:.35,shift:.14,arm:[-1.75,.25],off:[.4,1.1],hop:.08,cut:true},
  {t:.5,pitch:.25,yaw:-.45,lean:.14,twist:-.15,dip:.08,shift:.14,arm:[-1.05,-.35],off:[0,1.1],cut:true},
  {t:.61,pitch:-.6,yaw:-.4,lean:-.04,twist:-.1,shift:.1,arm:[-1.8,-.4],off:[.2,1.2],hop:.12,cut:true},
  {t:.75,pitch:-.3,yaw:-.1,lean:.04,twist:.1,shift:.08,arm:[-1.45,-.15],off:[.3,1]}]},
 {id:'star-glide',name:'은하수 미끄러지기',both:false,shove:-.7,lift:.2,keys:[
  {t:.13,pitch:.1,yaw:1.65,lean:.06,twist:.85,tilt:-.16,dip:.12,shift:-.1,arm:[-1.15,.8],off:[.7,.8],press:.07},
  {t:c,pitch:.05,yaw:.03,lean:.16,twist:.05,shift:.24,arm:[-1.3,-.08],off:[.2,1.3],hop:.1},
  {t:.46,pitch:-.1,yaw:-1.5,lean:.1,twist:-.75,tilt:.2,dip:.04,shift:.3,arm:[-1.3,-1.3],off:[-.3,1.6],hop:.14,kick:.45},
  {t:.74,pitch:-.25,yaw:-1.6,lean:0,twist:-.55,tilt:.08,dip:.04,shift:.08,arm:[-1.25,-1.25],off:[-.5,1.1],press:.05}]}
])
