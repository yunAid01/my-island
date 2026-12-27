import {roundView,beginRound,tag,inviting} from '../../world/social/hide-seek.ts'
import type {Game} from '../../world/social/game-pose.ts'
import type {Player} from '../../world/social/pet-dash.ts'
import {worldNames} from '../island-storage.ts'

export function hideSeekPanel(online:boolean,local:(Game|undefined)[],notice:(s:string)=>void){
 const menu=document.querySelector<HTMLDialogElement>('#playMenu')!
 const entry=document.createElement('button'),field=document.createElement('button')
 menu.querySelector('section')!.prepend(entry)
 field.id='hideSeek';entry.id='hideInvite'
 document.getElementById('toyHammer')!.before(field)
 const end:number[]=[]
 function reset(){
  field.hidden=entry.hidden=true
  end.length=0
 }
 reset()
 function tick(me:Player,people:Player[],now:number){
  const role=me.role
  for(const p of people){
   const g=local[p.role]
   if(g?.kind!=='seek'&&g?.kind!=='hide')continue
   const view=roundView(p,people,now)
   if(!view||view.phase==='timeout'||view.phase==='won'){
    if(!end[p.role]){
     if(p===me)notice(!view?'숨바꼭질이 끝났어요.':view.phase==='won'?'다 찾았다! 술래 승리!':'시간 끝! 숨은 친구들 승리!')
     // Give the last tag time to travel before withdrawing the host packet.
     end[p.role]=now+(view?2300:0)
    }
    if(now>=end[p.role]!){local[p.role]=undefined;end[p.role]=0}
   }
  }
  const g=me.game,v=roundView(me,people,now)
  field.hidden=true
  entry.hidden=!!g&&g.kind!=='seek'&&g.kind!=='hide'
  function bind(b:HTMLButtonElement,title:string,run:()=>void){
   if(b.textContent!==title)b.textContent=title
   b.hidden=false
   b.onclick=()=>{if(menu.open)menu.close();run()}
  }
  if(!g){
   const host=people.find(p=>inviting(p,now))
   if(host?.game?.kind==='seek'){
    const join=()=>{
     if(host.game?.kind!=='seek')return
     local[role]={kind:'hide',host:host.role,round:host.game.round}
     notice('술래가 시작하면 12초 안에 숨어요!')
    }
    const title=worldNames[host.role]+' 초대 · 숨바꼭질 참여'
    bind(entry,title,join);bind(field,title,join)
   }else bind(entry,'숨바꼭질 · 술래 하기',()=>{
    if(people.length<2||!online&&local[role^1]){notice('본섬에 친구가 한 명 더 필요해요.');return}
    local[role]={kind:'seek',round:now}
    if(!online)local[role^1]={kind:'hide',host:role,round:now}
    notice(online?'친구가 참여하면 시작을 눌러 줘!':'시작하고 Q로 친구를 움직여 숨겨 줘!')
   })
   return
  }
  if(!v||end[role]){entry.hidden=true;return}
  bind(entry,'숨바꼭질 그만하기',()=>{local[role]=undefined})
  const seconds=' · '+v.seconds+'초'
  if(v.phase==='wait'&&g.kind==='seek'&&v.left.length){
   bind(field,'숨바꼭질 시작 · '+v.left.length+'명',()=>{
    local[role]=beginRound(me,people,now)
    notice('12초 뒤에 찾기 시작! 가까이 가면 친구가 보여요.')
   })
  }else if(v.phase==='search'&&g.kind==='seek'){
   bind(field,(tag(me,people,now)?'찾았다!':'술래 · '+v.left.length+'명 남음')+seconds,()=>{
    const hit=tag(me,people,now)
    if(hit){local[role]=hit;notice('찾았다!')}
    else notice('친구 바로 옆에서 눌러 줘!')
   })
  }else{
   const title=v.phase==='wait'?'숨바꼭질 대기':v.phase==='caught'?'들켰다!':v.phase==='count'?
    g.kind==='seek'?'꼭꼭 숨어라':'지금 숨어요!':'숨어 있기'
   bind(field,title+seconds,()=>notice('놀이 메뉴에서 언제든 그만둘 수 있어요.'))
  }
 }
 return {tick,reset}
}
