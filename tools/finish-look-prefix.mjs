export const prefix=`
import * as T from 'three'
import {landscape} from './src/render/land.ts'
import {islandForest} from './src/render/island-forest.ts'
import {islandTrees} from './src/world/island-trees.ts'
import {expeditionScale} from './src/world/scale.ts'
import {daylight} from './src/render/daylight.ts'
import {village} from './src/render/village.ts'
import {breeze} from './src/render/breeze.ts'
import {plazaFir} from './src/render/plaza-fir.ts'
import {highStreet} from './src/render/high-street.ts'
import {interior} from './src/render/room.ts'
import {friend} from './src/render/friends.ts'
import {themePark} from './src/render/theme-park.ts'
import {selectGuestStorage} from './src/render/island-storage.ts'
import {settlement} from './src/world/settlement.ts'
import {settlementView} from './src/render/settlement-view.ts'
import {meadowView} from './src/render/meadow.ts'
import {bedSites} from './src/world/meadow.ts'
import {rise,span} from './src/world/harbor.ts'
import {community} from './src/render/community.ts'
import {waymarks} from './src/render/island-roads.ts'
import {landmarks} from './src/render/landmarks.ts'
import {skyline} from './src/render/skyline.ts'
import {skyGarden} from './src/render/sky.ts'
import {islandPaths} from './src/world/island-paths.ts'
import {ground} from './src/world/journey.ts'
import {homeHeight,groves} from './src/world/home.ts'
import {grovePlanting} from './src/world/tree-footprint.ts'
import {marketLane} from './src/world/high-street.ts'
import {fishingPool} from './src/render/pond.ts'
import {pier} from './src/render/pier.ts'
import {islandVerge3d} from './src/render/island-verge.ts'
import {life} from './src/render/life.ts'
import {harbor} from './src/world/harbor.ts'
let now=Date.parse('2026-12-24T03:00Z')
Date.now=()=>now
selectGuestStorage(0)
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
gl.setPixelRatio(1);gl.setSize(innerWidth,innerHeight)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
document.body.prepend(gl.domElement)
gl.domElement.style.cssText='position:fixed;inset:0'
const portrait=innerWidth<innerHeight
function shot(scene,camera){
 gl.info.reset();gl.render(scene,camera)
 return {calls:gl.info.render.calls,triangles:gl.info.render.triangles,programs:gl.info.programs.length,image:gl.domElement.toDataURL().split(',')[1]}
}
function look(scene,at,offset,id,fov=43){
 const lens=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.1,400)
 lens.position.copy(at).add(offset);lens.lookAt(at)
 // One set of lights a scene, however many views are taken of it.
 const light=scene.userData.light??=daylight(scene,1024)
 const back=scene.background
 light.update(id,at,false,1,now)
 if(scene.userData.backdrop)scene.background=back
 return shot(scene,lens)
}
let home,farm
function mainIsland(){
 if(home)return home
 home=new T.Scene();home.scale.set(span,rise,span);home.background=new T.Color(0xc7e4ea)
 landscape(home,'home',0)(2.4);village(home);breeze(home)(2.4)
 plazaFir(home).frame(new T.PerspectiveCamera(),undefined,1,now)
 return home
}
function world(){
 const scene=new T.Scene(),h=mainIsland()
 scene.background=h.background;scene.add(h);return scene
}
`
