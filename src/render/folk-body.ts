import * as T from 'three'
import {group} from './toys.ts'
import {sculpture} from './neighbor-model.ts'
import {skin as plain,cream,type Build} from './folk-spec.ts'
import {cloth,tint} from './folk-materials.ts'

// Torso and skirt rings, bottom to collar. Long garments hide the legs.
export function garment(body:T.Group,s:Build){
 const skin=s.tone??plain,g=sculpture(cloth),k=s.girth,top=s.top,dark=tint(top,-.2)
 g.rings(skin,[[.74,.12,.123],[.99,.123,.114]])
 const chest:[number,number,number][]=[[.46,.236,.182],[.5,.249,.195],[.629,.227,.18],[.799,.26,.188],[.864,.208,.15],[.9,.123,.119]]
 if(s.style==='toga'||s.style==='drape'){
  // Bare on one shoulder: the cloth climbs in a slant to the other.
  const long=s.style==='drape'
  g.rings(skin,[[.6,.235,.18],[.8,.25,.183],[.87,.2,.146],[.91,.12,.118]],16,.88)
  g.rings(top,long?[[.02,.46,.39],[.08,.44,.37],[.36,.33,.27],[.56,.255,.205],[.72,.262,.205],[.76,.25,.195]]:
   [[.16,.31,.25],[.22,.305,.245],[.46,.27,.215],[.6,.25,.2],[.72,.262,.205],[.76,.25,.195]],22,.88)
  if(long)for(let i=0;i<14;i++){const a=i/14*Math.PI*2;g.bead(tint(top,i%2?.08:-.06),Math.sin(a)*.44,.045,Math.cos(a)*.37,.105,.045,.09)}
  else g.rings(dark,[[.15,.314,.254],[.19,.312,.252]],22,.88)
  g.rings(tint(top,.05),[[.7,.25,.2,.02,0],[.78,.2,.196,.06,0],[.86,.13,.175,.13,0],[.915,.05,.12,.17,0]],16,.86)
 }else if(s.style==='cloak'){
  g.rings(top,[[.1,.56,.47],[.16,.55,.46],[.4,.5,.4],[.66,.43,.33],[.84,.38,.29],[.97,.3,.25]],28,.9)
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g.bead(i%2?top:dark,Math.sin(a)*.54,.125,Math.cos(a)*.45,.12,.05,.1)}
 }else if(s.style==='gown'||s.style==='robe'){
  const robe=s.style==='robe'
  g.rings(top,[[.02,robe?.36:.42,robe?.33:.36],[.08,robe?.35:.41,robe?.32:.35],[.4,robe?.29:.31,robe?.25:.26],
   [.62,.24,.19],[.8,.25,.185],[.88,.2,.15],[.92,.12,.118]],22,.88)
  g.rings(dark,[[.0,robe?.365:.425,robe?.335:.365],[.05,robe?.37:.43,robe?.34:.37]],22,.88)
  if(!robe)g.rings(cream,[[.6,.246,.196],[.64,.243,.193]],18,.88)
 }else{
  g.rings(top,chest.map(([y,w,d])=>[y,w*k,d*k]),16,.86)
  // A muscle vest leaves the collarbones out.
  if(s.pose==='squat')g.rings(skin,[[.845,.17*k,.17*k,0,.02],[.9,.15*k,.15*k],[.95,.13*k,.12*k]],14,.88)
  if(s.style==='dress'){
   g.rings(top,[[.3,.34,.27],[.34,.335,.265],[.58,.24,.194]],20,.86)
   g.rings(dark,[[.29,.345,.275],[.32,.343,.273]],20,.86)
  }else if(s.style==='coat'){
   g.rings(top,[[.3,.3*k,.24*k],[.36,.29*k,.235*k],[.6,.255*k,.2*k]],18,.86)
   for(let i=0;i<3;i++)g.bead(0xdcc9a0,0,.46+i*.14,.215*k,.03,.03,.02)
  }else{
   g.rings(s.bottom,[[.359,.216*k,.157*k],[.445,.238*k,.175*k],[.493,.224*k,.173*k]],16,.84)
   g.rings(dark,[[.462,.241*k,.185*k],[.503,.254*k,.199*k]],16,.86)
   if(s.style==='sweater')for(let i=0;i<3;i++)g.rings(tint(top,.18),[[.56+i*.1,.252*k,.192*k],[.58+i*.1,.252*k,.192*k]],16,.86)
  }
 }
 if(s.face==='cheer')for(let i=0;i<2;i++)g.bead(0x3f63b8,0,.7-i*.13,.2,.034,.05,.025)
 g.mesh(body,'folk-outfit')
}

// A soft relaxed hand. Fingers are round-ended and grow out of a small palm,
// curling a little forward, and the thumb rests just apart from them.
function palm(a:ReturnType<typeof sculpture>,side:number,skin:number){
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

export function limb(root:T.Group,body:T.Group,s:Build,side:number){
 const skin=s.tone??plain,k=s.girth,arm=group(body,.242*side*k,.798,.015),hand=group(arm,.13*side,-.066,.085)
 const a=sculpture(cloth),sleeve=s.sleeve??s.top
 a.bead(sleeve,.038*side,-.035,.012,.108,.118,.11)
 a.bead(sleeve,.093*side,-.086,.038,.082,.082,.086)
 palm(a,side,skin)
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

// Hair, hats and signature pieces in head space (skull radius ≈ 0.68 × 0.56).
export function fireHook(body:T.Group){
 // A long fire poker carried across the body; the hook curls up on her right.
 const steel=new T.MeshStandardMaterial({color:0x3b3436,roughness:.45,metalness:.5})
 const wood=new T.MeshStandardMaterial({color:0x6b4a32,roughness:.8})
 const hook=new T.Group();hook.name='folk-hook'
 hook.position.set(0,.6,.34)
 hook.rotation.z=-.12
 const pole=new T.Mesh(new T.CylinderGeometry(.028,.028,1.7,10),wood)
 pole.rotation.z=Math.PI/2
 const curl=new T.Mesh(new T.TorusGeometry(.17,.03,8,18,Math.PI*1.2),steel)
 curl.position.set(-.85,.15,0)
 curl.rotation.z=-.2
 const cap=new T.Mesh(new T.CylinderGeometry(.04,.04,.12,10),steel)
 cap.rotation.z=Math.PI/2;cap.position.x=-.8
 for(const m of [pole,curl,cap]){m.castShadow=true;hook.add(m)}
 body.add(hook)
}
