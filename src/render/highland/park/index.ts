import * as T from 'three'
import {highlandLevel as y} from '../../../world/homestead/highland.ts'
import {parkArch,parkGazebo,parkSwing} from '../../../world/homestead/hill-park.ts'
import {swingBar,swingSeat} from '../../../world/homestead/park-seats.ts'
import {rise,span} from '../../../world/harbor/harbor.ts'
import {terrainMesh} from '../../land/garden-terrain-sample.ts'
import {lamps} from '../../grand-station/kit.ts'
import {joiner} from '../../parts/house-kit.ts'
import {wallSign} from '../../shops/shop-room.ts'
import {group} from '../../pets/toys.ts'
import {clippedTrees,flowerBeds,fountainStone,fountainWater,topiary} from './garden.ts'
import {arch,cream,gazebo,hedges,lampPosts,oak,swingFrame} from './structures.ts'
import {finishBake} from './materials.ts'
import {mownLawn,paving} from './paving.ts'
import {parkTrack} from './track.ts'

// Wood, stone and leaves are one baked mesh each, plus two for the swings.
export function hillPark(home:T.Object3D){
 const root=group(home as T.Group),k=joiner(977),stone=joiner(971),green=joiner(967);root.name='hill-park';root.scale.set(1/span,1/rise,1/span)
 arch(k,stone,green,y);gazebo(k,stone,y);swingFrame(k,stone,y);hedges(green,y);topiary(k,stone,green,y);fountainStone(stone,green,y);paving(stone,y);flowerBeds(k,y);clippedTrees(k,green,y)
 lamps(root,0xffe6ae,[...lampPosts(k,stone,y),[parkGazebo.x,y+2.3,parkGazebo.z]],.14,.5,2.6)
 root.add(k.bake('hill-park-wood'),finishBake(stone,'hill-park-stone','stone',1.15),finishBake(green,'hill-park-green','leaf',.95),parkTrack(terrainMesh(false)),mownLawn(y))
 for(const s of [-1,1]){
  const board=group(root,parkArch.x,y+2.27,parkArch.z);board.rotation.y=s*Math.PI/2
  wallSign(board,'꾸익섬 언덕공원',2.1,.48,0,0,.056,['#fff1cc','#ae7a46','#704527'])
 }
 const swings=[-1,1].map(s=>{
  const g=group(root,parkSwing.x+s*parkSwing.gap,y+swingBar,parkSwing.z),j=joiner(983+s)
  for(const e of [-.76,.76]){j.pole(0xc9b489,e,-(swingBar-swingSeat)/2,0,.022,swingBar-swingSeat);j.ball(0xc9b489,e,swingSeat-swingBar+.03,0,.045)}
  j.box(oak,0,swingSeat-swingBar,0,1.62,.07,.38,undefined,.04);j.box(cream,0,swingSeat-swingBar-.045,0,1.3,.03,.1)
  g.add(j.bake('hill-park-swing'));return g
 })
 const water=fountainWater(root,y)
 return {swings,tick(t:number,p:{x:number,z:number}){
  // Out of sight behind the hill's rim from the far side of the island.
  const d=Math.hypot(p.x-parkSwing.x,p.z-parkArch.z);root.visible=d<140;if(d<55)water(t)
 }}
}
