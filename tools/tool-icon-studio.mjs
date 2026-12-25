// Photographs the real models (held tools, yard props, room furniture) into icon
// strips, so an icon and the thing itself never drift apart. Run after changing
// one of those models:
//   node tools/tool-icon-studio.mjs [preview-folder] [strip,strip]
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const cell=96,fine=112,wanted=process.argv[3]?.split(',')
const code=`
import * as T from 'three'
import {carriedTools} from './src/render/carried-tools.ts'
import {order} from './src/world/bag.ts'
import {gearPhotos} from './src/render/tool-photo.ts'
import {gearCode} from './src/world/fishing-gear.ts'
import {baitModel,floatModel,reelModel,spoolModel} from './src/render/fishing-gear-look.ts'
import {yardProp} from './src/render/yard-props.ts'
import {propKinds} from './src/render/prop-photo.ts'
import {furnitureModel} from './src/render/furniture.ts'
import {furnishings} from './src/world/furniture.ts'
import {menuPhotos} from './src/render/menu-photo.ts'
import {figures} from './tools/menu-models.ts'
import {bugModel} from './src/render/insect-model.ts'
import {landVehicle} from './src/render/land-vehicles.ts'
import {kingDragon} from './src/render/king-dragon.ts'
const S=1024
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(S,S,false);renderer.setClearColor(0,0)
renderer.toneMapping=T.NoToneMapping
function sheet(n,size=${cell}){
 const strip=document.createElement('canvas');strip.width=size*n;strip.height=size
 const ink=strip.getContext('2d');ink.imageSmoothingQuality='high'
 return {strip,ink}
}
// Frame, light and develop one model, then crop to what is really painted.
function photograph(scene,model,ink,i,size=${cell}){
 scene.add(new T.HemisphereLight(0xfffaf0,0xc9b6a4,2.5))
 const key=new T.DirectionalLight(0xfff0d8,2.3);key.position.set(-3,6,7);scene.add(key)
 scene.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(model)
 const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()),r=Math.max(s.x,s.y)*.55
 const cam=new T.OrthographicCamera(-r,r,r,-r,.1,60);cam.position.set(c.x,c.y,c.z+20)
 renderer.render(scene,cam)
 const shot=document.createElement('canvas');shot.width=shot.height=S
 const pen=shot.getContext('2d');pen.drawImage(renderer.domElement,0,0)
 const {data}=pen.getImageData(0,0,S,S)
 let x0=S,y0=S,x1=0,y1=0
 for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(data[(y*S+x)*4+3]>40){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const side=Math.max(x1-x0,y1-y0)*1.06
 ink.drawImage(shot,(x0+x1-side)/2,(y0+y1-side)/2,side,side,i*size,0,size,size)
}
const {strip,ink}=sheet(order.length)
// Long thin tools are thickened a little; at 50 px the true rod is a hair.
const stout={rod:1.9,net:1.35,spear:1.75,shovel:1.3,hammer:1.2,axe:1.2,sword:1.25,can:1}
const roll={rod:1.2,net:.5,spear:.3,shovel:1.57,hammer:1.35,axe:1.45,sword:.25,can:0}
function heldTool(tool,ink,i,gear,size=${cell}){
 const scene=new T.Scene(),arm=new T.Group(),kit=carriedTools(arm)
 kit.update(tool,0,0,undefined,gear)
 const grip=kit.grip;grip.removeFromParent();grip.position.set(0,0,0);grip.quaternion.identity()
 const spin=new T.Group(),lean=new T.Group();spin.add(grip);lean.add(spin);scene.add(lean)
 if(tool==='can')lean.rotation.set(.35,-.95,0)
 else{
  spin.rotation.z=roll[tool]
  grip.scale.set(stout[tool],stout[tool],1)
  // The shaft points up and to the right, tipped slightly towards the viewer.
  lean.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.68,.7,.22).normalize())
 }
 photograph(scene,lean,ink,i,size)
}
order.forEach((tool,i)=>heldTool(tool,ink,i))
// Everything that stands on the ground: a three-quarter view from above.
const props=sheet(propKinds.length+furnishings.length)
;[...propKinds.map(k=>()=>yardProp(k)),...furnishings.map((_,i)=>()=>furnitureModel(new T.Group(),i))].forEach((make,i)=>{
 const scene=new T.Scene(),stand=new T.Group(),model=make()
 stand.rotation.set(.46,0,0);model.rotation.y=-.62
 stand.add(model);scene.add(stand)
 photograph(scene,stand,props.ink,i)
})
const gear=sheet(Object.values(gearPhotos).reduce((a,b)=>a+b,0),${fine}),plain={rod:0,reel:0,line:0,float:0,bait:0,net:0}
let cell=0
for(const [kind,count] of Object.entries(gearPhotos))for(let i=0;i<count;i++,cell++){
 if(kind==='rod'||kind==='net'){heldTool(kind,gear.ink,cell,gearCode({...plain,[kind]:i}),${fine});continue}
 const scene=new T.Scene(),stand=new T.Group(),model={reel:reelModel,line:spoolModel,float:floatModel,bait:baitModel}[kind](i)
 stand.rotation.set(kind==='line'?.5:.25,0,0);model.rotation.y={reel:-.75,line:-.4,float:.35,bait:.35}[kind]
 stand.add(model);scene.add(stand);photograph(scene,stand,gear.ink,cell,${fine})
}
// The menus' own pictures: real models where the island has them, clay otherwise.
const menu=sheet(menuPhotos.length,${fine})
menuPhotos.forEach((name,i)=>{
 if(name==='rod'||name==='axe'){heldTool(name,menu.ink,i,undefined,${fine});return}
 const scene=new T.Scene(),stand=new T.Group()
 if(name.startsWith('bug')){
  const bug=bugModel(+name[3]);bug.flap(name==='bug0'||name==='bug4'?.05:0);bug.root.rotation.y=2.75;stand.rotation.x=.95;stand.add(bug.root)
 }else if(name==='dragon'){const d=kingDragon();d.root.rotation.y=-.75;stand.rotation.x=.12;stand.add(d.root)}
 else if(['bike','motorbike','car','tank'].includes(name)){const v=landVehicle(name);v.root.rotation.y=name==='car'||name==='tank'?-.85:-1.15;stand.rotation.x=.3;stand.add(v.root)}
 else stand.add(figures[name]())
 scene.add(stand);photograph(scene,stand,menu.ink,i,${fine})
})
// Money and timber also stand alone, for the price tags of every shop.
const single=name=>{const c=document.createElement('canvas');c.width=c.height=72;const pen=c.getContext('2d');pen.imageSmoothingQuality='high';pen.drawImage(menu.strip,menuPhotos.indexOf(name)*${fine},0,${fine},${fine},0,0,72,72);return c.toDataURL('image/webp',.8)}
window.done=[...[strip,props.strip,gear.strip,menu.strip].map(c=>[c.toDataURL('image/webp',.72),c.toDataURL('image/png')]),['coin','logs'].map(single)]
`
const {outputFiles}=await build({stdin:{contents:code,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',write:false,logLevel:'error'})
const browser=await chromium.launch({channel:process.env.CI?undefined:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e.message))
 await page.setContent('<!doctype html><body>')
 await page.addScriptTag({type:'module',content:outputFiles[0].text})
 await page.waitForFunction('window.done',null,{timeout:60000})
 const [tools,props,gear,menu,[coin,logs]]=await page.evaluate('window.done')
 for(const [name,[webp,png],about] of [
  ['tool',tools,'the held tools in world/bag.ts order'],
  ['gear',gear,'fishing tackle in tool-photo.ts gearPhotos order'],
  ['prop',props,'yard props in propKinds order, then furnishings'],
  ['menu',menu,'menu pictures in menu-photo.ts order']
 ]){
  if(wanted&&!wanted.includes(name))continue
  if(process.argv[2])await writeFile(process.argv[2]+'/'+name+'s.png',Buffer.from(png.split(',')[1],'base64'))
  await writeFile(`src/render/${name}-atlas.ts`,`// Generated by tools/tool-icon-studio.mjs: ${about}.\nexport const ${name}Atlas='${webp}'\n`+(name==='menu'?`export const coinPhoto='${coin}'\nexport const logsPhoto='${logs}'\n`:''))
  console.log(name,'strip',webp.length,'characters')
 }
}finally{await browser.close()}
