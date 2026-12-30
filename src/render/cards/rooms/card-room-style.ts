import {turnCueCss} from '../../talk/turn-cue.ts'
// While a round is on, the whole dialog is the table and the controls float on
// it. Shared by every card room so they look and behave alike.
export const tableRoomCss=(id:string)=>`
#${id}.at-table{position:fixed;inset:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0;padding:0;background:#4b3230;overflow:hidden;display:block;box-shadow:none}
#${id} .tr-stage{position:absolute;inset:0;touch-action:none;isolation:isolate;z-index:0}
#${id} .tr-top{position:absolute;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));display:flex;align-items:flex-start;gap:8px;pointer-events:none;z-index:4}
#${id} .tr-top>*{pointer-events:auto}
#${id} .tr-say{margin:0 auto;pointer-events:none;text-align:center;padding:9px 20px 10px;border-radius:21px;background:#fffaeaf4;color:#5b4033;font-weight:800;font-size:15px;line-height:1.35;box-shadow:0 3px 0 #cfb58e99,0 7px 16px #20100b44;max-width:min(520px,56vw);word-break:keep-all}
#${id} .tr-say small{display:block;font-size:12.5px;color:#8a6450;font-weight:700}
#${id} .tr-say[data-mine=true]{background:#ffe07e;box-shadow:0 3px 0 #c98f38,0 7px 16px #20100b44}
#${id} button.tr-round{width:52px;height:52px;min-height:52px;border-radius:50%;padding:0;border:0;background:#fffaeaf4;color:#5b4033;box-shadow:0 3px 0 #cfb58e99,0 6px 14px #20100b3d;font:800 13px/1.1 var(--island-font);display:grid;place-items:center;flex:none;cursor:pointer}
#${id} button.tr-round:active{transform:translateY(2px)}
#${id} .tr-bottom{position:absolute;left:0;right:0;bottom:max(12px,env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:9px;padding:0 12px;z-index:4;pointer-events:none}
#${id} .tr-bottom>*{pointer-events:auto}
#${id} .tr-bottom button:not(.tr-round),#${id} .tr-bottom select{min-height:48px;border:0;border-radius:24px;padding:9px 21px;font:800 17px/1.2 var(--island-font);background:#f2744f;color:#fffaf0;box-shadow:0 4px 0 #b84a2c,0 8px 16px #20100b45;cursor:pointer;margin:0}
#${id} .tr-bottom select{background:#fffaea;color:#5b4033;box-shadow:0 4px 0 #cfb58e,0 8px 16px #20100b45;padding:9px 14px}
#${id} .tr-bottom button:not(.tr-round):disabled{background:#d8c7ad;color:#8f7b68;box-shadow:0 4px 0 #b7a489;cursor:default;opacity:1}
#${id} .tr-bottom button.tr-quiet:not(:disabled){background:#2f8a78;box-shadow:0 4px 0 #1f6155,0 8px 16px #20100b45}
#${id} .tr-bottom button.tr-glow:not(:disabled){background:#5fae4b;box-shadow:0 4px 0 #3f7d30,0 0 0 5px #b9f59a88,0 8px 16px #20100b45}
#${id} .tr-hold[hidden]{display:none}#${id} .tr-hold[hidden]+.tr-acts{margin-left:auto;margin-right:0}
@media(max-aspect-ratio:95/100){#${id} .tr-hold[hidden]+.tr-acts{margin:0}}
#${id} .tr-bottom button:not(:disabled):active{transform:translateY(3px)}
#${id} :is(.tr-top,.tr-bottom) :is(button,select):focus-visible{outline:3px solid #ffe27d;outline-offset:2px}
#${id} .tr-sheet{position:absolute;inset:auto 50% 50% auto;transform:translate(50%,50%);width:min(430px,calc(100vw - 36px));max-height:70dvh;overflow:auto;padding:20px 22px;border-radius:26px;background:#fffaea;color:#5b4033;box-shadow:0 5px 0 #cfb58e,0 18px 44px #20100b77;z-index:6;font-size:15px;line-height:1.6;word-break:keep-all;text-align:left;box-sizing:border-box}
#${id} .tr-sheet[hidden]{display:none}
#${id} .tr-sheet h3{margin:0 0 8px;font-size:18px}
#${id} .tr-sheet p{margin:0 0 12px}
#${id} .tr-sheet .tr-row{display:flex;gap:9px;flex-wrap:wrap}
#${id} .tr-sheet button{min-height:46px;border:0;border-radius:14px;padding:8px 20px;font:800 15px inherit;font-family:inherit;background:#2f8a78;color:#fffaf0;box-shadow:0 4px 0 #1f6155;cursor:pointer}
#${id} .tr-sheet button.tr-leave{background:#f2744f;box-shadow:0 4px 0 #b84a2c}
#${id} .tr-quietly{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(min-aspect-ratio:95/100){#${id} .tr-bottom{justify-content:space-between;align-items:flex-end;padding:0 max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));flex-wrap:nowrap}#${id} .tr-hold{flex-direction:column}#${id} .tr-acts{flex-direction:column;align-items:stretch;width:168px}#${id} .tr-bottom button:not(.tr-round),#${id} .tr-bottom select{padding-inline:10px}}
#${id} :is(.tr-hold,.tr-acts){display:flex;gap:9px;justify-content:center;flex-wrap:wrap}
@media(max-height:460px){#${id} .tr-acts{width:140px;gap:7px}#${id} .tr-bottom button:not(.tr-round),#${id} .tr-bottom select{min-height:44px;font-size:14px}}
@media(max-width:560px){#${id} button.tr-round{width:46px;height:46px;min-height:46px;font-size:12px}#${id} .tr-say{font-size:13.5px;padding:7px 12px 8px;max-width:calc(100vw - 150px)}#${id} .tr-say small{font-size:11.5px}#${id} .tr-bottom{gap:7px;padding:0 8px}#${id} .tr-bottom button:not(.tr-round),#${id} .tr-bottom select{font-size:14.5px;padding:8px 14px;min-height:46px}}
${turnCueCss('#'+id)}
#${id} [data-over=true]>.turn-cue[data-mine=false]{top:86%}
`
export type RoomFrame={stage:HTMLElement,say(text:string,note:string,mine:boolean):void,root:HTMLElement,actions:HTMLElement,extra:HTMLElement,insets():{top:number,bottom:number,side:number},ask(title:string,text:string|HTMLElement,choices:[string,()=>void,string?][]):void,remove():void}
export function tableFrame(dialog:HTMLElement,o:{rules:()=>[string,string|HTMLElement],exit:()=>void,mix:()=>void,sort:()=>void}):RoomFrame{
 const root=document.createElement('div');root.className='tr-room'
 root.innerHTML='<div class="tr-stage"></div><div class="tr-top"><button type="button" class="tr-round" data-tr="exit">나가기</button><div class="tr-say" role="status"></div><button type="button" class="tr-round" data-tr="rules">규칙</button></div>'+
  '<div class="tr-bottom"><div class="tr-hold"><button type="button" class="tr-round" data-tr="mix">섞기</button><button type="button" class="tr-round" data-tr="sort">정리</button></div><div class="tr-acts"></div></div><div class="tr-quietly"></div><section class="tr-sheet" role="dialog" aria-modal="true" hidden></section>'
 dialog.append(root)
 const get=<E extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<E>(s)!
 const sheet=get('.tr-sheet'),talk=get('.tr-say');let back:HTMLElement|null=null
 function fold(){sheet.hidden=true;back?.focus({preventScroll:true});back=null}
 function ask(title:string,text:string|HTMLElement,choices:[string,()=>void,string?][]){
  back=document.activeElement as HTMLElement;sheet.replaceChildren()
  const h=document.createElement('h3'),p=typeof text==='string'?document.createElement('p'):text,row=document.createElement('div');h.textContent=title;if(typeof text==='string')p.textContent=text;row.className='tr-row'
  for(const [name,run,cls] of choices){const b=document.createElement('button');b.type='button';b.textContent=name;b.className=cls??'';b.onclick=()=>{fold();run()};row.append(b)}
  if(p===text)row.style.marginTop='12px'
  sheet.append(h,p,row);sheet.hidden=false;row.querySelector('button')!.focus({preventScroll:true})
 }
 get('[data-tr=exit]').onclick=o.exit;get('[data-tr=mix]').onclick=o.mix;get('[data-tr=sort]').onclick=o.sort
 get('[data-tr=rules]').onclick=()=>{const [name,text]=o.rules();ask(name,text,[['알겠어요',()=>{}]])}
 dialog.classList.add('at-table')
 return {stage:get('.tr-stage'),actions:get('.tr-acts'),extra:get('.tr-quietly'),ask,
  root,say(text,note,mine){const small=document.createElement('small');small.textContent=note;talk.replaceChildren(text,...(note?[small]:[]));talk.dataset.mine=String(mine)},
  insets(){
   const b=get('.tr-bottom').getBoundingClientRect(),t=get('.tr-top').getBoundingClientRect(),wide=innerWidth/innerHeight>=.95
   // Beside the hand on a wide screen, under it on a phone.
   return {top:t.bottom||64,bottom:wide?14:Math.max(72,innerHeight-b.top+8),side:wide?Math.max(80,get('.tr-acts').childElementCount?get('.tr-acts').offsetWidth+22:80):0}
  },
  remove(){root.remove();dialog.classList.remove('at-table')}}
}
