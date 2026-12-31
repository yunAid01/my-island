// A monster falls, the amount shows, and the hunter's pets fetch the coins: a short clip drawn with the game's own parts.
// node tools/pet-coins-studio.mjs [frames folder] [region] [slot]
import {build} from 'esbuild'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
const [out='.local-only/pet-coins',region='squirrel',slot='9']=process.argv.slice(2)
const {outputFiles}=await build({stdin:{contents:`
 import * as T from 'three'
 import {commandStage} from './src/render/pet-commands/stage.ts'
 import {gathering} from './src/render/pet-commands/gathering.ts'
 import {companionModel} from './src/render/travel/travel-pet-follow.ts'
 import {contactShade} from './src/render/sky/daylight.ts'
 import {friend} from './src/render/people/friends.ts'
 import {fieldRig} from './src/render/monsters/monster.ts'
 import {wildHealth} from './src/render/wildlife/wild-health.ts'
 import {wildMonster} from './src/world/monsters/roster.ts'
 import {spoils} from './src/render/combat/spoils.ts'
 import {rewardLabel} from './src/render/combat/reward-label.ts'
 import {impact} from './src/render/combat/impact.ts'
 import './src/render/combat/stage.ts'
 import {stand} from './src/render/combat/foes.ts'
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),camera=new T.PerspectiveCamera(28,16/9,.1,60)
 renderer.setSize(960,540);document.body.append(renderer.domElement)
 scene.background=new T.Color(0x9fc777);camera.position.set(1.2,7,12);camera.lookAt(1.2,.8,0)
 const lawn=new T.Mesh(new T.CircleGeometry(40,40),new T.MeshStandardMaterial({color:0x86b85c}));lawn.rotation.x=-Math.PI/2;scene.add(lawn)
 const sun=new T.DirectionalLight(0xffecd6,2.1);sun.position.set(2,6,4);scene.add(sun,new T.HemisphereLight(0xfff4e1,0xb8b0a0,2))
 const pets=['boksul','tiger','curl','dragon','siru'].map(id=>{const m=companionModel(scene,id);contactShade(m.root,1.1)();return m})
 const owner=friend(scene,false),floor=()=>0,yaw=Math.PI/2,stage=commandStage(),gather=gathering(stage),heap=spoils(scene,()=>0),label=rewardLabel(scene)
 const rank=wildMonster('${region}',${slot}),foe=new T.Group();foe.position.set(1.9,0,0);foe.rotation.y=-Math.PI/2;scene.add(foe)
 const walk=fieldRig(foe,'${region}',rank),health=wildHealth(foe,rank.variant===1,rank.hp,rank.reach,rank.worth,{slot:${slot},style:rank.style,flies:rank.variant===1,boss:false,stout:false})
 stand(scene)
 let k=0,now=0;performance.now=()=>now*1000
 pets.forEach((p,i)=>{p.root.position.set(-1.5-(i%2)*.7,0,(i-2)*.85);p.root.rotation.y=yaw})
 window.frame=()=>{
  for(let s=0;s<3;s++){
   const t=now=++k/60,me={x:0,z:0,yaw}
   owner.root.position.set(0,0,0);owner.root.rotation.y=yaw;owner.animate(t,0,false,0,'sword');if(t>.5&&t<1.1)owner.strike('sword',t-.5)
   if(foe.visible){walk?.(t,0,1/60);if(t>.72&&health.hp)health.sync(0);impact.after(foe);if(!health.hp&&!impact.fall(foe,true))foe.visible=false}
   if(t>.95&&!window.paid){window.paid=true;label.show('+29마일',foe.position,t);heap.drop(foe.position,{coins:6,gift:1},t)}
   heap.tick(t,owner.root.position);label.tick(t)
   pets.forEach((p,i)=>{if(!p.root.userData.commanded)p.move(t+i,0,1/60)})
   const chase=gather.acts(0,[0,1,2,3,4],i=>stage.where(i)??pets[i].root.position,me,t,floor)
   stage.play(0,pets,me,undefined,t,1/60,floor,[me],chase)
  }
  renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.92)
 }
`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'iife',write:false})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
await mkdir(out,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await page.addScriptTag({content:outputFiles[0].text})
 for(let i=0;i<150;i++)await writeFile(out+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from((await page.evaluate(()=>window.frame())).split(',')[1],'base64'))
}finally{await browser.close()}
