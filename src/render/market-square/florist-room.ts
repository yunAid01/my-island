import {roomStaff} from '../staff/work-motions.ts'
import {interior} from '../../world/shops/shop-interiors.ts'
import {shopRoom,wallSign} from '../shops/shop-room.ts'
import {looks} from '../shops/shop-looks.ts'
import {animalFigure} from '../people/animal-crew.ts'
import {joiner} from '../parts/house-kit.ts'
import {tulip,rose,daisy} from '../flowers/flower-models.ts'

export function floristScene(){
 const {x,z}=interior('flowers'),room=shopRoom(372,looks.flowers,x,z),{scene}=room,k=joiner(373)
 const sage=0x75a88c,wood=0xb88355,cream=0xffeacb
 k.box(sage,0,.48,-1.95,2.6,.96,.75);k.box(cream,0,.99,-1.95,2.77,.12,.85)
 // Staff's real floor platform and a small floral preparation vase stay inside
 // the existing rear counter footprint; no customer-route changes.
 k.box(wood,0,.12,-2.95,1.08,.24,.72)
 k.pole(0xc98560,.58,1.15,-2.05,.15,.20);k.pole(0x665440,.58,1.245,-2.05,.12,.025)
 for(const [i,c] of [0xffd35c,0xf78b9c,0xf7eee2].entries())tulip(k,c,.49+i*.09,1.42+.035*(i%2),-2.05,.8)
 for(const side of [-1,1]){
  const x=side*3.6
  k.box(wood,x,.81,-.5,1.14,.11,3.1)
  for(const dz of [-1.3,1.3])for(const dx of [-.42,.42])k.box(sage,x+dx,.38,-.5+dz,.11,.76,.11)
  for(let i=0;i<5;i++){
   const z=-1.7+i*.58,c=[0xf78b9c,0xffc95b,0xba9adc,0xf7eee2,0xe76b80][i]!
   k.pole(0xc98560,x,.99,z,.17,.25);k.pole(0x665440,x,1.1,z,.14,.03)
   for(let j=-1;j<=1;j++){
    const px=x+j*.09,py=1.49+.1*Number(j===0)
    if(side<0)tulip(k,c,px,py,z,1.15)
    else {k.pole(0x60934b,px,(py+1.12)/2,z,.014,py-1.12);(i%2===0?rose:daisy)(k,c,px,py,z,1)}
   }
  }
 }
 scene.add(k.bake('florist-merchandise'))
 wallSign(scene,'송이송이 꽃집',2.8,.58,0,2.45,-z+.07,['#fceadf','#70967c','#765643'])
 const keeper=animalFigure(scene,'gull',0xedd6bc);keeper.model.position.set(0,.24,-2.95);keeper.model.name='florist-keeper'
 return {...room,tick(t:number,visitor?:{x:number,z:number}){roomStaff(keeper,'flowers',t,visitor)}}
}
