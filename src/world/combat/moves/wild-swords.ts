import {c,set,tau} from './key.ts'
/** 불꽃 화룡검: heavy, from the hips, with a stamp at the end of every blow. */
export const lavaSword=set('sword','lava',[
 {id:'ember-rise',name:'화룡 솟구치기',both:true,shove:.2,lift:1.05,keys:[
  {t:.13,pitch:.62,yaw:-1.25,roll:-1.2,lean:.32,twist:-.8,tilt:.1,dip:.2,arm:[-.62,-.95],off:[-1,-.5],press:.13},
  {t:c,pitch:.04,yaw:-.04,roll:-1.5,lean:.04,twist:.05,shift:.14,arm:[-1.28,-.1],off:[-1.3,-.1],hop:.1},
  {t:.44,pitch:-1.2,yaw:.7,roll:-1.5,lean:-.26,twist:.5,arm:[-2.05,.1],off:[-1.9,.3],hop:.5,press:-.1},
  {t:.6,pitch:-0.85,yaw:1.05,roll:-1.3,lean:.14,twist:.4,dip:.17,arm:[-1.8,.15],off:[-1.5,.4],press:.16},
  {t:.74,pitch:-0.75,yaw:1.0,roll:-1.2,lean:.04,twist:.32,dip:.04,arm:[-1.6,.15],off:[-1.3,.4]}]},
 {id:'ember-twin',name:'불꽃 두 번 가르기',both:false,shove:.8,lift:.15,keys:[
  {t:.12,pitch:-.5,yaw:-1.7,roll:.3,lean:-.1,twist:-.8,tilt:.12,arm:[-1.35,-1.35],off:[-1.3,.4],press:.05},
  {t:c,pitch:.14,yaw:0,roll:.3,lean:.2,twist:.12,dip:.08,shift:.12,arm:[-1.24,-.1],off:[.3,.9]},
  {t:.39,pitch:.45,yaw:1.55,roll:.2,lean:.22,twist:.85,tilt:-.14,dip:.13,shift:.1,arm:[-1.05,.8],off:[.9,.6],press:.07},
  {t:.56,pitch:-.25,yaw:-1.3,roll:-.4,lean:-.04,twist:-.62,tilt:.12,dip:.03,shift:.14,arm:[-1.3,-1.2],off:[-.5,1.2],cut:true},
  {t:.74,pitch:-.42,yaw:-1.55,roll:-.3,lean:-.06,twist:-.55,tilt:.08,arm:[-1.28,-1.2],off:[-.6,.9]}]},
 {id:'ember-slam',name:'용의 발 구르기',both:true,shove:0,lift:-.9,keys:[
  {t:.16,pitch:-1.15,yaw:-1.3,roll:1.2,lean:-.32,twist:-.55,arm:[-2.35,-1.15],off:[-2.2,0],hop:.62,press:-.12,kick:.6},
  {t:c,pitch:.18,yaw:.01,roll:1.57,lean:.42,twist:.03,dip:.14,shift:.16,arm:[-1.22,-.06],off:[-1.4,-.2],hop:.02},
  {t:.36,pitch:.56,yaw:.04,roll:1.57,lean:.5,twist:.05,dip:.2,shift:.18,arm:[-1,-.02],off:[-1,-.2],press:.2},
  {t:.48,pitch:.46,yaw:.04,roll:1.57,lean:.42,twist:.05,dip:.13,shift:.16,arm:[-1.05,-.02],off:[-1,-.2],hop:.05,press:-.03},
  {t:.74,pitch:.5,yaw:.06,roll:1.57,lean:.34,twist:.05,dip:.14,shift:.1,arm:[-1,-.04],off:[-.9,-.15],press:.04}]},
 {id:'ember-tail',name:'용꼬리 휘두르기',both:false,shove:1.3,lift:.3,keys:[
  {t:.12,pitch:.2,yaw:-1.6,lean:.22,twist:-.75,dip:.18,arm:[-.95,-1.2],off:[-1.1,.8],press:.12},
  {t:c,pitch:.2,yaw:0,lean:.24,twist:.2,dip:.16,shift:.1,arm:[-1.1,-.2],off:[.1,1.2]},
  {t:.6,pitch:.1,yaw:.55,lean:.16,twist:.35,dip:.08,arm:[-1.2,.1],off:[.2,1.5],spin:tau,hop:.12,cut:true},
  {t:.74,pitch:.4,yaw:1.3,lean:.2,twist:.6,dip:.17,arm:[-1.05,.55],off:[.5,1],spin:tau,press:.1}]},
 {id:'ember-twist',name:'불씨 비틀어 찌르기',both:true,shove:0,lift:.35,keys:[
  {t:.14,pitch:-.1,yaw:-.35,roll:-1.4,lean:-.16,twist:-.9,dip:.14,shift:-.22,arm:[-.5,-.65],off:[-1.3,-.3],press:.08},
  {t:c,pitch:.03,yaw:.01,roll:0,lean:.34,twist:.38,dip:.15,shift:.28,arm:[-1.35,.1],off:[-1.3,-.1]},
  {t:.4,pitch:.03,yaw:.02,roll:1.57,lean:.36,twist:.42,dip:.16,shift:.3,arm:[-1.35,.1],off:[-1.3,-.1]},
  {t:.55,pitch:-.75,yaw:.25,roll:1.57,lean:-.06,twist:.15,dip:.02,shift:.1,arm:[-1.85,-.05],off:[-1.7,.2],hop:.12,press:-.06,cut:true},
  {t:.74,pitch:-.6,yaw:.3,roll:1.4,lean:.02,twist:.1,dip:.05,shift:.04,arm:[-1.6,-.1],off:[-1.3,.3],press:.04}]}
])
/** 가시덩굴 검: springy and wild, it snaps like a vine and never comes back the way it went. */
export const amazonSword=set('sword','amazon',[
 {id:'vine-snap',name:'덩굴 채찍',both:false,shove:-.6,lift:.15,keys:[
  {t:.12,pitch:-0.55,yaw:1.45,roll:.4,lean:-.04,twist:.8,tilt:-.14,arm:[-1.55,.7],off:[.7,.6],press:.04},
  {t:c,pitch:.08,yaw:.04,lean:.14,twist:-.05,dip:.06,shift:.12,arm:[-1.28,-.05],off:[-.4,.9]},
  {t:.37,pitch:.5,yaw:-1.1,roll:-.3,lean:.2,twist:-.6,tilt:.12,dip:.12,arm:[-.95,-.95],off:[-1.1,.8],press:.06},
  {t:.54,pitch:-.45,yaw:-1.55,roll:-.8,lean:-.06,twist:-.7,tilt:.16,arm:[-1.4,-1.35],off:[-1.4,.7],hop:.08},
  {t:.74,pitch:-.35,yaw:-1.4,roll:-.4,lean:0,twist:-.55,tilt:.1,arm:[-1.25,-1.2],off:[-.9,.7]}]},
 {id:'vine-thorns',name:'가시 세 번 찌르기',both:false,shove:.1,lift:.12,keys:[
  {t:.12,pitch:-.1,yaw:-.25,lean:-.04,twist:-.6,dip:.08,shift:-.1,arm:[-.7,-.5],off:[-1.2,.3]},
  {t:c,pitch:.08,yaw:.04,lean:.22,twist:.3,dip:.1,shift:.16,arm:[-1.28,.08],off:[.6,.6]},
  {t:.34,pitch:-.12,yaw:-.18,lean:.08,twist:-.3,dip:.08,shift:.02,arm:[-.85,-.35],off:[0,.7]},
  {t:.42,pitch:-.2,yaw:-.12,lean:.2,twist:.3,dip:.05,shift:.18,arm:[-1.5,-.02],off:[.6,.7],cut:true},
  {t:.51,pitch:0,yaw:0,lean:.1,twist:-.3,dip:.12,shift:.04,arm:[-.8,-.3],off:[0,.7]},
  {t:.6,pitch:.18,yaw:.12,lean:.3,twist:.42,dip:.15,shift:.26,arm:[-1.2,.16],off:[.9,.6],cut:true},
  {t:.75,pitch:-.05,yaw:-.1,lean:.12,twist:.1,dip:.07,shift:.1,arm:[-1.1,-.15],off:[.4,.5]}]},
 {id:'vine-cross',name:'덤불 헤치기',both:false,shove:.5,lift:-.3,keys:[
  {t:.13,pitch:-1.05,yaw:-1.15,roll:.75,lean:-.12,twist:-.6,tilt:.1,arm:[-2.05,-1.2],off:[-1.4,.4],hop:.12,press:-.05},
  {t:c,pitch:.12,yaw:0,roll:.8,lean:.26,twist:.12,dip:.1,shift:.14,arm:[-1.22,-.08],off:[.3,.8]},
  {t:.38,pitch:.55,yaw:.95,roll:.8,lean:.32,twist:.6,dip:.16,shift:.12,arm:[-.95,.5],off:[.8,.6],press:.1},
  {t:.46,pitch:-.1,yaw:1.35,roll:.2,lean:.12,twist:.68,dip:.08,shift:.1,arm:[-1.4,.7],off:[.6,.7]},
  {t:.6,pitch:.5,yaw:-.85,roll:-.8,lean:.26,twist:-.45,dip:.14,shift:.16,arm:[-.9,-.8],off:[-.6,1.1],press:.07,cut:true},
  {t:.75,pitch:.42,yaw:-1,roll:-.7,lean:.14,twist:-.45,dip:.08,shift:.06,arm:[-.95,-.85],off:[-.7,.8]}]},
 {id:'vine-coil',name:'덩굴 감아올리기',both:true,shove:-.3,lift:.9,keys:[
  {t:.13,pitch:.3,yaw:-.4,roll:-2.6,lean:.16,twist:-.7,dip:.17,shift:-.12,arm:[-.55,-.55],off:[-1,-.3],press:.09},
  {t:c,pitch:.06,yaw:.02,roll:0,lean:.24,twist:.25,dip:.1,shift:.2,arm:[-1.3,.04],off:[-1.3,-.1]},
  {t:.42,pitch:-.35,yaw:.3,roll:3.1,lean:.02,twist:.4,dip:.02,shift:.14,arm:[-1.65,.2],off:[-1.5,.1],hop:.1},
  {t:.58,pitch:-1.1,yaw:-.7,roll:5.2,lean:-.2,twist:-.3,shift:.02,arm:[-2.1,-.7],off:[-1.9,.4],hop:.2,press:-.07,cut:true},
  {t:.75,pitch:-.85,yaw:-.95,roll:6.28,lean:-.04,twist:-.35,dip:.05,arm:[-1.65,-.85],off:[-1.2,.5],press:.05}]},
 {id:'vine-swing',name:'밀림 뛰어들기',both:false,shove:.9,lift:-.35,keys:[
  {t:.15,pitch:-.85,yaw:-1.5,roll:.6,lean:-.16,twist:-.75,tilt:.2,arm:[-1.9,-1.4],off:[-2.2,.6],hop:.66,press:-.1,kick:.7},
  {t:c,pitch:.2,yaw:-.02,roll:.7,lean:.32,twist:.15,dip:.1,shift:.18,arm:[-1.2,-.12],off:[.5,1.1],hop:.08},
  {t:.4,pitch:.5,yaw:1.35,roll:.5,lean:.34,twist:.8,tilt:-.16,dip:.2,shift:.16,arm:[-1,.75],off:[1,.9],press:.16},
  {t:.74,pitch:.45,yaw:1.5,roll:.4,lean:.16,twist:.62,tilt:-.08,dip:.09,shift:.06,arm:[-1.05,.7],off:[.5,.7]}]}
])
