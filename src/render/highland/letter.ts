import {letterRound} from '../../world/mail/gull-letters.ts'

const css=`
#gullLetter{border:0;padding:0;background:none;max-width:min(430px,92vw);width:92vw;color:#4d4034;overflow:visible}
#gullLetter::backdrop{background:linear-gradient(#16355933,#16355988)}
#gullLetter article{background:#fffaf0;border-radius:18px;padding:22px 22px 18px;box-shadow:0 18px 50px #0b203866;border:1px solid #ecd9b4;max-height:84vh;overflow:auto;animation:gullUnfold .55s ease-out}
#gullLetter .to{margin:0;font-size:14px;color:#7a6852}
#gullLetter h2{margin:6px 0 14px;font-size:22px;color:#2f5f7c}
#gullLetter .words{margin:0;padding:14px 0;font-size:18px;line-height:1.9;white-space:pre-line;word-break:keep-all;border-block:1px dashed #e2cda3}
#gullLetter .from{margin:12px 0 16px;text-align:right;font-size:15px;color:#7a6852}
#gullLetter .choices{display:grid;gap:8px}
#gullLetter button{min-height:46px;border-radius:13px;border:1px solid #d9c194;background:#fff3d6;color:#4d4034;font:700 16px system-ui,sans-serif;padding:8px 14px}
#gullLetter button.main{background:#2f7ea1;border-color:#2f7ea1;color:#fff}
#gullLetter button:focus-visible{outline:3px solid #f0a24a;outline-offset:2px}
@keyframes gullUnfold{from{transform:perspective(700px) rotateX(-70deg);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){#gullLetter article{animation:none}}`
type Mail={me:()=>number,names:readonly string[],open?:(box:number)=>void}
// One comforting letter at a time. Letters between friends stay in the village
// post office; from here you can open your own box or write to somebody.
export function gullLetter(mail:Mail){
 const draw=letterRound();let sheet:HTMLDialogElement|undefined,done:(()=>void)|undefined
 function add<K extends keyof HTMLElementTagNameMap>(to:Element,tag:K,name='',text=''){const e=document.createElement(tag);if(name)e.className=name;e.textContent=text;to.append(e);return e}
 function close(){if(!sheet?.open)return;sheet.close();sheet.replaceChildren();const f=done;done=undefined;f?.()}
 function make(){
  add(document.head,'style','',css);const d=add(document.body,'dialog');d.id='gullLetter';d.setAttribute('aria-label','갈매기가 가져온 편지')
  d.onkeydown=e=>e.stopPropagation();d.oncancel=e=>{e.preventDefault();close()}
  return d
 }
 return {
  open:()=>!!sheet?.open,
  show(after:()=>void,stand:()=>void){
   sheet??=make();if(sheet.open)return
   done=after
   const paper=add(sheet,'article'),l=draw(),me=mail.me()
   add(paper,'p','to',(mail.names[me]??'꾸익섬 친구')+'에게');add(paper,'h2','',l.title);add(paper,'p','words',l.text);add(paper,'p','from','바다 건너, 갈매기 우체부가')
   const row=add(paper,'div','choices'),button=(text:string,run:()=>void,name='')=>{const b=add(row,'button',name,text);b.type='button';b.onclick=run;return b}
   function choices(){
    row.replaceChildren()
    button('바다 더 보기',close,'main').focus()
    if(mail.open){button('친구가 보낸 편지 읽기',()=>{close();mail.open!(me)});button('친구에게 위로 편지 쓰기',friends)}
    button('일어나기',()=>{close();stand()})
   }
   function friends(){
    row.replaceChildren()
    mail.names.forEach((name,i)=>{if(i!==me)button(name+'에게',()=>{close();mail.open!(i)})})
    button('돌아가기',choices)
   }
   choices();sheet.showModal()
  }
 }
}
