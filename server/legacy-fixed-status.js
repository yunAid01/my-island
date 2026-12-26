const validCounts=v=>Array.isArray(v)&&v.length===3&&Object.keys(v).length===3&&v.every(n=>Number.isSafeInteger(n)&&n>=0)
const validPlots=plots=>Array.isArray(plots)&&plots.length===4&&Object.keys(plots).length===4&&plots.every(p=>p&&Object.keys(p).length===3&&
 typeof p.dug==='boolean'&&[-1,0,1,2].includes(p.crop)&&Number.isSafeInteger(p.watered)&&p.watered>=-1&&(p.crop<0?p.watered===-1:p.dug))
const zero=()=>[0,0,0]
function groupState(owner0,owner1,guest){
 if(owner0.revision!==owner1.revision||JSON.stringify(owner0.plots)!==JSON.stringify(owner1.plots))throw Error('Legacy garden changed during preflight')
 if(!Number.isSafeInteger(owner0.revision)||owner0.revision<0||!validCounts(owner0.receipts)||!validCounts(owner1.receipts)||
  (owner0.revision===0?owner0.plots!==null:!validPlots(owner0.plots)))throw Error('Invalid owner legacy garden')
 if(guest&&(!validPlots(guest.plots)||!Array.isArray(guest.receipts)||guest.receipts.length!==2||!guest.receipts.every(validCounts)))throw Error('Invalid guest legacy garden')
 return [{plots:owner0.plots,receipts:[owner0.receipts,owner1.receipts]},guest??{plots:null,receipts:[zero(),zero()]}]
}
// Read-only coordination summary. No plot locations, inventory, raw receipts,
// profile, or private messages are exposed. Never modifies or seeds legacy rows.
export async function legacyFixedStatus(readOwner,readRow,draining=false){
 const [owner0,owner1,row0,row1]=await Promise.all([readOwner(0),readOwner(1),readRow(0),readRow(1)])
 const rows=[row0,row1],groups=groupState(owner0,owner1,row0.farm)
 if(groups.some(g=>!g.plots&&g.receipts.some(counts=>counts.some(Boolean))))throw Error('Missing legacy crops')
 const seats=Array.from({length:4},(_,seat)=>{
  const row=rows[seat%2],record=seat<2?row.owner:row.visitor,group=groups[Math.floor(seat/2)]
  const state=record.state,ack=state?.receipts??zero(),due=group.receipts[seat%2]
  if(!validCounts(ack))throw Error('Invalid receipt acknowledgement')
  const delta=due.map((n,i)=>n-ack[i]),pending=delta.reduce((n,d)=>n+Math.max(0,d),0)
  return {seat,saved:!!state,unseeded:!group.plots&&!!state?.home?.plots?.slice(0,4).some(p=>p.dug),
   pending,inconsistent:delta.some(d=>d<0)||!Number.isSafeInteger(pending)}
 })
 const remaining=groups.map(g=>g.plots?.filter(p=>p.crop>=0).length??0)
 const ready=seats.every(s=>s.saved&&!s.unseeded&&!s.inconsistent&&s.pending===0)
 return {draining,remaining,seats,ready,drained:ready&&remaining.every(n=>n===0)}
}
