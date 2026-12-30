import {css} from '../avatar-picker/style.ts'
import {mirror,type Seat} from '../avatar-picker/mirror.ts'
import {hairColors,hairStyles,isleCuts,lookOf,readHair,readLook,type Hair,type HairColor,type HairStyle} from '../../world/wardrobe/hair.ts'
import type {Avatar} from '../../world/wardrobe/avatar.ts'
import {barber} from '../../world/city/city-district.ts'

export type HairChoice={look:()=>string|undefined,seat:()=>Seat,cut:(next?:Hair)=>boolean}
// The barber's chair: the player's own character turns in the mirror while they
// try cuts and dyes. Nothing changes until they say so.
export function barberSalon(host:HairChoice,done:(line?:string)=>void){
 const panel=document.createElement('dialog');panel.id='barberSalon';panel.setAttribute('aria-labelledby','barberTitle')
 panel.innerHTML=css.replaceAll('avatarPicker','barberSalon')+`<style>#barberSalon .body{--tint:#d8ecf2}#barberSalon .roster{--wide:3;--count:3!important}#barberSalon [data-avatar] canvas{width:min(100%,62px)}#barberSalon .dyes{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-bottom:12px}#barberSalon .dyes button{width:44px;min-height:44px;border-radius:50%;background:var(--dye);border:3px solid #fff;box-shadow:0 0 0 1px #cbb98f;position:relative}#barberSalon .dyes [aria-pressed=true]{background:var(--dye);box-shadow:0 0 0 3px #116958}#barberSalon #barberTitle small{display:block;font-size:13px;color:#586257}@media(max-width:540px){#barberSalon .mirror canvas{width:clamp(110px,22dvh,190px)}#barberSalon [data-avatar]{min-height:0;font-size:12px}#barberSalon [data-avatar] canvas{width:min(100%,6.4dvh)}#barberSalon .dyes button{width:40px;min-height:40px}#barberSalon .bar p{display:none}#barberSalon .bar button{flex:1}}</style>
 <div class="title"><h2 id="barberTitle">꾸익 이발소<small>${barber.who} · 어떤 머리로 해 드릴까요?</small></h2><button data-close aria-label="닫기">×</button></div>
 <div class="body"><div class="mirror"><button data-turn aria-label="뒷모습 보기">↻</button><div class="caption" aria-live="polite"><strong></strong><span></span></div></div><div class="roster" role="group" aria-label="머리 모양"></div></div>
 <div class="dyes" role="group" aria-label="머리 색"></div>
 <div class="bar"><p>거울 속 모습을 돌려 보고 골라요.<br>언제든 원래 머리로 돌아올 수 있어요.</p><button data-choose-avatar>이 머리로 할게요</button></div>`
 document.body.append(panel)
 const q=<E extends HTMLElement>(s:string)=>panel.querySelector<E>(s)!,roster=q('.roster'),dyes=q('.dyes')
 let view:ReturnType<typeof mirror>,style:HairStyle='own',color:HairColor='own',avatar:Avatar|undefined
 const word=(s=style)=>lookOf({avatar,...(s==='own'&&color==='own'?{}:{hair:`${s}-${color}` as Hair})})
 function show(){
  for(const [row,now] of [[roster,style],[dyes,color]] as const)for(const b of row.children)b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.pick===now))
  q('strong').textContent=hairStyles[style];q('.caption span').textContent=hairColors[color][0]
  view?.show(host.seat(),word())
 }
 const option=(row:HTMLElement,id:string,label:string,pick:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.dataset.pick=id;b.setAttribute('aria-label',label);b.onclick=()=>{pick();show()};row.append(b);return b
 }
 for(const [id,name] of Object.entries(hairStyles)){if(id in isleCuts&&id!==style)continue;const b=option(roster,id,name,()=>{style=id as HairStyle});b.dataset.avatar='';b.style.setProperty('--card','#f4ecd8');b.textContent=name}
 for(const [id,[name,hex]] of Object.entries(hairColors)){
  const b=option(dyes,id,name,()=>{color=id as HairColor});b.title=name
  b.style.setProperty('--dye',hex?'#'+hex.toString(16):'linear-gradient(135deg,#fff 45%,#c0574a 46% 54%,#fff 55%)')
 }
 let line:string|undefined
 q('[data-close]').onclick=()=>panel.close()
 q('[data-turn]').onclick=()=>view?.rotate()
 q('[data-choose-avatar]').onclick=()=>{
  const hair=readHair(readLook(word()).hair&&`${style}-${color}`),saved=host.cut(hair?`${style}-${color}` as Hair:undefined)
  line=(hair?'짜잔! '+hairStyles[style]+', 정말 잘 어울려요.':'원래 머리로 깔끔하게 다듬었어요.')+(saved?'':' 이번 산책 동안만 그대로예요.');panel.close()
 }
 panel.onclose=()=>{done(line);line=undefined}
 panel.addEventListener('keydown',e=>e.stopPropagation())
 return ()=>{
  if(panel.open)return
  const now=readLook(host.look());avatar=now.avatar as Avatar||undefined;style=now.hair?.style??'own';color=now.hair?.color??'own'
  view??=mirror(q('.mirror'));q('[data-turn]').hidden=!view
  if(view)for(const b of roster.children){b.querySelector('canvas')?.remove();b.prepend(view.portrait(host.seat(),word((b as HTMLElement).dataset.pick as HairStyle)))}
  panel.showModal();show();panel.scrollTop=0
 }
}
