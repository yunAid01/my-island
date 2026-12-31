import type * as T from 'three'
import {joiner,slope} from '../parts/house-kit.ts'
import {wallSign} from '../shops/shop-room.ts'
import {glass,gold,snow,windowFrame} from '../town-fronts/parts.ts'
import {looks} from '../hammer-play/heads.ts'
import {malletModel} from '../hammer-play/models.ts'

const red=0xd8434f,cream=0xfff1d2,trim=0xfff7ea,wall=0xffe9c4,roof=[0xc94350,0xb93a48,0xd75a5e]
/** 뿅뿅 망치 가게 from outside: a toy box of a shop with a toy hammer planted in its ridge. */
export function hammerFront(g:T.Group){
 const k=joiner(281),w=1.84
 k.stones(0xd8b8a4,0,0,0,4.3,.26,3.5,2,.42,0x8d6a5e)
 k.box(0xf0d6c0,-.86,.1,1.86,1.2,.18,.4)
 k.within(0,0,-.12,{},()=>k.clapboard(wall,.24,2.62,w,1.36,10,0xc9a27e))
 // Corner posts are stacks of bellows, red and cream.
 for(const s of [-1,1])for(const z of [-1.44,1.24]){
  for(let j=0;j<10;j++)k.pole(j%2?cream:red,s*w,.38+j*.25,z,j%2?.15:.18,.255)
  k.pole(gold,s*w,2.84,z,.2,.08)
 }
 const line=slope(2.12,1.5,6,.34)
 k.within(0,0,-.1,{},()=>{k.gable({line,y:2.84,half:1.72,fill:wall,wall:1.44,trim,colors:roof,tile:'round',step:.3});k.snow(snow,line,2.84,1.72,.18,false)})
 // A brass-bound collar on the ridge holds the hammer's handle.
 k.box(0x8d5a38,0,4.36,.1,.44,.72,.44);k.box(gold,0,4.7,.1,.52,.1,.52)
 k.valance([red,cream],0,2.42,1.8,3.7,14,.23);k.box(red,0,2.56,1.52,3.76,.08,.66,{rx:.32});k.box(trim,0,2.7,1.24,3.8,.12,.12)
 k.box(trim,-.86,1.26,1.27,1.06,2.02,.1);k.box(0x3f8a84,-.86,1.2,1.33,.86,1.86,.08)
 // The door pull is a little mallet.
 k.pole(gold,-.55,1.12,1.41,.022,.3);k.pole(red,-.55,1.3,1.41,.06,.2,{rz:Math.PI/2})
 windowFrame(k,trim,.8,1.5,1.28,1.4,1.28)
 // Three island hammers stand on the sill behind the glass.
 k.box(0x8d5a38,.8,.9,1.27,1.36,.07,.2)
 for(const [i,kind] of [3,1,6].entries()){
  const c=looks[kind]!,x=.38+i*.42
  k.pole(c.pole,x,1.16,1.24,.025,.5);k.pole(c.caps[0],x,1.5,1.24,.12,.16,{rz:Math.PI/2});for(const s of [-1,1]){k.pole(c.caps[1],x+s*.1,1.5,1.24,.13,.05,{rz:Math.PI/2});k.pole(c.caps[2],x+s*.14,1.5,1.24,.125,.05,{rz:Math.PI/2})}
 }
 // Whack-a-mole crate under the window: two holes empty, one mole looking out.
 k.box(0xb57f4b,.8,.44,1.58,1.5,.4,.52);k.box(0x7fae58,.8,.655,1.58,1.42,.05,.46)
 for(const [i,x] of [.36,.8,1.24].entries()){
  k.pole(0x5a3d2c,x,.69,1.58,.15,.03)
  if(i!==1)continue
  k.ball(0x6d6376,x,.77,1.58,.12,.14,.11);k.ball(0xf2a7a0,x,.79,1.69,.032,.026,.03);for(const s of [-1,1]){k.ball(0x2b262c,x+s*.045,.845,1.672,.014,.018,.012);k.ball(0xf2a7a0,x+s*.1,.71,1.68,.035,.025,.035)}
 }
 k.pot(red,0x4d9450,0xffd36a,-1.78,1.76,1.05)
 g.add(k.bake('hammer-shop-building'))
 glass(g,.8,1.5,1.33,1.38,1.26);glass(g,-.86,1.66,1.375,.5,.62)
 const {mallet}=malletModel(g,0);mallet.name='hammer-shop-sign';mallet.position.set(0,4.72,.1);mallet.scale.setScalar(1.35);mallet.rotation.set(0,Math.PI/2-.35,.1)
 wallSign(g,'뿅뿅 망치 가게',2.2,.36,0,2.95,1.46,['#fff5e0','#d8434f','#8c2f3c'])
}
