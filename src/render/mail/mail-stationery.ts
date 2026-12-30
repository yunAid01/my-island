import {mailStyle,mailStyles,type MailStyle} from '../../world/mail/mail-style.js'
import {envelope,seal} from './stationery.ts'
import {add,button} from './mail-dom.ts'
type Theme={name:string,paper:string,ink:string,edge:string,fold:string,mark:string,symbol:string}
const themes:Record<MailStyle,Theme>={
 cream:{name:'기본 편지지',paper:'#fffef5',ink:'#754d37',edge:'#edd9b2',fold:'#ffe8be',mark:'#f27c75',symbol:'M32 34C11 22 28 14 32 23C36 14 53 22 32 34Z'},
 blossom:{name:'벚꽃 편지지',paper:'#fff3f5',ink:'#8a4059',edge:'#e9adc3',fold:'#f9cbd8',mark:'#e78ba6',symbol:'M32 15Q40 9 41 20Q51 21 43 29Q46 40 35 36Q26 41 25 31Q14 27 23 21Q23 9 32 15Z'},
 ocean:{name:'바닷빛 편지지',paper:'#eefaff',ink:'#28596c',edge:'#85bfd3',fold:'#c7e9ef',mark:'#317e9a',symbol:'M16 26Q24 17 32 26T48 26L48 33Q40 24 32 33T16 33Z'},
 woodland:{name:'숲속 편지지',paper:'#f3fae9',ink:'#41634a',edge:'#a6c090',fold:'#d2e7bc',mark:'#62915c',symbol:'M32 11Q50 16 40 32Q34 39 24 32Q17 22 32 11ZM25 33L40 19'},
 starlight:{name:'별빛 편지지',paper:'#f5f1ff',ink:'#584878',edge:'#b8acd9',fold:'#dcd3f5',mark:'#aa83c9',symbol:'M32 12L36 23L48 23L39 30L42 42L32 35L22 42L25 30L16 23L28 23Z'},
 winter:{name:'눈송이 편지지',paper:'#f0f8ff',ink:'#426b86',edge:'#a6c7de',fold:'#d4e6f3',mark:'#5a9ec9',symbol:'M32 10V40M18 17L46 33M18 33L46 17M25 14L32 19L39 14M25 36L32 31L39 36'}
}
const symbol=(t:Theme,stroke=t.ink)=>'<path d="'+t.symbol+'" fill="'+t.mark+'" stroke="'+stroke+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
export function envelopeFor(style?:MailStyle){
 const key=mailStyle(style),t=themes[key]
 if(key==='cream')return envelope
 return '<svg aria-hidden="true" viewBox="0 0 64 50" stroke="'+t.ink+'" stroke-width="2.2" stroke-linejoin="round"><rect x="3" y="6" width="58" height="39" rx="5" fill="'+t.paper+'"/><path d="m6 42 21-18h10l21 18M5 8l27 22L59 8" fill="'+t.fold+'"/><circle cx="32" cy="26" r="13" fill="'+t.paper+'"/><g transform="translate(16 13) scale(.5)">'+symbol(t)+'</g></svg>'
}
export function stampFor(style?:MailStyle){
 const key=mailStyle(style),t=themes[key]
 if(key==='cream')return seal
 return '<svg aria-hidden="true" viewBox="0 0 72 76"><rect x="4" y="4" width="64" height="68" rx="5" fill="'+t.fold+'" stroke="'+t.paper+'" stroke-width="5" stroke-dasharray="3 3"/><circle cx="36" cy="34" r="24" fill="'+t.paper+'" stroke="'+t.edge+'" stroke-width="2"/><g transform="translate(4 8)">'+symbol(t)+'</g><path d="M18 62h36" stroke="'+t.ink+'" stroke-width="2" stroke-linecap="round"/></svg>'
}
export function applyTheme(node:HTMLElement,style?:MailStyle){
 const key=mailStyle(style)
 node.dataset.mailStyle=key
 const stamp=node.querySelector?.('.seal')
 if(stamp)stamp.innerHTML=stampFor(key)
}
export function themePicker(paper:HTMLElement,current:MailStyle|undefined,change:(style:MailStyle)=>void){
 const field=add(paper,'fieldset','mailThemes')
 add(field,'legend','','편지지 고르기')
 const grid=add(field,'div','mailThemeGrid')
 const buttons=mailStyles.map(style=>{
  const btn=button(grid,'',()=>select(style),'mailTheme')
  btn.dataset.mailChoice=style;btn.dataset.mailStyle=style
  btn.setAttribute('aria-label',themes[style].name)
  btn.innerHTML=envelopeFor(style)
  add(btn,'span','',themes[style].name)
  return btn
 })
 function select(style:MailStyle){
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mailChoice===style))
  change(style)
 }
 const key=mailStyle(current)
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mailChoice===key))
}
export const mailThemesCss=Object.entries(themes).map(([key,t])=>
 '#postOffice [data-mail-style="'+key+'"]{--mail-paper:'+t.paper+';--mail-edge:'+t.edge+';--mail-fold:'+t.fold+';--mail-ink:'+t.ink+'}').join('')+
 '#postOffice .paper[data-mail-style]{background:var(--mail-paper);border:2px solid var(--mail-edge);color:var(--mail-ink)}'+
 '#postOffice .paper[data-mail-style] .words{background:repeating-linear-gradient(transparent 0 31px,var(--mail-edge) 31px 32px)}'+
 '#postOffice .paper[data-mail-style] strong,#postOffice .paper[data-mail-style] .signature{color:var(--mail-ink)}'+
 '#postOffice .envelope[data-mail-style],#postOffice .receipt[data-mail-style]{background:var(--mail-paper);border:2px solid var(--mail-edge);color:var(--mail-ink)}'+
 '#postOffice .mailThemes{padding:6px 0 4px;margin:8px 0;border:0;min-width:0}#postOffice .mailThemes legend{font-size:13px;font-weight:700;color:var(--mail-ink)}'+
 '#postOffice .mailThemeGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}'+
 '#postOffice .mailTheme{display:flex;min-height:48px;flex-direction:column;align-items:center;gap:2px;justify-content:center;background:var(--mail-fold);border:2px solid var(--mail-edge);color:var(--mail-ink);border-radius:10px;padding:4px;font-size:11px;line-height:1.2;white-space:normal}'+
 '#postOffice .mailTheme svg{width:30px;transform:none}#postOffice .mailTheme[aria-pressed=true]{background:var(--mail-paper);color:var(--mail-ink);outline:2px solid var(--mail-ink);outline-offset:-2px}'+
 '@media(max-width:390px){#postOffice .mailTheme svg{width:24px}#postOffice .mailTheme{min-height:44px;font-size:10px}}'
