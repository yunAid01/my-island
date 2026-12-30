import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Mesh,InstancedMesh,Fog,Group} from 'three'

function stubCanvas(t){
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>{o[k]=v;return true}})
 const original=globalThis.document
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})}
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
}

test('street vehicles are modelled at the size the traffic rules drive them',async t=>{
 stubCanvas(t)
 const {vehicleModel}=await import('../../src/render/city/city-vehicles.ts')
 const {vehicleSize}=await import('../../src/world/city/city-traffic.ts')
 for(const kind of Object.keys(vehicleSize)){
  const spec={length:vehicleSize[kind][0],width:vehicleSize[kind][1]},m=vehicleModel(kind)
  m.geometry.computeBoundingBox();const b=m.geometry.boundingBox
  const length=b.max.z-b.min.z,width=b.max.x-b.min.x
  assert.ok(Math.abs(length-spec.length)<.25,kind+' length '+length.toFixed(2))
  assert.ok(width<=spec.width+.45&&width>spec.width-.1,kind+' width with mirrors '+width.toFixed(2))
  assert.ok(Math.abs(b.max.y-m.height)<.45,kind+' height '+b.max.y.toFixed(2))
  // Wheels sit in the arches and the body clears the road.
  assert.ok(b.min.y>(kind==='tank'?.05:.2),kind+' ground clearance')
  assert.ok(m.axles.every(z=>Math.abs(z)<length/2-.25)&&m.wheel>.25)
 }
})

test('only vehicles out of the tunnels are drawn, braking ones light their tail lamps',async t=>{
 stubCanvas(t)
 const {cityFleetView}=await import('../../src/render/city/city-vehicles.ts')
 const {cityFleet,vehicleAt,trafficLap}=await import('../../src/world/city/city-traffic.ts')
 const s=new Scene(),f=cityFleetView(s)
 const bodies=[];f.root.traverse(m=>{if(m instanceof InstancedMesh&&m.name.startsWith('city-fleet-')&&!/wheels|shade|beams/.test(m.name))bodies.push(m)})
 const wheels=f.root.getObjectByName('city-fleet-wheels')
 let sawBrake=false
 for(let t=0;t<trafficLap;t+=3.7){
  f.tick(t)
  const visible=cityFleet.filter((_,i)=>vehicleAt(t,i).visible).length
  assert.equal(bodies.reduce((a,m)=>a+m.count,0),visible)
  const bikes=cityFleet.filter((v,i)=>v.kind==='courier'&&vehicleAt(t,i).visible).length
  assert.equal(wheels.count,(visible-bikes)*4+bikes*2)
  for(const m of bodies){const b=m.geometry.getAttribute('brake');for(let i=0;i<m.count;i++)if(b.getX(i)===1)sawBrake=true}
 }
 assert.ok(sawBrake)
 assert.ok(bodies.length<=6,'one draw per model')
})

test('streets: signals follow the controller, signs share one face sheet, sidewalks stay off buildings',async t=>{
 stubCanvas(t)
 const {cityDistrict}=await import('../../src/render/city/city-district.ts')
 const {cityBlocks}=await import('../../src/world/city/city-district.ts')
 const {signalAt}=await import('../../src/world/city/city-traffic.ts')
 const s=new Scene(),d=cityDistrict(s)
 const lenses=d.root.getObjectByName('city-signal-lenses')
 assert.ok(lenses&&lenses.geometry.getAttribute('sig')&&lenses.geometry.getAttribute('slot'))
 const meshes=[];d.root.traverse(m=>{if(m instanceof Mesh)meshes.push(m)})
 assert.equal(meshes.filter(m=>m.name==='city-sign-faces').length,1)
 // Tiny street fixtures stay opaque even near the camera's cutaway path.
 const solid=d.root.getObjectByName('city-street-solid'),ground=d.root.getObjectByName('city-ground')
 const shader=()=>({uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\nvoid main() {\n#include <color_fragment>\n}'})
 const plain=shader(),cut=shader()
 solid.material.onBeforeCompile(plain);ground.material.onBeforeCompile(cut)
 assert.ok(plain.fragmentShader.includes('grainH')&&!plain.fragmentShader.includes('discard'))
 assert.ok(cut.fragmentShader.includes('discard')&&cut.fragmentShader.includes('cutRadius*.94'))
 assert.notEqual(solid.material.customProgramCacheKey(),ground.material.customProgramCacheKey())
 let state
 lenses.material.onBeforeCompile({uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>'})
 const probe={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>'}
 lenses.material.onBeforeCompile(probe);state=probe.uniforms.sigState.value
 for(const time of [1,16,20,28]){
  d.tick(time)
  assert.equal(state[0],{red:0,yellow:1,green:2}[signalAt(time,'avenue','main')],'avenue main at '+time)
  assert.equal(state[1],{red:0,yellow:1,green:2}[signalAt(time,'avenue','side')],'avenue side at '+time)
 }
 const walks=d.root.getObjectByName('city-sidewalk-blocks');walks.geometry.computeBoundingBox()
 assert.ok(Math.abs(walks.geometry.boundingBox.max.y-.135)<.001)
 const pos=walks.geometry.getAttribute('position')
 for(let i=0;i<pos.count;i+=3){
  const x=pos.getX(i),z=pos.getZ(i)
  assert.ok(!cityBlocks.some(b=>Math.abs(x-b.x)<b.w/2-.05&&Math.abs(z-b.z)<b.d/2-.05),'sidewalk corner inside a building at '+x.toFixed(1)+','+z.toFixed(1))
 }
 assert.ok(s.getObjectByName('city-sky'))
 assert.ok(s.fog instanceof Fog)
 assert.ok(d.root.getObjectByName('city-sea')&&d.root.getObjectByName('city-skyline'))
})

test('passers-by are one instanced mesh at adult height and the train is real size with sliding doors',async()=>{
 const {cityWalkersView,walkerGeometry}=await import('../../src/render/city/city-walkers.ts')
 const {cityWalkers}=await import('../../src/world/city/city-walkers.ts')
 const {cityMetro,metro,metroLength}=await import('../../src/render/city/city-metro.ts')
 const g=walkerGeometry();g.computeBoundingBox()
 assert.ok(Math.abs(g.boundingBox.max.y-1.75)<.03&&g.boundingBox.min.y>=-.01,'1.75 m before per-walker scale')
 const root=new Group(),view=cityWalkersView(root)
 assert.equal(view.mesh.count,cityWalkers.length)
 assert.equal(root.children.filter(c=>c.isMesh).length,2,'walkers and their contact shadows')
 assert.ok(metro.carLength>=19&&metro.width>3&&metroLength>78)
 const train=cityMetro(),doors=train.root.getObjectByName('city-metro-doors')
 const before=Float32Array.from(doors.geometry.getAttribute('position').array)
 for(let i=0;i<40;i++)train.tick(.1,true)
 const after=doors.geometry.getAttribute('position').array
 let moved=0;for(let i=0;i<after.length;i+=3)moved=Math.max(moved,Math.abs(after[i]-before[i]))
 assert.ok(moved>.55&&moved<.7,'door leaves slide about their own width')
 for(let i=0;i<40;i++)train.tick(.1,false)
 assert.ok(Math.abs(doors.geometry.getAttribute('position').array[0]-before[0])<1e-5,'and close again')
})

test('every low-rise face on the avenue and the street opens as a shop with a lit sign',async t=>{
 stubCanvas(t)
 const {cityFrontage}=await import('../../src/render/city/city-frontage.ts')
 const {cityBlocks}=await import('../../src/world/city/city-district.ts')
 const root=new Group(),f=cityFrontage(root,cityBlocks)
 assert.deepEqual(root.children.map(c=>c.name).sort(),['city-shop-glass','city-shop-signs','city-shopfronts'])
 const rows=cityBlocks.filter(b=>b.kind==='shop'||b.kind==='cafe')
 const box=new Box3().setFromObject(f.signs===f.signs?root.getObjectByName('city-shop-signs'):root)
 assert.ok(box.max.y<6.2&&box.min.y>2.4,'signs sit between the shop front and the first floor sills')
 // Each block's street face has glass on it.
 const glass=root.getObjectByName('city-shop-glass').geometry;glass.computeBoundingBox()
 for(const b of rows){const z=b.z-(b.face??1)*b.d/2;assert.ok(glass.boundingBox.min.z<=z+.1||glass.boundingBox.max.z>=z-.1)}
 assert.ok(f.signs.emissiveMap,'signs can glow at night')
})

test('after dark the lamps, windows, signs and headlights come on and the sky turns to night',async t=>{
 stubCanvas(t)
 const {cityDistrict}=await import('../../src/render/city/city-district.ts')
 const {cityFleetView}=await import('../../src/render/city/city-vehicles.ts')
 const {nightGrade,nightGlow}=await import('../../src/render/sky/nightfall.ts')
 const s=new Scene(),d=cityDistrict(s);cityFleetView(s)
 const glow=nightGlow(s),at=h=>Date.UTC(2026,11,25,h-9)
 const pools=s.getObjectByName('city-lamp-pools'),beams=s.getObjectByName('city-fleet-beams'),signs=s.getObjectByName('city-shop-signs').material
 const facade=s.getObjectByName('city-facade-grid').material
 const noon=nightGrade(at(13));d.night(noon);glow(noon.night)
 assert.ok(!pools.visible&&!beams.visible,'no light pools by day')
 const day={sign:signs.emissiveIntensity,window:facade.emissiveIntensity,fog:s.fog.color.getHSL({}).l}
 const late=nightGrade(at(22));d.night(late);glow(late.night)
 assert.ok(pools.visible&&beams.visible)
 assert.ok(signs.emissiveIntensity>day.sign*5&&facade.emissiveIntensity>day.window+.5)
 assert.ok(s.fog.color.getHSL({}).l<day.fog*.5,'the haze darkens with the sky')
})
