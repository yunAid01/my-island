import type {Profile} from './profile.ts'
import type {Settlement} from '../world/settlement.ts'
import {islandEvaluation,homeEvaluation,type Criterion} from '../world/life-evaluation.ts'
import {lifeMilestones} from '../world/life-milestones.ts'
import {restore} from '../world/fishing.ts'
import {roomDefaults} from '../world/room-decor.ts'
import {roomPieces} from '../world/furniture.ts'
import {housePlan} from '../world/house-plan.ts'
import {validYard,starterYard} from '../world/yard.ts'
import {decorationBook} from './room-book.ts'
import {islandStorage,seatRole} from './island-storage.ts'

export function readLifeEvaluation(profile:Profile|null,home:Settlement,owner:number){
 const device=(key:string)=>{try{return islandStorage.getItem(key)}catch{return null}}
 let localYard:unknown
 if(!profile)try{localYard=JSON.parse(device('kkuik.homestead.v1')??'null')?.localYards?.[owner]}catch{}
 const yard=profile?.state.yard??(validYard(localYard)?localYard:starterYard())
 const fish=profile?.state.fish??restore(device('kkuik.fishing.v1.'+(owner?'park':'yun')))
 const plan=housePlan(home.levels[owner]??0),owned=home.furniture??[]
 const decor=decorationBook().read(owner,owner,plan,owned)
 const pieces=home.furnitureRooms?roomPieces(home.furnitureRooms[owner+'.0'],plan,owned):decor.pieces??[]
 return {milestones:lifeMilestones(home,fish),island:islandEvaluation(home,yard,fish),room:homeEvaluation(decor,roomDefaults(owner,seatRole(owner)>=2),pieces),shared:!profile}
}
export type LifeEvaluation=ReturnType<typeof readLifeEvaluation>
const star='<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 2L20.6 11.5 31 13.1 23.5 20.3 25.3 31 16 26 6.7 31 8.5 20.3 1 13.1 11.4 11.5Z" stroke-linejoin="round" stroke-width="1.6"/></svg>'
function rows(items:Criterion[]){
 return items.map(c=>'<li data-achieved="'+c.met+'"><div><b>'+c.label+'</b><strong>'+c.value+' / '+c.target+'</strong></div><div class="life-track"><i style="width:'+Math.min(100,c.value/c.target*100)+'%"></i></div><small>'+(c.met?'기준을 채웠어요. 정말 잘했어!':c.tip)+'</small></li>').join('')
}
export function lifeEvaluationSheet(value:LifeEvaluation){
 const {island,room,shared}=value
 return '<details class="life-evaluation"><summary>섬과 집 평가 <span>'+island.stars+'별 · '+room.grade+'</span></summary><div class="life-sheet"><p class="life-caption">나의 생활 기록으로 살펴보는 작은 성장 일지. 보상·차감·입장 제한은 없어요. '+(shared?'이 기기의 공유 섬 기록과 선택한 캐릭터의 수집 기록':'내 계정의 섬 활동 기록')+' 기준이에요. 다른 기기의 친구 기록은 합산하지 않아요.</p><div class="life-heading"><h4>꾸익 섬 기여도</h4><span>'+island.stars+' / 5별</span></div><div class="life-stars" aria-label="'+island.stars+'개 별, 최대 5개">'+Array.from({length:5},(_,i)=>'<span data-lit="'+(i<island.stars)+'">'+star+'</span>').join('')+'</div><ul>'+rows(island.criteria)+'</ul><div class="life-heading"><h4>우리 집 안방</h4><span>'+room.grade+'</span></div><p class="life-caption">기기에 저장된 안방 테마·소품과 실제 가구 배치 기준이에요. 취향은 자유롭게!</p><ul>'+rows(room.criteria)+'</ul></div></details>'
}
export function lifeMilestoneSheet(value:LifeEvaluation){
 const {earned,total,tracks}=value.milestones
 const mark='<svg viewBox="0 0 38 42" aria-hidden="true" focusable="false"><path d="M8 25L7 41 19 35 31 41 30 25Z" fill="#e1a96d" stroke="#a9814d" stroke-width="1.4"/><path d="M19 2L24 5 30 4 32 10 36 14 33 20 34 26 28 28 24 33 18 31 11 33 8 28 3 25 5 19 2 13 7 9 9 4 15 5Z" fill="currentColor" stroke="#b08755" stroke-width="1.6"/><path d="M12 17L17 22 26 12" fill="none" stroke="#fff9e7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 const lines=tracks.map(t=>{
  const progress=t.next?Math.min(100,t.value/t.next.target*100):100
  return '<section class="life-track-entry"><div class="life-heading"><h4>'+t.name+'</h4><span>현재 '+t.value+t.unit+'</span></div><div class="life-track"><i style="width:'+progress+'%"></i></div><ol>'+t.steps.map(s=>'<li data-earned="'+s.earned+'">'+mark+'<strong>'+s.title+'</strong><small>'+s.target+t.unit+' · '+(s.earned?'달성':'미달성')+'</small></li>').join('')+'</ol><p class="life-caption">'+(t.next?'다음 목표: '+t.next.title+' · '+(t.next.target-t.value)+t.unit+' 남음. '+t.tip:'이 수첩의 모든 도장을 모았어요. 천천히 더 즐겨도 좋아.')+'</p></section>'
 })
 return '<details class="life-evaluation life-journey"><summary>오래오래 생활기록 <span>'+earned+' / '+total+' 도장</span></summary><div class="life-sheet"><p class="life-caption">쉬었다 돌아와도 괜찮아. 매일 접속하거나 정해진 시간에 할 필요 없이, 저장된 기록만으로 도장이 표시돼요. 별도 보상은 없어요.</p>'+lines.join('')+'</div></details>'
}
export const lifeEvaluationStyle=`
#questPages .life-evaluation{margin-bottom:14px;border:2px solid #bb9360;border-radius:14px;background:#fff4d6;box-shadow:0 3px #d9bf8a}
#questPages .life-evaluation summary{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:44px;padding:9px 11px;font-weight:800;cursor:pointer;color:#285f4b;list-style:none}
#questPages .life-evaluation summary::-webkit-details-marker{display:none}
#questPages .life-evaluation summary:after{content:"+";color:#9d673e;font-size:19px}
#questPages .life-evaluation[open] summary:after{content:"−"}
#questPages .life-evaluation summary:focus-visible{outline:3px solid #ed7258;outline-offset:2px}
#questPages .life-evaluation summary span{margin-left:auto;color:#846240;font-size:12px}
#questPages .life-sheet{padding:10px;border-top:2px dashed #dbaf77;color:#593f32}
#questPages .life-caption{font-size:12px;line-height:1.55;color:#725b40;margin:0 0 8px}
#questPages .life-heading{display:flex;align-items:center;justify-content:space-between;gap:5px;margin:10px 0 6px;border-bottom:2px solid #d2bd8e}
#questPages .life-heading h4{font-size:16px;color:#246956;margin:0 0 3px;font-weight:900}
#questPages .life-heading span{font-size:13px;font-weight:800;color:#87613b}
#questPages .life-stars{display:flex;justify-content:center;gap:8px;margin-bottom:10px}
#questPages .life-stars span{width:33px;display:block;fill:#e8d6af;stroke:#ad9b80}
#questPages .life-stars span[data-lit=true]{fill:#ffd06d;stroke:#a47736;filter:drop-shadow(0 2px 0 #c39858)}
#questPages .life-stars svg{display:block;width:100%}
#questPages .life-sheet ul{padding:0;margin:6px 0 11px;list-style:none}
#questPages .life-sheet li{padding:8px 7px;border-bottom:1px dashed #d7bd8d;font-size:13px}
#questPages .life-sheet li>div:first-child{display:flex;justify-content:space-between;align-items:center;gap:5px}
#questPages .life-sheet li strong{color:#795336;white-space:nowrap;font-size:12px}
#questPages .life-sheet li small{font-size:11px;color:#725a45;display:block;margin-top:3px;line-height:1.5}
#questPages .life-track{height:5px;background:#e2d5b6;margin:5px 0 0;border-radius:9px;overflow:hidden}
#questPages .life-track i{height:100%;display:block;background:#b89668;border-radius:6px}
#questPages [data-achieved=true] .life-track i{background:#4e9873}
#questPages .life-journey .life-track-entry{padding:7px 0 12px;border-bottom:2px dashed #dbaf77;margin:0}
#questPages .life-journey section:last-child{border-bottom:0}
#questPages .life-journey ol{padding:0;margin:9px 0;list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#questPages .life-journey ol li{padding:5px 2px;border:1px solid #dbc49e;border-radius:9px;text-align:center;background:#f8efdb;color:#927f62;display:flex;flex-direction:column;align-items:center;gap:3px}
#questPages .life-journey ol li[data-earned=true]{color:#e1a34b;border-color:#a6bf91;background:#e7f1db}
#questPages .life-journey ol li svg{display:block;width:32px;height:35px;opacity:.55}
#questPages .life-journey ol li[data-earned=false] svg path:last-child{display:none}
#questPages .life-journey ol li[data-earned=true] svg{opacity:1;filter:drop-shadow(0 2px #bfa179)}
#questPages .life-journey ol li strong{font-size:11px;color:#685339;white-space:normal;line-height:1.25}
#questPages .life-journey ol li small{font-size:10px;line-height:1.2;margin:0}
@media(max-width:410px){#questPages .life-sheet{padding:7px}#questPages .life-evaluation summary{padding:8px;font-size:13px}#questPages .life-heading h4{font-size:14px}}
`
