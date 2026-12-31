import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {faults,openGame} from './screen-fit/scene.mjs'
// Nothing stretched, cut off, overlapping or in front of the character, on phones
// and tablets held both ways, laptops and wide monitors, resized while playing.
// Needs `npm run build` first. `node tools/screen-fit-check.mjs [phone|tablet|pc]`
const sizes={phone:[[360,640],[390,664],[667,331],[844,390]],tablet:[[768,1024],[1024,768],[1180,820]],pc:[[1024,600],[1366,650],[700,900],[2560,1080]]}
const out='.local-only/screen-fit';await mkdir(out,{recursive:true})
async function run(kind){
 const touch=kind!=='pc',[[width,height]]=sizes[kind],game=await openGame({touch,width,height}),{page}=game,bad=[]
 try{
  await game.enter()
  const press=selector=>page.evaluate(selector=>document.querySelector(selector).click(),selector)
  const look=async name=>{
   await page.waitForTimeout(700)
   for(const fault of await faults(page))bad.push(name+': '+fault)
   await page.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:80})
  }
  for(const [w,h] of sizes[kind]){
   await page.setViewportSize({width:w,height:h})
   await look('walk-'+w+'x'+h)
   for(const [name,button] of [['menu','#hudMore'],['play','#playOrders .title'],['pets','#petOrders .title']]){
    await press(button);await look(name+'-'+w+'x'+h);await press(button)
   }
  }
  assert.deepEqual(bad,[]);assert.deepEqual(game.errors,[])
  console.log('screen fit passed:',kind)
 }finally{await game.close()}
}
await Promise.all((process.argv[2]?[process.argv[2]]:Object.keys(sizes)).map(run))
