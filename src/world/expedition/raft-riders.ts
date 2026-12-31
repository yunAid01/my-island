import {fromDeck,onDeck,raftAt,raftHalf,raftLandings,raftRound,raftUnder,rafts,type RaftPlace} from './raft.ts'

// Everything that goes along on a raft: the player, their pets and the friends seen from afar.
type Point={x:number,z:number}
/** Whoever stood on a raft a moment ago is still on the same plank now. */
export function carried(seed:number,p:Point,before:number,now:number){
 const on=raftUnder(seed,p.x,p.z,0,before)
 if(!on)return undefined
 const raft=raftAt(seed,on.index,now)
 return {...fromDeck(raft,on.at),y:raft.y+.02,turn:Math.atan2(Math.sin(raft.yaw-on.raft.yaw),Math.cos(raft.yaw-on.raft.yaw))}
}
// News of a friend is a moment old, and by then the raft has gone on. Beside or
// behind one that is under way they are drawn on it, at the nearest plank.
export function friendAboard(seed:number,p:Point){
 for(const raft of rafts(seed)){
  if(Math.abs(raft.x-p.x)+Math.abs(raft.z-p.z)>9)continue
  const q=onDeck(raft,p)
  if(Math.abs(q.x)>raftHalf.x+.9||q.z< -raftHalf.z-1||q.z>raftHalf.z+3.4)continue
  return {...fromDeck(raft,{x:Math.max(-1.6,Math.min(1.6,q.x)),z:Math.max(-2.4,Math.min(1.3,q.z))}),y:raft.y+.02}
 }
 return undefined
}
/** A pet sits along the edge of the deck, each friend's pets in a row of their own. */
export function petPlace(raft:RaftPlace,role:number,index:number){
 const x=(role%2?1:-1)*Math.max(.2,1.5-.55*Math.floor(role/2)),z=-2.15+.86*index
 return {...fromDeck(raft,{x,z}),y:raft.y+.02,yaw:raft.yaw+Math.PI+(role%2?-1:1)*.45,size:1}
}
/** What someone at a landing or on board wants to know: how long it will take. */
export function raftNews(seed:number,p:Point,seconds:number){
 const on=raftUnder(seed,p.x,p.z,.1,seconds)
 if(on){
  const {wait,left}=raftRound(seed,on.index,seconds)
  return wait>0?'뗏목  ·  '+Math.ceil(wait)+'초 뒤 출발':'뗏목  ·  '+(left>1?Math.ceil(left)+'초 뒤 건너편 도착':'도착했어, 조심히 내려!')
 }
 const here=raftLandings(seed).findIndex(l=>Math.hypot(l.x-p.x,l.z-p.z)<5.2)
 if(here<0)return undefined
 const rounds=[0,1].map(i=>raftRound(seed,i,seconds)),waiting=rounds.find(r=>r.wait>0&&r.from===here)
 if(waiting)return '뗏목 타는 곳  ·  지금 탈 수 있어, '+Math.ceil(waiting.wait)+'초 뒤 출발'
 return '뗏목 타는 곳  ·  '+Math.ceil(Math.min(...rounds.filter(r=>r.from!==here).map(r=>r.left)))+'초 뒤 도착'
}
