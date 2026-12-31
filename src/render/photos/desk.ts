import {cleanWord,emptyDecor,filters,frames,inks,lineLimit,markLimit,penWidths,pointLimit,stickers,thumbMax,validDecor,wordLength,wordLimit,type Decor,type Mark,type Word} from '../../world/photos/album.js'
import {compose,filterNames,finished,frameNames,jpeg,layout,loadPhoto,reach} from './compose.ts'
import {handle,itemOf,pick,placeOf,setPlace,twist,type Chosen,type Size} from './hands.ts'
import {button,el} from './look.ts'
import {stickerNames,stickerPicture} from './sticker-art.ts'

// The decorating desk: the picture on top, one tray of things below it.
const tabs={frame:'액자',filter:'색감',marks:'스티커',lines:'펜',words:'글씨'}
type Tab=keyof typeof tabs
export async function photoDesk(page:HTMLElement,image:string,start:Decor,done:(result?:{decor:Decor,thumb:string})=>Promise<string>){
 const photo=await loadPhoto(image),k=Math.min(1,900/Math.max(photo.naturalWidth,photo.naturalHeight))
 const pw=Math.round(photo.naturalWidth*k),ph=Math.round(photo.naturalHeight*k),short=Math.min(pw,ph)
 let decor=structuredClone(start),chosen:Chosen,tab:Tab='frame',ink=0,nib=1,version=0,saving=false,pen:number[]|undefined
 const past:Decor[]=[],canvas=el('canvas'),g=canvas.getContext('2d')!
 const stage=el('div',{className:'pbStage'}),tray=el('div',{className:'pbTray'}),nav=el('nav'),note=el('p',{className:'pbNote'})
 const size=():Size=>({w:canvas.width,h:canvas.height,s:short})
 const extent=(item:Mark|Word)=>reach(g,item,placeOf(item)[2],short)
 const remember=()=>{past.push(structuredClone(decor));if(past.length>40)past.shift();undo.disabled=false}
 const say=(text:string)=>{note.textContent=text}
 let busy=false,again=false
 // At most one drawing under way; a newer wish waits for it and then replaces it.
 async function draw(){
  if(busy){again=true;return}
  busy=true
  do{
   again=false;const mine=++version,box=layout(pw,ph,decor.frame)
   if(canvas.width!==box.w||canvas.height!==box.h){canvas.width=box.w;canvas.height=box.h}
   await compose(g,photo,pw,ph,decor,()=>mine===version)
   const item=itemOf(decor,chosen)
   if(item){
    const [x,y,,turn]=placeOf(item),r=extent(item),h=handle(item,size(),extent)
    g.save();g.translate(x/1000*canvas.width,y/1000*canvas.height);g.rotate(turn*Math.PI/180);g.setLineDash([9,7]);g.lineWidth=3;g.strokeStyle='#23766b';g.strokeRect(-r.x,-r.y,r.x*2,r.y*2);g.restore()
    g.save();g.fillStyle='#23766b';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(h.x,h.y,15,0,7);g.fill();g.stroke();g.lineWidth=3;g.beginPath();g.arc(h.x,h.y,6,.4,5.2);g.stroke();g.restore()
   }
  }while(again)
  busy=false;tools.hidden=!chosen
 }
 function choose(c:Chosen){chosen=c;void draw()}
 function change(run:()=>void){remember();run();void draw()}
 const at=(e:PointerEvent)=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*canvas.width,y:(e.clientY-r.top)/r.height*canvas.height}}
 const share=(p:{x:number,y:number})=>({x:Math.round(Math.max(0,Math.min(1,p.x/canvas.width))*1000),y:Math.round(Math.max(0,Math.min(1,p.y/canvas.height))*1000)})
 let hold:{id:number,from:{x:number,y:number},was:[number,number,number,number],turn:boolean,moved:boolean}|undefined
 canvas.onpointerdown=e=>{
  if(hold||pen||saving)return
  const p=at(e),q=share(p);canvas.setPointerCapture(e.pointerId)
  if(tab==='lines'){
   const used=decor.lines.reduce((n,l)=>n+l[2].length/2,0)
   if(decor.lines.length>=lineLimit||used>pointLimit-60)return say('펜으로는 여기까지 그릴 수 있어. 되돌리기로 조금 지우고 그려 줘.')
   remember();pen=[q.x,q.y];decor.lines.push([ink,nib,pen]);void draw();return
  }
  const now=itemOf(decor,chosen),h=now&&handle(now,size(),extent),near=canvas.width/canvas.getBoundingClientRect().width*24
  const turn=!!h&&Math.hypot(h.x-p.x,h.y-p.y)<near
  if(!turn)chosen=pick(decor,q.x,q.y,size(),extent)
  const item=itemOf(decor,chosen)
  if(item)hold={id:e.pointerId,from:p,was:placeOf(item),turn,moved:false}
  void draw()
 }
 canvas.onpointermove=e=>{
  const p=at(e),q=share(p)
  if(pen){
   const used=decor.lines.reduce((n,l)=>n+l[2].length/2,0)
   if(used<pointLimit&&Math.hypot(q.x-pen.at(-2)!,q.y-pen.at(-1)!)>=7){pen.push(q.x,q.y);void draw()}
   return
  }
  const item=itemOf(decor,chosen);if(!hold||hold.id!==e.pointerId||!item)return
  if(!hold.moved){if(Math.hypot(p.x-hold.from.x,p.y-hold.from.y)<4)return;hold.moved=true;remember()}
  if(hold.turn)twist(item,hold.from,p,hold.was,size())
  else setPlace(item,hold.was[0]+(p.x-hold.from.x)/canvas.width*1000,hold.was[1]+(p.y-hold.from.y)/canvas.height*1000,hold.was[2],hold.was[3])
  void draw()
 }
 canvas.onpointerup=canvas.onpointercancel=()=>{hold=undefined;pen=undefined}
 const scaled=(by:number,turn=0)=>{const item=itemOf(decor,chosen);if(item)change(()=>{const [x,y,s,t]=placeOf(item);setPlace(item,x,y,s*by,t+turn)})}
 const tools=el('div',{className:'pbTools',hidden:true},button('작게',()=>scaled(1/1.18)),button('크게',()=>scaled(1.18)),button('돌리기',()=>scaled(1,15)),
  button('떼기',()=>{const c=chosen;if(c)change(()=>{decor[c.list].splice(c.at,1);chosen=undefined})}))
 const put=(kind:number)=>{
  if(decor.marks.length>=markLimit)return say('스티커는 '+markLimit+'개까지 붙일 수 있어.')
  const n=decor.marks.length
  change(()=>{decor.marks.push([kind,500+(n%5-2)*70,480+(n%3-1)*80,260,(n%3-1)*8]);chosen={list:'marks',at:n}})
 }
 function inkRow(pressed:(i:number)=>void){
  return inks.map((c,i)=>{const b=button('',()=>{ink=i;pressed(i);fill()},'ink');b.style.background=c;b.ariaLabel='색 '+(i+1);b.ariaPressed=String(ink===i);return b})
 }
 function card(name:string,on:boolean,run:()=>void,paint:(c:HTMLCanvasElement)=>void){
  const c=el('canvas',{width:140,height:124}),b=button(name,run,'pic');b.prepend(c);b.ariaPressed=String(on);paint(c);return b
 }
 const small=(make:Partial<Decor>)=>(c:HTMLCanvasElement)=>{void finished(image,{...emptyDecor(),...make},132).then(f=>{const s=Math.min(140/f.width,124/f.height);c.getContext('2d')!.drawImage(f,(140-f.width*s)/2,(124-f.height*s)/2,f.width*s,f.height*s)})}
 function fill(){
  for(const b of nav.children)(b as HTMLElement).ariaCurrent=String((b as HTMLElement).dataset.tab===tab)
  if(tab==='frame')tray.replaceChildren(...frames.map((n,i)=>card(frameNames[n]!,decor.frame===i,()=>{change(()=>{decor.frame=i});fill()},small({frame:i}))))
  if(tab==='filter')tray.replaceChildren(...filters.map((n,i)=>card(filterNames[n]!,decor.filter===i,()=>{change(()=>{decor.filter=i});fill()},small({filter:i}))))
  if(tab==='marks')tray.replaceChildren(...stickers.map((n,i)=>{const b=card(stickerNames[n]!,false,()=>put(i),c=>{void stickerPicture(i).then(p=>c.getContext('2d')!.drawImage(p,8,0,124,124))});b.removeAttribute('aria-pressed');return b}))
  if(tab==='lines')tray.replaceChildren(...penWidths.map((w,i)=>{const dot=el('i'),b=button('',()=>{nib=i;fill()},'nib');dot.style.width=dot.style.height=8+w*.75+'px';b.append(dot);b.ariaLabel=['가는 펜','보통 펜','굵은 펜'][i]!;b.ariaPressed=String(nib===i);return b}),...inkRow(()=>{}))
  if(tab==='words'){
   const input=el('input',{maxLength:wordLength,placeholder:'하고 싶은 말',enterKeyHint:'done',ariaLabel:'사진에 쓸 글씨'})
   const write=()=>{
    const text=cleanWord(input.value);if(!text)return input.focus()
    if(decor.words.length>=wordLimit)return say('글씨는 '+wordLimit+'줄까지 쓸 수 있어.')
    const n=decor.words.length;input.value=''
    change(()=>{decor.words.push([text,ink,500,Math.max(150,860-n*110),190,0]);chosen={list:'words',at:n}})
   }
   input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();write()}}
   tray.replaceChildren(input,button('쓰기',write,'main'),...inkRow(i=>{const w=chosen?.list==='words'?decor.words[chosen.at]:undefined;if(w)change(()=>{w[1]=i})}))
  }
 }
 for(const [id,name] of Object.entries(tabs)){const b=button(name,()=>{tab=id as Tab;say(tab==='lines'?'사진 위에 손가락으로 그려 봐.':'');if(tab==='lines')choose(undefined);tray.scrollLeft=0;fill()});b.dataset.tab=id;nav.append(b)}
 const undo=button('되돌리기',()=>{const last=past.pop();if(last){decor=last;chosen=undefined;undo.disabled=!past.length;void draw();fill()}});undo.disabled=true
 const leave=button('그만두기',()=>{if(past.length&&leave.className!=='warn'){leave.className='warn';leave.textContent='저장 안 하고 나가기';setTimeout(()=>{leave.className='';leave.textContent='그만두기'},4000)}else void done()})
 const save=button('저장',async()=>{
  if(saving)return
  saving=save.disabled=true;say('사진을 완성하는 중이야…')
  try{
   if(!validDecor(decor))throw Error('invalid')
   const problem=await done({decor,thumb:jpeg(await finished(image,decor,300),thumbMax,.8)})
   if(problem)say(problem)
  }catch{say('저장하지 못했어. 잠시 뒤에 다시 눌러 줘.')}
  saving=save.disabled=false
 },'main')
 stage.append(canvas,tools);page.replaceChildren(el('div',{className:'pbHead'},el('h2',{},'사진 꾸미기'),undo,leave,save),note,stage,nav,tray)
 fill();await draw()
 return {leave:()=>leave.click()}
}
