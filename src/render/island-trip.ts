import {stationLines,type IsleId} from '../world/station-lines.ts'

// A trip to one of the three far islands. The island opens in its own frame over
// the game, so leaving it gives back every bit of memory it used.
type Cargo={v:string,parts:number,size:number}
type Handover={model:Promise<Blob>,arrived:()=>void,fail:()=>void}
const css=`
#islandTrip{position:fixed;inset:0;z-index:90;display:grid;grid-template-rows:auto 1fr;background:#a9cbe6;color:#5f4636}
#islandTrip[hidden]{display:none}
#islandTrip .top{display:flex;align-items:center;gap:12px;padding:calc(6px + env(safe-area-inset-top)) 12px 6px;background:#fffaea}
#islandTrip button{min-height:44px;padding:0 18px;border:0;border-radius:14px;background:#ffdf93;color:#5b3a2b;font:inherit;font-weight:800;white-space:nowrap;cursor:pointer;box-shadow:0 3px 0 #dcb765}
#islandTrip button:focus-visible{outline:3px solid #f0a23a;outline-offset:2px}
#islandTrip b{font-size:18px;white-space:nowrap}
#islandTrip .view{position:relative;min-height:0}
#islandTrip iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#islandTrip .wait{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;background:#a9cbe6;font-size:17px;font-weight:800;text-align:center}
#islandTrip .wait[hidden]{display:none}
#islandTrip progress{width:min(260px,70vw);height:14px;accent-color:#3f9a8c}
`
export function islandTrip(ticket:string,reset:()=>void,notice:(text:string)=>void){
 const box=document.createElement('section');box.id='islandTrip';box.hidden=true
 box.innerHTML='<style>'+css+'</style><div class="top"><button data-trip-home>꾸익역으로</button><b></b></div><div class="view"><div class="wait"><span role="status"></span><progress max="1"></progress><button data-trip-retry>다시 해보기</button></div></div>'
 document.body.append(box)
 const find=<E extends HTMLElement>(q:string)=>box.querySelector<E>(q)!
 const title=find('b'),wait=find('.wait'),text=find('span'),bar=find<HTMLProgressElement>('progress'),again=find<HTMLButtonElement>('[data-trip-retry]'),home=find<HTMLButtonElement>('[data-trip-home]')
 let trip:AbortController|undefined,frame:HTMLIFrameElement|undefined
 const ask=async(id:IsleId,part:string,signal:AbortSignal)=>{
  const reply=await fetch('/api/islands?id='+id+'&part='+part,{headers:{Authorization:'Bearer '+ticket},signal})
  if(reply.status===401)throw Error('다녀온 지 오래됐어요. 게임에 다시 들어오면 출발할 수 있어요.')
  if(!reply.ok||!reply.body)throw Error()
  return reply
 }
 async function load(id:IsleId,signal:AbortSignal){
  const page=await ask(id,'page',signal),cargo=JSON.parse(page.headers.get('X-Island-Cargo')??'') as Cargo,html=await page.text()
  let got=0
  const parts=await Promise.all(Array.from({length:cargo.parts},async(_,i)=>{
   const reader=(await ask(id,i+'&v='+cargo.v,signal)).body!.getReader(),pieces:Uint8Array<ArrayBuffer>[]=[]
   for(;;){const {done,value}=await reader.read();if(done)return pieces;pieces.push(value);got+=value.length;bar.value=got/cargo.size}
  }))
  if(got!==cargo.size)throw Error()
  return {html,model:new Blob(parts.flat())}
 }
 const clear=()=>{trip?.abort();trip=undefined;frame?.remove();frame=undefined;delete (window as {islandCargo?:Handover}).islandCargo}
 function lost(why:string){
  clear();wait.hidden=false;bar.hidden=true;again.hidden=false
  text.textContent=why||'섬까지 가는 길이 끊겼어요. 잠시 후 다시 해보세요.'
 }
 function go(id:IsleId){
  if(!ticket){notice('지금은 이 섬으로 가는 열차가 없어. 다시 접속해 줘.');return}
  clear();reset();const now=trip=new AbortController(),name=stationLines.find(l=>l.id===id)!.name
  title.textContent=name;text.textContent=name+(id==='dankook'?'으로':'로')+' 가는 중'
  box.hidden=wait.hidden=bar.hidden=false;again.hidden=true;bar.value=0;home.focus();again.onclick=()=>go(id)
  void load(id,now.signal).then(({html,model})=>{
   if(trip!==now)return
   text.textContent=name+'에 거의 다 왔어요'
   const view=frame=document.createElement('iframe');view.title=name;view.srcdoc=html;let ready=false
   ;(window as {islandCargo?:Handover}).islandCargo={model:Promise.resolve(model),
    arrived:()=>{
     if(frame!==view)return
     ready=true;wait.hidden=true
     // Keyboard events in a srcdoc iframe stay in its document.
     view.contentDocument?.addEventListener('keydown',exitKey,{signal:now.signal})
     view.focus()
    },fail:()=>{if(!ready&&frame===view)lost('이 기기에서 섬을 펼치지 못했어요. 다른 창을 닫고 다시 해보세요.')}}
   wait.before(view)
  }).catch((err:Error)=>{if(trip===now)lost(err.message.includes('요.')?err.message:'')})
 }
 home.onclick=()=>{clear();box.hidden=true;reset();notice('꾸익역에 돌아왔어!')}
 function exitKey(e:KeyboardEvent){
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();home.click()}
 }
 box.addEventListener('keydown',e=>{e.stopPropagation();exitKey(e)})
 return {open:()=>!box.hidden,go}
}
