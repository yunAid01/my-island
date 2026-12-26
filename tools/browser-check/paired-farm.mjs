import assert from 'node:assert/strict'

export async function pairedFarm(clients,saves,field){
 const [host,guest]=clients
  const openField=async p=>{
   await p.click('#tools')
   await p.click('[data-job="tab0"]')
  }
  const doJob=async (actor,observer,job)=>{
   console.log('two players, job',job)
   const seen=observer.waitForFunction(action=>{
    const peer=document.querySelector('#linkState').dataset
    return peer.action===action&&peer.plot==='0'&&Math.abs(Number(peer.x)+17.5)<.15&&Math.abs(Number(peer.z)-12.94)<.15
   },job,{timeout:90000,polling:'raf'})
   await Promise.all([seen,actor.click('[data-job="'+job+'0"]')])
   if(job==='dig'||job==='harvest'){
    await actor.waitForTimeout(1050)
    await actor.screenshot({path:'screen-garden-'+job+'.jpg'})
   }
   await actor.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:60000})
  }
  await openField(host)
  await doJob(host,guest,'dig')
  await openField(host)
  await doJob(host,guest,'plant')
  await openField(guest)
  await guest.waitForSelector('#studio article:has-text("당근 씨앗")')
  await guest.screenshot({path:'screen-shared-garden.jpg'})
  await doJob(guest,host,'water')
  assert.ok(field.plots[0].watered>0)
  await Promise.all(clients.map(openField))
  await Promise.all(clients.map(p=>p.waitForSelector('#studio article:has-text("자라는 중")')))
  const seconds=await Promise.all(clients.map(p=>p.locator('#studio article span').first().innerText()))
  const counts=seconds.map(s=>Number(s.match(/(\d+)초/)?.[1]))
  assert.ok(Math.abs(counts[0]-counts[1])<=2,'growth timer mismatch '+seconds.join(' / '))
  console.log('both players growing the same carrot',seconds)
  await Promise.all(clients.map(p=>p.waitForSelector('[data-job="harvest0"]',{timeout:70000})))
  await guest.keyboard.press('Escape')
  await doJob(host,guest,'harvest')
  await openField(guest)
  await guest.waitForSelector('[data-job="dig0"]')
  await guest.keyboard.press('Escape')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.deepEqual(saves.get(0).state.receipts,[1,0,0])
  assert.deepEqual(saves.get(0).state.home.stock,[1,0,0])
  assert.deepEqual(saves.get(1).state.home.stock,[0,0,0])
  console.log('both clients saw plot 1 and partner actions, exactly one harvest')
  await openField(host)
  for(const [patch,index] of [[1,7],[2,11]]){
   await host.click('[data-job=patch'+patch+']')
   await host.waitForSelector('[data-job=dig'+index+']')
  }
  await host.screenshot({path:'screen-gardens.jpg'})
  await host.keyboard.press('Escape')
}
