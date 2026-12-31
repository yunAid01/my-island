import type * as T from 'three'
import {cottage} from '../../plaza/village.ts'
import {group} from '../../pets/toys.ts'
import {joiner} from '../../parts/house-kit.ts'
import {span,rise} from '../../../world/harbor/harbor.ts'
import {hamletWays} from '../../../world/homestead/harbour-walks.ts'
import {laneGate} from '../../../world/homestead/hill-fence.ts'
import {arch} from '../../highland/park/structures.ts'
import {finishBake} from '../../highland/park/materials.ts'
import {brickWays} from '../../hill-harbour/walks.ts'
import {highlandLevel} from '../../../world/homestead/highland.ts'
import {hillFarm,hillHamletMode,hillHamletHomes} from '../../../world/residents/club/hill-hamlet.ts'
import {wallSign} from '../../shops/shop-room.ts'
export function hillTaeyoungHouse(home:T.Object3D){
 const h=hillHamletHomes[0],lot=group(home,h.x/span,highlandLevel/rise,h.z/span)
 lot.name='club-home-taeyoung';lot.scale.set(.38,.66,.38)
 const cabin=cottage(lot,0,0,0xc79c55,undefined,5)
 cabin.rotation.y=0
 wallSign(cabin,'태영이네',1.05,.27,0,2.14,1.58,['#fff4db','#8a5c2c','#5b3921'])
 return lot
}
export function hillHamletGround(home:T.Object3D){
 if(!hillHamletMode())return
 const root=group(home);root.name='hill-hamlet-lanes';root.scale.set(1/span,1/rise,1/span)
 const k=joiner(773),y=highlandLevel
 brickWays(k,hamletWays)
 if(hillHamletMode()===4)garden(k,y)
 const stone=joiner(787),green=joiner(797)
 arch(k,stone,green,y,laneGate)
 root.add(k.bake('hill-hamlet-stone'),finishBake(stone,'hill-hamlet-gate','stone',1.15),finishBake(green,'hill-hamlet-roses','leaf',.95))
 for(const turn of [0,Math.PI]){
  const board=group(root,laneGate.x,y+2.45,laneGate.z);board.rotation.y=laneGate.yaw+turn
  wallSign(board,'태영이네',2.58,.56,0,0,.056,['#fff1cc','#ae7a46','#704527'])
 }
}
// An empty, decorative 2×2 garden while 태영 is a resident. A member digs real beds.
function garden(k:ReturnType<typeof joiner>,y:number){
 const {x,z,half}=hillFarm
 k.box(0xba976f,x,y+.035,z,half*2,.07,half*2)
 for(const a of [-1,1])for(const b of [-1,1]){
  k.box(0x805438,x+a*1.25,y+.095,z+b*1.25,2.14,.12,2.14,undefined,.12)
  for(let i=-2;i<=2;i++)k.box(0x936548,x+a*1.25+i*.34,y+.175,z+b*1.25,.21,.06,1.9,undefined,.05)
 }
 for(const s of [-1,1]){
  k.box(0xc5986c,x+s*half,y+.14,z,.13,.24,half*2+.12)
  k.box(0xc5986c,x,y+.14,z+s*half,half*2+.12,.24,.13)
 }
}
