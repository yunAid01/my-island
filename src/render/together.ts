import {matches,type Trip,type Pose} from '../world/pair.ts'
import {names} from '../world/terrain.ts'
export function together(peer:()=>Pose|null,canJoin:()=>boolean,
 dock:(index:number,variant:number,arrived:()=>void)=>void,walking:()=>boolean,
 cancelWalk:()=>void,sail:()=>void,reset:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='together'
 dialog.innerHTML='<b></b><p></p><button>같이 가기</button> <button>취소</button>'
 document.body.append(dialog)
 const yes=dialog.querySelector('button')!,no=dialog.querySelectorAll('button')[1]!
 let local:Trip|undefined,incoming:Trip|undefined,deadline=0,seen=''
 function show(message:string,choice=false){
  reset()
  const plan=local??incoming
  dialog.querySelector('b')!.textContent=plan?names[plan.index]+' · 지형 '+(plan.variant+1):'같이 가기'
  dialog.querySelector('p')!.textContent=message
  yes.hidden=!choice
  no.textContent=choice?'다음에':local?'취소':'닫기'
  if(!dialog.open)dialog.showModal()
 }
 function end(message=''){
  if(local?.stage==='walk')cancelWalk()
  local=incoming=undefined
  dialog.close()
  if(message)show(message)
 }
 function cancel(){
  const plan=local??incoming
  end()
  if(plan){local={...plan,stage:'decline'};deadline=Date.now()+3500}
 }
 no.onclick=cancel
 dialog.oncancel=e=>{e.preventDefault();cancel()}
 function ask(index:number,variant:number){
  if(peer()?.zone!=='home'){show('상대가 본섬에 돌아오면 다시 시도해 줘.');return}
  local={index,variant,id:crypto.randomUUID(),stage:'offer'}
  deadline=Date.now()+30000
  show('상대의 수락을 기다리고 있어.')
 }
 yes.onclick=()=>{
  if(!incoming||!matches(incoming,peer()?.trip)||peer()?.trip?.stage!=='offer'||!canJoin()){end('초대가 만료됐어.');return}
  local={...incoming,stage:'accept'}
  incoming=undefined
  show('함께 출발할 준비 중이야.')
 }
 function begin(plan:Trip){
  dialog.close()
  local={...plan,stage:'walk'}
  deadline=Date.now()+90000
  dock(plan.index,plan.variant,()=>{
   if(local?.stage!=='walk')return
   local.stage='ready'
   show('부두에서 친구를 기다리고 있어.')
  })
 }
 function tick(){
  const other=peer(),remote=other?.trip
  const available=other?.zone==='home'
  for(const id of ['depart','board']){
   const b=document.getElementById(id)!
   if(b.style.display!==(available?'':'none'))b.style.display=available?'':'none'
  }
  if(local?.stage==='sail'||local?.stage==='decline'){
   if(Date.now()>deadline)local=undefined
   return
  }
  if((local||incoming)&&Date.now()>deadline){end('시간이 지나 초대가 끝났어.');return}
  if(incoming){
   if(!available||!matches(incoming,remote)||remote?.stage!=='offer')end()
   return
  }
  if(!local){
   if(available&&remote?.stage==='offer'&&remote.id!==seen&&canJoin()&&!dialog.open){
    seen=remote.id;incoming=remote;deadline=Date.now()+30000
    show('친구가 초대했어. 같이 떠날까?',true)
   }
   return
  }
  const same=matches(local,remote)
  if(!available&&!(same&&remote?.stage==='sail')){end('상대가 본섬을 떠났거나 연결이 끊겼어.');return}
  if(local.stage==='walk'&&!walking()){cancel();return}
  if(!same){
   if(local.stage!=='offer'||remote?.stage==='offer')end('초대가 취소됐어. 다시 시도해 줘.')
   return
  }
  if(!remote||remote.stage==='decline'){end('이번에는 같이 가지 않기로 했어.');return}
  if(local.stage==='offer'&&remote.stage==='accept'||local.stage==='accept'&&['walk','ready'].includes(remote.stage)){
   begin(local)
  }else if(local.stage==='ready'&&['ready','sail'].includes(remote.stage)){
   local.stage='sail';deadline=Date.now()+12000;dialog.close();sail()
  }
 }
 return {ask,tick,blocked:()=>dialog.open,packet:()=>local?{...local}:undefined}
}
