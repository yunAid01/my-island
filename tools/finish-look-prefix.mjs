export const prefix=`
import * as T from 'three'
import {landscape} from './src/render/land/land.ts'
import {islandForest} from './src/render/land/island-forest.ts'
import {islandTrees} from './src/world/land/island-trees.ts'
import {expeditionScale} from './src/world/land/scale.ts'
import {daylight} from './src/render/sky/daylight.ts'
import {village} from './src/render/plaza/village.ts'
import {breeze} from './src/render/sky/breeze.ts'
import {plazaFir} from './src/render/plants/plaza-fir.ts'
import {highStreet} from './src/render/plaza/high-street.ts'
import {interior} from './src/render/room/room.ts'
import {friend} from './src/render/people/friends.ts'
import {themePark} from './src/render/theme-park/theme-park.ts'
import {selectGuestStorage} from './src/render/online/island-storage.ts'
import {settlement} from './src/world/land/settlement.ts'
import {settlementView} from './src/render/homes/settlement-view.ts'
import {meadowView} from './src/render/farming/meadow.ts'
import {bedSites} from './src/world/farming/meadow.ts'
import {rise,span} from './src/world/harbor/harbor.ts'
import {community} from './src/render/talk/community.ts'
import {waymarks} from './src/render/land/island-roads.ts'
import {landmarks} from './src/render/quests/landmarks.ts'
import {skyline} from './src/render/sky/skyline.ts'
import {skyGarden} from './src/render/sky/sky.ts'
import {islandPaths} from './src/world/land/island-paths.ts'
import {ground} from './src/world/travel/journey.ts'
import {homeHeight,groves} from './src/world/homes/home.ts'
import {grovePlanting} from './src/world/land/tree-footprint.ts'
import {marketLane} from './src/world/plaza/high-street.ts'
import {fishingPool} from './src/render/sea/pond.ts'
import {pier} from './src/render/sea/pier.ts'
import {islandVerge3d} from './src/render/land/island-verge.ts'
import {life} from './src/render/quests/life.ts'
import {harbor} from './src/world/harbor/harbor.ts'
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
