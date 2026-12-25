import * as T from 'three'
import {group} from '../../toys.ts'
import {sculpture} from './neighbor-model.ts'
import type {Spec} from './folk-cast.ts'

export const skin=0xffe6c7
export const cloth=new T.MeshStandardMaterial({name:'Folk wool',vertexColors:true,roughness:.9})
export const tint=(c:number,l:number)=>new T.Color(c).lerp(new T.Color(l<0?0:0xffffff),Math.abs(l)).getHex()
// A soft relaxed hand. Fingers are round-ended and grow out of a small palm,
// curling a little forward, and the thumb rests just apart from them.
function palm(a:ReturnType<typeof sculpture>,side:number){
 const x=.13*side,y=-.066,z=.085
 const finger=(u:number,top:number,tip:number,r:number,from:number,to:number,lean=0)=>a.rings(skin,[0,.045,.14,.34,.75,.95,1].map((k,i)=>{
  const v=tip+(top-tip)*k,w=r*[.42,.76,.96,1.04,1,.9,.5][i]!
  return [v,w,w*1.08,u+lean*(1-k),from+(to-from)*(1-k)**1.5]
 }),12)
 a.rings(skin,[[y-.052,.05,.036,x,z+.006],[y-.04,.071,.05,x,z+.004],[y-.005,.079,.058,x,z],[y+.035,.075,.06,x-.006*side,z-.01],[y+.068,.055,.05,x-.016*side,z-.03],[y+.085,.02,.02,x-.02*side,z-.035]],18,.92)
 for(let i=0;i<4;i++){
  const off=(i-1.5)*.0365*side,long=[.86,1,.96,.76][i]!
  finger(x+off,y-.012,y-.05-.06*long,.0235,z+.006,z+.034,off*.12)
 }
 finger(x-.066*side,y+.03,y-.052,.0235,z+.012,z+.056,-.014*side)
}

export function limb(root:T.Group,body:T.Group,s:Spec,side:number){
 const k=s.girth,arm=group(body,.242*side*k,.798,.015),hand=group(arm,.13*side,-.066,.085)
 const a=sculpture(cloth),sleeve=s.sleeve??s.top
 a.bead(sleeve,.038*side,-.035,.012,.108,.118,.11)
 a.bead(sleeve,.093*side,-.086,.038,.082,.082,.086)
 palm(a,side)
 // Puffed sleeves stand up from the shoulder; a strong arm bulges twice.
 if(s.face==='warden')a.bead(sleeve,.05*side,.012,.012,.15,.12,.13)
 if(s.pose==='squat'){a.bead(skin,.05*side,-.02,.012,.13,.135,.125);a.bead(skin,.105*side,-.07,.05,.1,.095,.1)}
 if(s.arms)arm.scale.setScalar(s.arms)
 a.mesh(arm,'folk-sleeve')
 let leg:T.Group|undefined
 if(s.legs!=='hidden'){
  leg=group(root,side*.116,.421,0)
  const l=sculpture(cloth),pants=s.legs==='pants'
  const shin=s.legs==='socks'?0xf4ece4:pants?s.bottom:skin
  l.rings(shin,[[-.308,.075*k,.086*k],[-.207,.083*k,.087*k],[-.052,.092*k,.101*k],[0,.094*k,.107*k]])
  if(pants||s.legs==='shorts')l.rings(s.bottom,[[s.legs==='shorts'?-.146:-.265,.1*k,.105*k],[.012,.106*k,.133*k]],12,.84)
  // Balloon trousers swell at the calf and gather at the ankle.
  if(s.legs==='balloon')l.rings(s.bottom,[[-.27,.085,.09],[-.235,.15,.155,side*.02],[-.13,.178,.18,side*.03],[-.03,.15,.165],[.02,.12,.14]],16,.92)
  l.mesh(leg,'folk-leg')
 }
 const f=sculpture(cloth)
 f.rings(s.shoe,[[.028,.109,.146,0,.037],[.076,.111,.164,0,.049],[.131,.093,.128,0,.034],[.151,.076,.084]],14,.72)
 f.rings(tint(s.shoe,.5),[[0,.104,.145,0,.044],[.038,.115,.163,0,.041]],14,.76)
 const sole=f.mesh(root,side>0?'sole-l':'sole-r')
 sole.position.x=.116*side
 return {arm,hand,leg,sole,side}
}
