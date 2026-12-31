import * as T from 'three'
import type {CatchRow} from '../../../world/wardrobe/bag.ts'
import {fishGuide} from '../../../world/fishing/catalog/fish-guide.ts'
import {fishStage,sideView} from './fish-stage.ts'
import {livery,type Kind} from './fish-livery.ts'
import {seatNames} from '../../online/island-storage.ts'

const notes:Record<Kind,string>={
 eel:'리본처럼 긴 몸을 꼬리까지 찰랑찰랑 흔들어요.',trout:'날렵한 등선과 물살을 가르는 꼬리를 관찰해 봐요.',
 ray:'넓은 양쪽 날개를 따라가면 가느다란 꼬리가 보여요.',flat:'위에서 내려다보면 납작한 몸이 한눈에 들어와요.',
 bream:'높게 솟은 등과 부채처럼 펼쳐진 지느러미가 특징이에요.',carp:'통통한 배 위쪽으로 반짝이는 몸을 살펴봐요.',
 puffer:'동그란 몸 양옆에서 작은 지느러미가 바삐 움직여요.',horse:'꼿꼿이 선 몸 아래로 꼬리가 돌돌 말려 있어요.',
 gar:'길쭉한 주둥이 끝에서 꼬리까지 화살처럼 날씬해요.',guppy:'몸집에 비해 넓은 꼬리가 물결처럼 나풀거려요.',
 catfish:'넓적한 입 양옆을 따라 난 수염을 찾아봐요.',angler:'이마 위에서 흔들리는 작은 등불을 찾아봐요.'
}
const patterns=['별빛 점','세로띠','고리 반점','얼룩','비늘 무늬','가로줄']
const css=`
body:has(#fishBook.fishStudy[open]) :is(#game>:not(#view),.speech){visibility:hidden!important}
#fishBook.fishStudy{inset:0;margin:0;padding:max(14px,env(safe-area-inset-top)) 4vw max(18px,env(safe-area-inset-bottom));width:100%;height:100dvh;max-height:none;max-width:none;border:0;border-radius:0;box-shadow:none;background:none;animation:none;color:#fffbe5;overflow:auto;display:grid;grid-template-rows:auto 1fr;gap:12px;user-select:none;box-sizing:border-box}
#fishBook.fishStudy::backdrop{background:transparent;backdrop-filter:none}
#fishBook.fishStudy button{color:#0c565e;background:#fff9e4;border-radius:13px;min-height:44px;padding:0 17px;font-size:15px;font-weight:bold;box-shadow:0 4px #0a385b33}
#fishBook .studyHead{display:flex;justify-content:space-between;align-items:center;gap:5px;text-shadow:0 1px 5px #014655;font-weight:800}
#fishBook .studyMain{display:grid;grid-template-rows:minmax(190px,1fr) auto;gap:14px;align-items:center}
#fishBook .studyGlass{display:flex;position:relative;align-items:center;justify-content:space-between;height:100%;min-width:0;cursor:grab;touch-action:none}
#fishBook .studyGlass:active{cursor:grabbing}
#fishBook .studyGlass>button{width:42px;height:42px;font:800 30px/1 system-ui;padding:0;background:#f7ffedd9}
#fishBook .studyGlass>span{position:absolute;left:50%;transform:translateX(-50%);top:0;white-space:nowrap;font:600 13px system-ui;padding:5px 14px;border-radius:22px;background:#02536f80}
#fishBook .studyAngles{position:absolute;left:50%;transform:translateX(-50%);bottom:0;display:flex;align-items:center;gap:4px;background:#06466599;padding:4px;border-radius:16px;white-space:nowrap}
#fishBook .studyAngles button{background:transparent;color:white;font-size:14px;padding:0 14px;box-shadow:none;min-height:37px}
#fishBook .studyAngles button[aria-pressed=true]{background:#ffedbf;color:#194951}
#fishBook .studyAngles button:last-child{background:#99f1df;color:#144952}
#fishBook .studyGlass:focus-visible{outline:2px solid #ffedbf;outline-offset:2px;border-radius:20px}
@media(max-aspect-ratio:6/5){#fishBook .studyGlass>button{align-self:flex-end;margin-bottom:0}#fishBook .studyAngles{bottom:0;gap:0}#fishBook .studyAngles button{padding:0 clamp(6px,2.45vw,15px);font-size:13px}}
@media(max-width:355px){#fishBook .studyGlass>button{width:33px}#fishBook .studyAngles button{font-size:12px;padding:0 6px}}
@media(max-height:620px){#fishBook .studyGlass>span{display:none}}
#fishBook .studySheet{position:relative;border:3px solid #fffef6;border-radius:29px;background:#fff8e1;color:#155662;padding:18px 6%;box-shadow:0 5px #b6e0ce,0 14px 26px #00284844;text-align:left;word-break:keep-all;width:min(100%,420px);justify-self:center;box-sizing:border-box}
#fishBook .studySheet small{font-size:13px;color:#a54e2d;font-weight:800}
#fishBook .studySheet h2{font-size:clamp(22px,3.2vh,30px);margin:5px 0}
#fishBook .studySheet h2#bagOwner{color:#155662}
#fishBook .studySheet p{font-size:14px;line-height:1.55;margin:6px 0 10px}
#fishBook .studySheet dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:10px 0;border-block:2px dashed #e5d8b8}
#fishBook .studySheet dt{font-size:12px;color:#5f7465}#fishBook .studySheet dd{font-size:15px;font-weight:800;margin:2px 0 0}
#fishBook .studySheet button{font-size:14px;width:100%;color:white;background:#087373;margin-top:10px}
#fishBook .studySheet .studyGift{font-size:13px;margin-top:11px;font-weight:700}
@media(min-aspect-ratio:6/5){#fishBook .studyMain{grid-template-columns:minmax(0,1fr) min(42vw,420px);grid-template-rows:1fr;gap:4vw}#fishBook .studyGlass{max-height:70vh}}
@media(max-height:540px){#fishBook .studySheet{padding:10px 5%}#fishBook .studySheet p{font-size:12px;margin:3px 0}#fishBook .studySheet dl{padding:5px 0;gap:4px;grid-template-columns:repeat(3,1fr)}#fishBook .studySheet dd{font-size:12px}#fishBook .studySheet h2{font-size:19px}#fishBook .studySheet .studyGift{margin-top:4px}#fishBook.fishStudy{padding-block:8px;gap:5px}}
`
function tide(){
 const c=document.createElement('canvas')
 c.width=960;c.height=780
 const p=c.getContext('2d')!,wash=p.createLinearGradient(0,0,0,780)
 wash.addColorStop(0,'#3fb8be');wash.addColorStop(.28,'#158aab');wash.addColorStop(1,'#082d54')
 p.fillStyle=wash;p.fillRect(0,0,960,780)
 const glow=p.createLinearGradient(0,0,0,580)
 glow.addColorStop(0,'#f0ffeb38');glow.addColorStop(1,'#dcffff00')
 p.fillStyle=glow
 for(const x of [58,145,352,388,600,809,940]){
  p.beginPath();p.moveTo(x,0);p.lineTo(x+20+x%46,0);p.lineTo(x-88,580);p.lineTo(x-229,580);p.fill()
 }
 // Broken highlights from the underside of the water surface.
 for(let i=0;i<180;i++){
  const x=(i*317)%970,y=(i*29%101)**2/108
  p.fillStyle='rgba(227,255,241,'+(.25-y*.002)+')'
  p.beginPath();p.ellipse(x,y,5+i%42,1+i%4,.05*Math.sin(i),0,Math.PI*2);p.fill()
 }
 for(let i=0;i<140;i++){
  const x=i*523%959,y=i*i*107%769,r=1.1+i%17*.19
  p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.strokeStyle='#a5ffff66';p.stroke()
  p.beginPath();p.arc(x,y,r,.9*Math.PI,1.5*Math.PI);p.strokeStyle='#f0ffffa0';p.stroke()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function tank(){
 const stage=fishStage(),water=tide()
 stage.scene.background=water
 const c=document.createElement('canvas')
 c.width=c.height=96
 const p=c.getContext('2d')!,halo=p.createRadialGradient(48,48,0,48,48,48)
 halo.addColorStop(0,'#03275790');halo.addColorStop(.56,'#06346348');halo.addColorStop(1,'#06346300')
 p.fillStyle=halo;p.fillRect(0,0,96,96)
 const shade=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false}))
 shade.position.set(.04,-.57,-.56)
 shade.scale.set(1.5,.19,1)
 stage.scene.add(shade)
 return {...stage,water,shade}
}
export function fishStudy(modal:HTMLDialogElement){
 let world:ReturnType<typeof tank>|undefined,glass:HTMLElement,row:CatchRow,yaw=0,pitch=0
 let expanded=false,exhibiting=false,dirty=true,last=-1,angleIndex=-1
 let previousSize=''
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const opened=()=>modal.open&&modal.classList.contains('fishStudy')
 function open(rows:CatchRow[],first:CatchRow,exhibit:boolean,exit:(item:CatchRow)=>void,visit:(item:CatchRow)=>void){
  world??=tank()
  exhibiting=exhibit
  modal.classList.add('fishStudy')
  modal.innerHTML='<style>'+css+'</style><div class="studyHead"><button id="studyBack">‹ 목록으로</button><span></span></div>'+
   '<div class="studyMain"><div class="studyGlass" tabindex="0" role="group" aria-label="물고기 3D 관찰 · 방향키로 돌리기"><button aria-label="이전 물고기">‹</button><button aria-label="다음 물고기">›</button><span>드래그해서 돌려 보기</span>'+
   '<div class="studyAngles"><button>옆면</button><button>정면</button><button>위에서</button><button>확대</button></div></div>'+
   '<div class="studySheet" aria-live="polite"></div></div>'
  const back=modal.querySelector<HTMLButtonElement>('#studyBack')!
  back.onclick=()=>exit(row);back.focus()
  glass=modal.querySelector('.studyGlass')!
  const angles=glass.querySelectorAll<HTMLButtonElement>('.studyAngles button')
  function select(angle:number){
   angleIndex=angle
   angles.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===3?expanded:angle===i)))
   angles[3]!.textContent=expanded?'축소':'확대'
   dirty=true
  }
  angles.forEach((button,i)=>button.onclick=()=>{
   if(i===3){
    expanded=!expanded
    select(angleIndex)
   }else{
    yaw=i===1?Math.PI/2:0;pitch=i===2?Math.PI/2:0
    select(i)
   }
  })
  function turn(dx:number,dy:number){
   yaw+=dx
   pitch=T.MathUtils.clamp(pitch+dy,-Math.PI/2,Math.PI/2)
   select(-1)
  }
  glass.dataset.arrows='own';glass.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
    e.preventDefault()
    turn(e.key==='ArrowRight'?.18:e.key==='ArrowLeft'?-.18:0,e.key==='ArrowDown'?.18:e.key==='ArrowUp'?-.18:0)
   }
  }
  let x=0,y=0
  glass.onpointerdown=e=>{
   if(!e.isPrimary||(e.target as HTMLElement).closest('button'))return
   x=e.clientX;y=e.clientY;glass.setPointerCapture(e.pointerId)
  }
  glass.onpointermove=e=>{
   if(!glass.hasPointerCapture(e.pointerId))return
   turn((e.clientX-x)*6/glass.clientWidth,(e.clientY-y)*4/glass.clientHeight)
   x=e.clientX;y=e.clientY
  }
  const sheet=modal.querySelector<HTMLElement>('.studySheet')!
  function choose(i:number){
   row=rows[(i+rows.length)%rows.length]!
   const data=fishGuide(row,exhibit),skin=livery(row.f.name,row.f.color)
   world!.shade.visible=data.known
   const [tilt,angle]=sideView(row.f)
   yaw=angle;pitch=tilt;expanded=false;select(-1)
   modal.querySelector('.studyHead span')!.textContent='물고기 도감　'+(rows.indexOf(row)+1)+' / '+rows.length
   const pair=(name:string,value:string)=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>'
   sheet.innerHTML='<small>No. '+data.no+'　'+data.rarity+(data.known?' · '+patterns[skin.motif]:'')+'</small><h2 id="bagOwner">'+data.title+'</h2>'+
    '<p>'+(data.known?notes[skin.kind]:'그림자를 잘 기억해 둬요. '+data.island+'에서 직접 낚으면 이름과 색이 드러나요.')+'</p><dl>'+
    pair('사는 곳',data.island)+(data.gear?pair('필요 장비',data.gear):'')+(data.habitat?pair('서식 수역',data.habitat):'')+pair('출현 시간 · 한국',data.hours)+pair('몸길이',data.range)+pair('내 최고 기록',data.best)+
    pair('누적 · 보유',data.total+'마리 · '+data.kept+'마리')+pair('한 마리 판매가',data.sale+'마일')+'</dl>'
   if(row.donor>=0&&data.known){
    const go=document.createElement('button')
    go.textContent=seatNames()[row.donor]+' 기증 · 수족관에서 보기'
    go.onclick=()=>visit(row);sheet.append(go)
   }else{
    const gift=document.createElement('div');gift.className='studyGift'
    gift.textContent=data.kept?'가방의 물고기 탭에서 한 마리를 기증할 수 있어요.':'낚싯대와 지렁이 한 마리를 준비해요.'
    sheet.append(gift)
   }
  }
  glass.querySelectorAll<HTMLButtonElement>(':scope>button').forEach((b,i)=>{
   b.hidden=rows.length===1;b.onclick=()=>choose(rows.indexOf(row)+(i?1:-1))
  })
  choose(rows.indexOf(first))
 }
 function draw(renderer:T.WebGLRenderer,t:number){
  if(!opened()||!world)return false
  if(document.hidden)return true
  if(!dirty&&t>=last&&t-last<1/30)return true
  const {scene,camera,water,shade}=world
  const rect=glass.getBoundingClientRect(),w=innerWidth,h=innerHeight
  if(rect.width<100||rect.height<110)return true
  if(reduce.matches){
   const size=[w,h,rect.width,rect.height,rect.top,rect.left].join(',')
   if(!dirty&&previousSize===size)return true
   previousSize=size
  }else previousSize=''
  const time=reduce.matches?0:t,zoom=expanded?1.27:1
  const padding=w/h>1.2?86:16
  const bob=Math.sin(time*1.43)*5
  water.repeat.set(Math.min(1,w/h*780/960),Math.min(1,h/w*960/780))
  water.offset.x=(1-water.repeat.x)/2;water.offset.y=1-water.repeat.y
  world.pose(row,exhibiting,4+time*.76,pitch,yaw+(angleIndex<0?Math.sin(time*.8)*.082:0))
  world.frame(w,h,rect.left+rect.width/2,rect.top+rect.height/2-10+bob,(rect.width-padding)*zoom,(rect.height-92)*zoom)
  shade.position.y=-.57-bob*.008
  renderer.render(scene,camera)
  dirty=false;last=t
  return true
 }
 function close(){
  if(!world)return
  world.dispose()
  world.water.dispose()
  world.shade.material.map?.dispose()
  world.shade.material.dispose()
  world=undefined
 }
 return {open,opened,draw,close}
}
