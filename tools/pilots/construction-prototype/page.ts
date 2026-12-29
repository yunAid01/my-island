import {cost,materials,projects,items,paintPalette,type ProjectKind,type ItemKind,type Material} from '../../../src/world/construction/catalog.ts'
import {command,target,progress,type Board} from '../../../src/world/construction/project.ts'
import {editPlacement,recoverPlacement,fenceDraft,type EditState,type Yard,type Point} from '../../../src/world/construction/placement.ts'
import {homeAction,moveFish,type House,type FishLedger} from '../../../src/world/construction/home.ts'
import {staging} from './scene.ts'
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as T
const value=(id:string)=>get<HTMLSelectElement>(id).value
const members=['a','b','c','d','e']
let board:Board={worldId:'pilot',revision:0,members,wallets:Object.fromEntries(members.map(id=>[id,cost(100,100,100,1000)])),reserved:[],history:[]}
let house:House={worldId:'pilot',owner:'a',level:0,paint:paintPalette[0],balance:1000,revision:0}
let edits:EditState={placed:[],stock:Object.fromEntries(Object.keys(items).map(k=>[k,8]))}
let fish:FishLedger={worldId:'pilot',revision:0,fish:[{id:'fish1',species:'붕어',owner:'a',location:'bag'}]}
let now=Date.now(),sequence=0,selected:Point={x:4,z:4},yaw=0,fenceStart:Point|null=null
const yard:Yard={bounds:{x:5.5,z:4.3,w:8,d:11,yaw:0},clear:[{x:5.65,z:-1,w:6,d:1,yaw:0}],heightAt:(x,z)=>z>8.3?null:0,water:-.2}
for(const [i,kind,x,z] of [[0,'flowers',6.3,2.7],[1,'tree',8,5.5],[2,'tank',8,1.1],[3,'lantern',9,6.8],[4,'dock',6,7.8]] as const){
 const next=editPlacement(edits,yard,{id:'sample-'+i,kind,x,z,yaw:0});if(next)edits=next
}
const initialCount=edits.placed.length
const message=(msg:string)=>{get('message').textContent=msg}
const stage=staging(get('stage'),p=>{selected=p;get('point').textContent=p.x.toFixed(2)+' / '+p.z.toFixed(2);message('위치를 선택했습니다.')})
const opt=(sel:string,values:readonly {id:string,label:string}[])=>{get<HTMLSelectElement>(sel).replaceChildren(...values.map(v=>{const e=document.createElement('option');e.value=v.id;e.textContent=v.label;return e}))}
opt('project',Object.entries(projects).map(([id,v])=>({id,label:v.name})));opt('item',Object.entries(items).map(([id,v])=>({id,label:v.name})));opt('actor',members.map((id,i)=>({id,label:'주민 '+(i+1)})));opt('material',materials.map((id,i)=>({id,label:['목재','철','돌','마일'][i]!})))
const btn=(id:string,fn:()=>void)=>get<HTMLButtonElement>(id).onclick=fn
const act=(cmd:Parameters<typeof command>[2])=>{const next=command(board,{worldId:board.worldId,actor:value('actor'),revision:board.revision,now},cmd);if(next){board=next;message('반영했습니다.')}else message('조건에 맞지 않거나 잔액이 부족합니다.');draw()}
const home=(cmd:Parameters<typeof homeAction>[2])=>{const n=homeAction(house,{worldId:house.worldId,actor:'a',revision:house.revision,now},cmd);if(n){house=n;message('내 집에 반영했습니다.')}else message('공사 중이거나 조건이 맞지 않습니다.');draw()}
btn('propose',()=>act({type:'propose',id:'project-'+(++sequence),site:'shore-'+sequence,kind:value('project') as ProjectKind}))
btn('yes',()=>act({type:'vote',vote:'yes'}));btn('no',()=>act({type:'vote',vote:'no'}))
btn('role',()=>act({type:'role',material:value('material') as Material}))
btn('donate',()=>act({type:'donate',material:value('material') as Material,amount:Number(get<HTMLInputElement>('amount').value)}))
btn('finish',()=>act({type:'finish'}));btn('cancel',()=>act({type:'cancel'}));btn('upgrade',()=>home({type:'upgrade'}));btn('finishhouse',()=>home({type:'finish'}))
btn('time',()=>{now+=3600_000;message('검수 전용: 시각 +1시간');draw()})
btn('rotate',()=>{yaw+=Math.PI/4;get('angle').textContent=(Math.round(yaw*180/Math.PI)%360)+'°'})
btn('camera',()=>stage.turn())
btn('place',()=>{
 const change=editPlacement(edits,yard,{id:'item-'+(++sequence),kind:value('item') as ItemKind,...selected,yaw},get<HTMLInputElement>('snap').checked?.5:0)
 if(change){edits=change;message('접지·경계 확인 후 배치했습니다.')}else message('충돌·접지 또는 보관 수량을 확인하세요.');draw()
})
btn('fenceStart',()=>{fenceStart=selected;message('울타리 시작점 저장. 끝점을 고르세요.')})
btn('fenceEnd',()=>{if(!fenceStart){message('시작점부터 선택하세요.');return}
 const drafts=fenceDraft('fence-'+(++sequence),[fenceStart,selected]);let n=edits
 if(!drafts.length){message('1m 단위 구간을 선택하세요.');return}
 for(const draft of drafts){const v=editPlacement(n,yard,draft);if(!v){message('울타리 전체 배치를 취소했습니다. 충돌/수량 확인.');return}n=v}
 edits=n;fenceStart=null;draw();message('울타리가 연결됐습니다.')
})
btn('recover',()=>{const last=edits.placed.at(-1),n=last&&recoverPlacement(edits,last.id);if(n){edits=n;draw()}})
for(const color of paintPalette){const e=document.createElement('button');e.title='외벽 페인트';e.setAttribute('aria-label','외벽 '+color.toString(16));e.style.background='#'+color.toString(16);e.onclick=()=>home({type:'paint',color});get('paint').append(e)}
btn('personal',()=>transfer('personal'));btn('public',()=>transfer('public'));btn('fishback',()=>transfer('bag'))
function transfer(to:'bag'|'personal'|'public'){
 const f=moveFish(fish,{worldId:'pilot',actor:'a',revision:fish.revision,now},'fish1',to)
 if(f){fish=f;message('물고기 상태 반영 (중복 없음)')}else message('기증 완료/권한/현재 상태를 확인하세요.');draw()
}
function hours(ms:number){return Math.ceil(Math.max(0,ms)/60000)+'분'}
let projectKey='',houseKey='',yardKey=''
function draw(){
 const p=board.project,k=p?.kind??value('project') as ProjectKind,phase=p?.phase??'voting',f=p?progress(p,now):0,pkey=[k,phase,Math.floor(f*20)].join('/')
 if(pkey!==projectKey){stage.updateProject(k,phase,f);projectKey=pkey}
 const hkey=[house.level,house.paint].join('/');if(hkey!==houseKey){stage.updateHouse(house.level,house.paint);houseKey=hkey}
 const ykey=JSON.stringify(edits.placed);if(ykey!==yardKey){stage.updateYard(edits.placed);yardKey=ykey}
 const required=target(board,k),w=board.wallets[value('actor')]!
 const labels=['목재','철','돌','마일']
 get('funding').textContent=materials.map((m,i)=>labels[i]+' '+(p?.funded[m]??0)+' / '+required[m]+' (내 '+w[m]+')').join(' · ')
 const phaseName={voting:'주민 투표',funding:'펀딩',building:'공사 중',complete:'완공',cancelled:'취소'}[phase]
 get('phase').textContent=(p?'찬성 '+Object.values(p.votes).filter(v=>v==='yes').length+'/'+members.length+' · ':'')+phaseName+(p?.finishedAt&&phase==='building'?' · 남은 '+hours(p.finishedAt-now):'')
 get('house').textContent='증축 '+house.level+'단계 · '+house.balance+'마일'+(house.job?' · 남은 '+hours(house.job.finishedAt-now):'')
 get('fish').textContent='붕어 · '+({bag:'가방',personal:'개인 수족관',public:'공동 아쿠아리움'}[fish.fish[0]!.location])
 get('stock').textContent='선택 장식 보유 '+(edits.stock[value('item') as ItemKind]??0)+'개 · 배치 '+edits.placed.length+'개'
 stage.draw()
}
get('project').onchange=draw;get('actor').onchange=draw;get('item').onchange=draw
get('point').textContent='4.00 / 4.00';get('stock').dataset.initial=String(initialCount);draw()
