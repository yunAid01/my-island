// Scheduling hints only: never synthesize a snapshot, lease, peer or event.
// Not wired into the proven fixed-interval observer yet.
export type PeerReadHint={now:number,lastStart:number|null,until:number|null,visible:boolean,blocked:boolean,
 idleStable:boolean,farmEvents:boolean,rttCeilingMs:number|null,failures:number}
export function nextPeerRead(h:PeerReadHint):number|null{
 if(!Number.isSafeInteger(h.now)||h.now<0||!h.visible||h.blocked||!Number.isInteger(h.failures)||h.failures<0||h.failures>=4)return null
 if(h.lastStart!==null&&(!Number.isSafeInteger(h.lastStart)||h.lastStart<0||h.lastStart>h.now))return null
 if(h.lastStart===null)return h.now
 // On a transient failure, the old snapshot must already be invalidated by
 // its owner. Retry only finitely, never before the existing 1s read floor.
 if(h.failures)return Math.max(h.now,h.lastStart+1000*2**h.failures)
 const quick=typeof h.rttCeilingMs==='number'&&Number.isFinite(h.rttCeilingMs)&&h.rttCeilingMs>=0&&h.rttCeilingMs<=200
 const trustedUntil=typeof h.until==='number'&&Number.isSafeInteger(h.until)&&h.until>h.now&&h.until<=h.now+2000?h.until:null
 const idle=h.idleStable&&!h.farmEvents&&quick&&trustedUntil!==null
 const interval=idle?1500:1100,guard=quick?450:650
 // Start before authority expires when possible. If even the 1s floor is
 // too late, never extend the deadline; the renderer must hide expired data.
 const due=trustedUntil===null?h.lastStart+interval:Math.min(h.lastStart+interval,trustedUntil-guard)
 return Math.max(h.now,h.lastStart+1000,due)
}
