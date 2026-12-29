import * as T from 'three'
import {highlandLevel as y} from '../../../world/homestead/highland.ts'
import {parkArch,parkSwing} from '../../../world/homestead/hill-park.ts'
import {swingBar,swingSeat} from '../../../world/homestead/park-seats.ts'
import {rise,span} from '../../../world/harbor.ts'
import {terrainMesh} from '../../garden-terrain-sample.ts'
import {lamps} from '../../grand-station/kit.ts'
import {joiner} from '../../house-kit.ts'
import {wallSign} from '../../shop-room.ts'
import {group} from '../../toys.ts'
import {fountainStone,fountainWater,parkFlowers,topiary} from './garden.ts'
import {arch,cream,gazebo,hedges,lampPosts,oak,swingFrame} from './structures.ts'
import {parkTrack} from './track.ts'

// One baked mesh for everything that stands still, two for the swings.
export function hillPark(home:T.Object3D){
 const root=group(home as T.Group),k=joiner(977);root.name='hill-park';root.scale.set(1/span,1/rise,1/span)
 arch(k,y);gazebo(k,y);swingFrame(k,y);hedges(k,y);topiary(k,y);fountainStone(k,y)
 lamps(root,0xffe6ae,[...lampPosts(k,y),[-29.5,y+2.3,-116.4]],.14,.5,2.6)
 root.add(k.bake('hill-park-stone'),parkTrack(terrainMesh(false)))
 parkFlowers(root,y)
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
