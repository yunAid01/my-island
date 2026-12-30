import {isSeat,seatLimit} from '../homes/house-lots.ts'
import {withinReach} from '../fair/play.ts'
import type {Player} from './pet-dash.ts'
export type Invitation={kind:'seek',round:number}
export type Search=Invitation&{go:number,team:number,found:number}
export type Hiding={kind:'hide',host:number,round:number}
const count=12000,limit=60000,wait=30000
const bit=(role:number)=>1<<role
const member=(mask:number,role:number)=>!!(mask&bit(role))
export function validRound(g:Invitation|Search|Hiding,role:number){
 if(!Number.isSafeInteger(g.round)||g.round<=0)return false
 const keys=Object.keys(g).length
 if(g.kind==='hide')return keys===3&&isSeat(g.host)&&role!==g.host
 if(g.kind!=='seek')return false
 if(!('go' in g))return keys===2
 return keys===5&&Number.isSafeInteger(g.go)&&g.go>=g.round+count&&g.go<=g.round+wait+count&&
  Number.isInteger(g.team)&&g.team>0&&g.team<bit(seatLimit())&&!member(g.team,role)&&
  Number.isInteger(g.found)&&g.found>=0&&g.found<bit(seatLimit())&&(g.team&g.found)===g.found
}
export function inviting(p:Player,now:number){
 const g=p.game
 return g?.kind==='seek'&&!('go' in g)&&g.round<=now+1000&&now<g.round+wait
}
function joined(host:Player,all:readonly Player[]){
 return all.filter(p=>p.game?.kind==='hide'&&p.game.host===host.role&&host.game?.kind==='seek'&&p.game.round===host.game.round)
}
export function beginRound(host:Player,all:readonly Player[],now:number):Search|undefined{
 const g=host.game
 if(g?.kind!=='seek'||!inviting(host,now))return
 const team=joined(host,all).reduce((mask,p)=>mask|bit(p.role),0)
 if(team)return {...g,team,go:now+count,found:0}
}
export function roundView(p:Player,all:readonly Player[],now:number){
 const mine=p.game
 if(mine?.kind!=='hide'&&mine?.kind!=='seek')return
 const host=mine.kind==='hide'?all.find(q=>q.role===mine.host):p,g=host?.game
 if(!host||g?.kind!=='seek'||mine.round!==g.round||g.round>now+1000)return
 const hiders=joined(host,all)
 if(!('go' in g)){
  if(!inviting(host,now))return
  return {host,phase:'wait' as const,seconds:Math.ceil((g.round+wait-now)/1000),left:hiders}
 }
 if(p!==host&&!member(g.team,p.role))return
 const left=hiders.filter(q=>member(g.team,q.role)&&!member(g.found,q.role))
 const phase=!left.length?'won':now>=g.go+limit?'timeout':member(g.found,p.role)?'caught':now<g.go?'count':'search'
 const remaining=now<g.go?Math.min(count,g.go-now):Math.max(0,g.go+limit-now)
 return {host,phase,seconds:Math.ceil(remaining/1000),left}
}
export function tag(host:Player,all:readonly Player[],now:number):Search|undefined{
 const g=host.game
 if(g?.kind!=='seek'||!('go' in g))return
 const state=roundView(host,all,now)
 if(state?.phase!=='search')return
 const found=state.left.find(p=>withinReach(host,p))
 if(found)return {...g,found:g.found|bit(found.role)}
}
export function concealed(p:Player,viewer:Player,all:readonly Player[],now:number){
 if(p.role===viewer.role||p.game?.kind!=='hide')return false
 const v=roundView(p,all,now)
 return v?.phase==='count'||v?.phase==='search'&&Math.hypot(p.x-viewer.x,p.z-viewer.z)>5
}
