import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {span} from '../../src/world/land/scale.ts'
import {rise} from '../../src/world/harbor/harbor.ts'
import {communityArtCatalog} from '../../src/render/community-art/index.ts'
import {tickConstruction} from '../../src/app/local-construction-motion.ts'
import {projects,items} from '../../src/world/construction/catalog.ts'
import {species} from '../../src/world/construction/garden.ts'
import {worldMetreLayer,projectVisual,stageProject,stageItem,stagePlant,stageTool} from '../../src/app/local-content-visual.ts'
import {planPath,planBridge,planFence} from '../../src/world/vehicles/custom-links.ts'
import {customLink,customFence} from '../../src/render/vehicles/custom-links.ts'
function bounds(o){o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o)}
function same(a,b,msg){assert.ok(Math.abs(a-b)<.0001,msg+' '+a+' vs '+b)}
const site={x:11.4,z:6.7,y:1.25,w:8,d:8,id:'proof'}
const anchored=(o)=>{const b=bounds(o),at=b.getCenter(new T.Vector3());same(at.x,site.x,'x');same(at.z,site.z,'z');same(b.min.y,site.y,'ground');return b.getSize(new T.Vector3())}
test('native home metre layer cancels scaled parent before any frame, all actual project stages/plant/yard/tool anchor in metres',()=>{
 const home=new T.Scene();home.scale.set(span,rise,span);const layer=worldMetreLayer(home)
 for(const kind of Object.keys(projects)){
  const model=projectVisual(kind),s={...site,w:model.w,d:model.d}
  const root=stageProject(layer,s,kind,'complete'),size=anchored(root)
  assert.ok(size.x<=s.w+.001&&size.z<=s.d+.001,kind+' exact site footprint')
  anchored(stageProject(layer,s,kind,'building'));anchored(stageProject(layer,s,kind,'funding'))
 }
 for(const kind of Object.keys(items))anchored(stageItem(layer,site,kind,Math.PI/7))
 for(const id of Object.keys(species))for(const stage of ['seed','sprout','mature','flower'])anchored(stagePlant(layer,site,id,stage))
 anchored(stageTool(layer,site,{island:'ice',kind:'rod',tier:3}))
})
test('actual path, fence and bridge geometry world bounds unchanged by native home scale',()=>{
 const flat={walk:(x,z)=>x*.02,bed:(x,z)=>x*.02,water:()=>null,dry:()=>true,blocked:()=>false}
 const wet={...flat,walk:x=>Math.abs(x)<1.4?null:.3,water:x=>Math.abs(x)<1.4?-.3:null,dry:x=>Math.abs(x)>=1.4,bed:x=>Math.abs(x)<1.4?-1.3:.3}
 const path=planPath(flat,[{x:-3,z:2},{x:3,z:2}],1.2,'stone'),fence=planFence(flat,[{x:-3,z:-2},{x:3,z:-2}]),bridge=planBridge(wet,{x:-3,z:0},{x:3,z:0},1.3,'timber')
 assert.ok(path.ok&&fence&&bridge.ok,'valid synthetic path/fence/bridge')
 const home=new T.Scene();home.scale.set(span,rise,span);const layer=worldMetreLayer(home)
 for(const make of [()=>customLink(path.plan),()=>customFence(fence),()=>customLink(bridge.plan)]){
  const expected=bounds(make()),actual=make();layer.add(actual);const b=bounds(actual)
  for(const key of ['x','y','z']){same(b.min[key],expected.min[key],'min '+key);same(b.max[key],expected.max[key],'max '+key)}
 }
})

test('all 25 detailed models have one fundable project; construction lift maintains actual attached cable during work',()=>{
 const models=Object.keys(projects).map(k=>projectVisual(k).root.name).filter(n=>n)
 assert.deepEqual(new Set(models),new Set(communityArtCatalog.map(([id])=>id)))
 const home=new T.Scene();home.scale.set(span,rise,span);const layer=worldMetreLayer(home),parent=new T.Group();layer.add(parent)
 const p=stageProject(parent,site,'cafe','building'),lift=p.getObjectByName('local-material-lift'),crate=lift.getObjectByName('material-crate'),cable=lift.getObjectByName('connected-hoist-cable')
 for(const t of [0,.65,1.25,2.5,3.75,5]){
  tickConstruction(parent,t)
  same(cable.position.y-cable.scale.y*.5,crate.position.y+.53,'cable attached to cargo')
  same(cable.position.y+cable.scale.y*.5,2.45,'cable attached to beam')
  assert.ok(crate.position.y>=.11999&&crate.position.y<=1.64001)
 }
 const rotated=projectVisual('cafe',Math.PI/4),s={...site,w:rotated.w,d:rotated.d}
 const model=stageProject(layer,s,'cafe','complete',Math.PI/4),b=anchored(model);assert.ok(b.x<=s.w&&b.z<=s.d)
})