import {availableTool,type Tool} from '../world/equipment.ts'

const options:readonly [Tool,string,string][]=[
 ['rod','낚싯대','<path d="M5 27Q12 5 25 4" stroke="#c47a2e" stroke-width="3"/><path d="M25 4V18"/><circle cx="11" cy="22" r="4" fill="#e75644"/><path fill="#ffefc5" d="M25 16Q19 24 25 25Q31 24 25 16Z"/><path stroke="#df5344" d="M23 21H27"/>'],
 ['net','뜰채','<path d="M13 18L4 27" stroke="#ab6233" stroke-width="4"/><path d="M11 12L16 23L26 14L21 6Z" fill="#cceaea"/><path d="M14 16L23 9M17 19L26 12M13 10L20 17M16 7L23 14" stroke-width="1"/><ellipse cx="19" cy="12" rx="10" ry="7" transform="rotate(-43 19 12)" stroke="#d39130" stroke-width="3"/>'],
 ['shovel','삽','<path d="M11 21L22 10" stroke="#b3743a" stroke-width="4"/><path d="M5 20Q1 26 12 29L15 23L9 17Z" fill="#f0a346"/><path fill="#9fc5da" d="M13 11L20 5Q25 2 29 3Q30 10 26 14L21 19Z"/><path d="M16 16L22 10"/>'],
 ['hammer','망치','<path d="M5 27L20 12" stroke="#a46337" stroke-width="5"/><path d="M11 9L17 3L29 15L23 21Z" fill="#80a0b6"/><path d="M10 10L18 2M22 22L30 14" stroke="#e6a939" stroke-width="4"/>'],
 ['axe','도끼','<path d="M6 27L23 6" stroke="#ad6335" stroke-width="5"/><path fill="#aacbdb" d="M13 4L22 7L29 13L23 23Q14 20 9 13Z"/><path stroke="#f3fdff" d="M12 13Q17 19 23 20"/><path d="M19 5L25 10" stroke="#d29a37" stroke-width="3"/>'],
 ['can','물뿌리개','<path d="M6 14V8Q12 1 18 8V14" stroke="#d49225" stroke-width="3"/><path d="M16 19L27 10L29 13L16 25" fill="#33b2a1"/><path d="M4 13H20V27H4Z" fill="#33b2a1"/><path d="M4 14H20M25 9L30 14" stroke="#edb843" stroke-width="3"/><path d="M12 16V24M8 20H16" stroke="#fff6ca"/>'],
 ['','맨손','<path d="M9 26L3 17Q3 13 7 15L10 18V7Q12 4 14 7V15V5Q16 2 18 5V15V7Q20 4 22 7V16V10Q24 7 26 10V20Q25 28 17 28Q12 28 9 26Z" fill="#ffddb3"/>']
]
export function equipMenu(host:HTMLElement,stock:{axe:boolean,can:boolean},current:Tool,choose:(tool:Tool)=>void){
 const field=document.createElement('fieldset'),legend=document.createElement('legend'),grid=document.createElement('div')
 field.className='equip'
 legend.textContent='손에 들고 다닐 도구'
 field.append(legend,grid)
 for(const [id,label,icon] of options){
  const button=document.createElement('button')
  button.type='button'
  button.dataset.tool=id
  button.disabled=availableTool(id,stock)!==id
  button.setAttribute('aria-pressed',String(id===current))
  // Icon paths are constant, never loaded from saved game data.
  button.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="#354d51" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true">'+icon+'</svg>'
  button.append(button.disabled?label+' 🔒':label)
  button.onclick=()=>{
   const dialog=host.closest('dialog')
   choose(id)
   dialog?.close()
  }
  grid.append(button)
 }
 host.before(field)
}
