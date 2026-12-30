import * as T from 'three'
import {group,shape} from '../../pets/toys.ts'
import {carve} from '../../parts/carvings.ts'
import {oak,cider,honey,gold,brass,cream,red,berry,ink,iron,steel,bulb,bolt,pi,block,curve,bake,pitX,pitZ} from './wood.ts'

export function hearth(frame:T.Group,coals:T.Group){
 const p=group(frame,pitX,0,pitZ)
 const heat=group(coals,pitX,0,pitZ)
 // Staggered masonry around a recessed firewood locker.
 block(p,iron,0,.118,0,1.832,.132,1.272)
 block(p,ink,0,.448,-.279,1.25,.577,.198)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const stagger=i%2?.055:-.055
   block(p,[0xb34f39,0xdc764c,0xc16242][(i+j)%3]!,s*.653,.25+.153*i,(j-1)*.336+stagger,.307,.146,.329)
  }
  for(let i=0;i<4;i++){
   const log=group(p,s*(.139+.251*(i%2)),.298+Math.floor(i/2)*.221,.1)
   log.rotation.x=pi/2
   shape(log,bolt,oak,0,0,0,.124,.691,.124)
   shape(log,bolt,honey,0,.342,0,.093,.02,.093)
   shape(log,bolt,cider,0,.356,0,.05,.014,.05)
  }
 }
 block(p,iron,0,.812,0,1.718,.136,1.21)
 block(p,ink,0,.895,0,1.571,.127,1.059)
 for(const s of [-1,1]){
  block(p,berry,s*.75,1,0,.118,.235,1.085).rotation.z=-s*.19
  block(p,red,0,1,s*.506,1.547,.233,.08).rotation.x=s*.191
  block(p,steel,0,1.112,s*.495,1.648,.044,.075)
  for(const k of [-1,1])shape(p,bolt,steel,s*.667,.994,k*.555,.038,.025,.038).rotation.x=pi/2
 }
 carve('flame',p,gold,0,.996,.566,.095,.094,.021)
 for(const s of [-1,1])for(let i=0;i<3;i++)
  block(p,ink,s*(.232+i*.124),1,.563,.062,.124,.021).rotation.z=.3
 const hood=group(p,0,1.12,-.517)
 hood.rotation.x=-.282
 block(hood,berry,0,.246,-.066,1.59,.552,.163)
 block(hood,ink,0,.237,.016,1.44,.414,.039)
 block(hood,red,0,.498,-.033,1.611,.076,.188)
 curve(hood,ink,.034,[[-.354,.505,0],[-.3,.64,0],[.3,.64,0],[.354,.505,0]])
 block(hood,honey,0,.659,0,.541,.075,.074)
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
  const c=(i+j)%2?0xff7d2b:0xffcf62
  const x=i*.192,z=j*.177
  shape(p,bulb,iron,x,.964,z,.124,.091,.105)
  shape(heat,bulb,c,x,.977,z,.129,.094,.116)
 }
 for(let i=-7;i<=7;i++)block(p,steel,i*.097,1.108,0,.034,.044,1.011)
 // The front ledge mounts to the hearth rather than floating over the grating.
 const ledge=group(p,.03,0,.895)
 for(const side of [-1,1]){
  block(ledge,iron,side*.29,.862,-.137,.069,.132,.38)
  block(ledge,steel,side*.29,.937,-.02,.053,.09,.25)
 }
 block(ledge,oak,0,.988,0,.77,.065,.292)
 block(ledge,cream,0,1.021,0,.729,.028,.248)
 for(const side of [-1,1])block(ledge,brass,side*.362,1.047,0,.035,.052,.265)
 // Small sauce brush remains on the near edge, in reach of the cook.
 block(ledge,honey,.18,1.056,.075,.24,.035,.045)
 block(ledge,iron,.054,1.056,.075,.052,.033,.06)
 for(let i=-2;i<=2;i++)block(ledge,0xcd9c55,-.002,1.056,.075+i*.011,.089,.022,.009)
}
// The tip is the origin. Two steel arms taper towards a riveted spring grip.
// Bake the whole utensil once; its transform follows the existing flip cue.
export function cookingTongs(){
 const model=new T.Group()
 for(const sign of [-1,1]){
  const arm=block(model,steel,sign*.05,0,.3,.024,.024,.41)
  arm.rotation.y=-sign*.10
  block(model,0x95a7ae,sign*.073,.002,.072,.042,.029,.14).rotation.y=-sign*.18
  for(let i=0;i<3;i++)block(model,iron,sign*.05,.002,.026+i*.038,.027,.019,.021)
  block(model,honey,sign*.028,.004,.438,.042,.041,.19)
 }
 const hinge=shape(model,bolt,brass,0,.006,.53,.044,.024,.044)
 hinge.rotation.x=.08
 const tool=bake(model,'tongs')
 if(tool.material instanceof T.MeshStandardMaterial){tool.material.roughness=.53;tool.material.metalness=.13}
 return tool
}
