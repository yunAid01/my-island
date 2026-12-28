// In-memory loopback bundle only. Replay controller inputs, never positions.
export function plannedInputs(routes){
 return (p,role)=>{
  const r=routes[role]?.[p.region]
  if(!r||p.seed!==0||p.x!==r.x||p.z!==r.z)throw Error('Unexpected starting point')
  return structuredClone(r.steps)
 }
}

// A non-rendering seat uses the ordinary login, controller, grant, signed
// hint, movement, travel, combat and save contracts. No canvas or draw claim.
export function controlSeat(encounter){
 return async session=>{
  if(location.hostname!=='127.0.0.1'||session.role===0||!session.hunt)throw Error('Closed')
  const idle=()=>{},body=document.body
  await session.join({inside:()=>false},null,idle,()=>false,idle)
  const strike=document.createElement('button')
  strike.textContent='검수 좌석 타격'
  strike.dataset.leanStrike='1'
  strike.style.cssText='position:fixed;top:250px;left:10px;z-index:10001;pointer-events:auto'
  const params=['lava',0,encounter.slot,encounter.hp]
  let busy=false
  const sync=()=>{
   body.dataset.leanCount=String(session.live.others().length+1)
   strike.disabled=busy||!session.hunt.can(...params)
  }
  strike.onclick=async()=>{
   if(busy||!session.hunt.can(...params))return
   busy=true
   try{
    const foot=session.input(0,0)
    if(foot.zone!=='lava'||!await session.hunt.attack(...params,foot))throw Error('Rejected')
   }catch{body.dataset.localFailure='strike'}
   finally{busy=false;sync()}
  }
  body.append(strike);sync()
  const timer=setInterval(sync,200)
  body.dataset.leanPeer='1'
  return ()=>{clearInterval(timer);strike.remove();delete body.dataset.leanPeer}
 }
}
