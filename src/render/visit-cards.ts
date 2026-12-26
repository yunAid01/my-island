// The two small cards of a house call: what to do at a friend's door, and the
// question that appears on the owner's screen without stopping their walk.
const css=`
.visitCard{position:fixed;z-index:60;left:50%;translate:-50% 0;width:min(360px,92vw);box-sizing:border-box;padding:16px 18px 18px;border:0;border-radius:26px;background:#fffaea;color:#5f4636;text-align:center;box-shadow:0 5px 0 #d8c096,0 20px 44px #12302e55;animation:visitCard .34s cubic-bezier(.34,1.56,.64,1)}
.visitCard[data-kind=ask]{top:max(76px,calc(env(safe-area-inset-top) + 66px))}
.visitCard[data-kind=door]{bottom:max(24px,env(safe-area-inset-bottom));margin:auto auto 24px}
.visitCard::backdrop{background:#281d1640}
.visitCard svg{width:54px;height:54px;margin:-2px auto 2px;display:block}
.visitCard h2{margin:0;font-size:18px;color:#1f7d69}.visitCard p{margin:5px 0 12px;font-size:14px;line-height:1.5}
.visitCard div{display:flex;gap:9px}
.visitCard button{flex:1;min-height:46px;border:0;border-radius:15px;font:inherit;font-weight:800;font-size:15px;background:#f3ead0;color:#5f4636}
.visitCard button[data-yes]{flex:1.5;background:#1f7d69;color:#fffbe8;box-shadow:0 3px 0 #155a4b}
.visitCard button:focus-visible{outline:3px solid #f0a23a;outline-offset:1px}
@keyframes visitCard{from{transform:translateY(-14px) scale(.94);opacity:0}}
@media(prefers-reduced-motion:reduce){.visitCard{animation:none}}`
const door='<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="#5f4636" stroke-width="2" stroke-linejoin="round"><path d="M5 22L24 6 43 22" stroke="#e0674c" stroke-width="4" stroke-linecap="round"/><path d="M9 20V42H39V20L24 8Z" fill="#ffe3a6"/><path d="M18 42V29Q18 23 24 23T30 29V42Z" fill="#3d9f94"/><circle cx="27" cy="34" r="1.300" fill="#ffd66b"/></svg>'
let styled=false
function card(tag:'dialog'|'section',kind:string,title:string,text:string,buttons:[string,boolean,()=>void][]){
 if(!styled){const s=document.createElement('style');s.textContent=css;document.head.append(s);styled=true}
 const node=document.createElement(tag);node.className='visitCard';node.dataset.kind=kind
 node.innerHTML=door+'<h2></h2><p></p><div></div>'
 node.querySelector('h2')!.textContent=title;node.querySelector('p')!.textContent=text
 for(const [label,yes,run] of buttons){
  const b=document.createElement('button');b.type='button';b.textContent=label;if(yes)b.dataset.yes=''
  b.onclick=run;b.onkeydown=e=>e.stopPropagation()
  node.querySelector('div')!.append(b)
 }
 document.body.append(node)
 return node
}
export function visitQuestion(name:string,answer:(yes:boolean)=>void){
 const node=card('section','ask','똑똑! '+name+'의 방문','우리 집에 들어오게 허용할까요? 구경만 하고 가구는 못 건드려요.',[['다음에',false,()=>answer(false)],['허용하기',true,()=>answer(true)]])
 node.setAttribute('role','alertdialog');node.setAttribute('aria-label',name+' 방문 요청')
 return ()=>node.remove()
}
export function doorCard(name:string,knock:()=>void,tank:()=>void){
 const node=card('dialog','door',name+'의 집','주인에게 들어가도 되는지 물어볼까요?',[['수조 관람',false,()=>{node.close();tank()}],['문 두드리기',true,()=>{node.close();knock()}]]) as HTMLDialogElement
 node.onclose=()=>node.remove();node.onclick=e=>{if(e.target===node)node.close()}
 node.showModal()
}
