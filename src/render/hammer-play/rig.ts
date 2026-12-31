import * as T from 'three'
import type {HammerAct} from '../../world/monsters/toy-hammer.ts'
import {crushPose} from './crush.ts'
import type {Parts} from './grip.ts'
import {dizzyStars,malletModel,pangEffects} from './models.ts'
import {hammerSound} from './sound.ts'
import {slamPose} from './slam.ts'
import {styles} from './styles.ts'
import {whirlLevel,whirlPose,whirlTurn} from './whirl.ts'

const {smoothstep}=T.MathUtils
/** All toy hammer looks of one character. Ages come from the sync, so every screen agrees. */
export function hammerRig(props:T.Group,body:T.Group,arms:T.Group[],legs:T.Group[]){
 const stars=dizzyStars(props),sound=hammerSound(),made:Parts[]=[]
 // A kind is built the first time this character lifts it.
 function partsOf(kind:number){
  if(made[kind])return made[kind]
  const fx=pangEffects(props,kind);fx.hide()
  return made[kind]={body,arms,legs,tool:malletModel(props,kind),fx}
 }
 partsOf(0)
 function tumble(t:number,hit:number,direction:number){
  stars.visible=true
  const fall=hit**.65
  body.position.y+=.42*fall*fall
  body.rotation.z-=Math.sin(direction)*1.34*fall
  body.rotation.x+=Math.cos(direction)*1.34*fall
  arms.forEach((arm,i)=>arm.rotation.set(-.72*fall,0,(i?1:-1)*(.15+1.18*fall)))
  legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*.58*fall)
  body.updateMatrix()
  stars.position.set(0,1.48,0).applyMatrix4(body.matrix)
  stars.position.y+=.78
  stars.rotation.y=t*8;stars.scale.setScalar(.55+.45*Math.sqrt(hit))
 }
 // A tap: wind up, snap down at contact and follow through with one arm.
 function tap({mallet,handle,head}:Parts['tool'],age:number){
  const wind=smoothstep(age,0,.30),down=smoothstep(age,.30,.55),recover=smoothstep(age,.60,1),strike=down*(1-recover)
  body.rotation.x+=.20*strike-.12*wind*(1-down)
  body.rotation.y+=.28*wind*(1-down)-.18*strike
  arms[0]!.rotation.z=-.35-.50*wind*(1-recover)
  const arm=arms[1]!
  arm.rotation.set(-1.40-1.50*wind*(1-down)+.42*strike,0,.18)
  arm.updateMatrix();body.updateMatrix()
  mallet.visible=true
  handle.scale.setScalar(1);head.scale.setScalar(1);head.position.y=1;head.rotation.set(0,0,0)
  mallet.position.set(0,-.291,0).applyMatrix4(arm.matrix).applyMatrix4(body.matrix)
  mallet.rotation.set(-.90*wind*(1-down)+1.77*strike,0,.43*strike)
 }
 return (swinging:boolean,t:number,age:number,hit:number,seat:number,away?:number,act?:HammerAct)=>{
  stars.visible=false
  for(const p of made)if(p){p.tool.mallet.visible=false;p.fx.hide()}
  const far=act?.far??0
  if(act?.crush){
   crushPose(body,arms,legs,stars,act.crush.power,act.crush.age,t)
   sound.crush(act.crush.age,act.crush.power,far)
  }else if(hit>0){
   sound.tap(t,far)
   tumble(t,hit,away===undefined?(seat?Math.PI/2:-Math.PI/2):away-props.parent!.rotation.y)
  }
  // Nobody lifts a hammer while lying flat.
  if(!swinging||act?.crush)return
  const kind=act?.kind??0,parts=partsOf(kind),style=styles[kind]!
  if(age>1){
   whirlPose(parts,style,age-1)
   if(age>1.18)sound.whirl(whirlTurn(age-1),whirlLevel(age-1),far)
  }
  else if(act?.power)slamPose(parts,style,age,act.power,act.reach??1.5)
  else tap(parts.tool,age)
 }
}
