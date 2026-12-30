import {petNames,rosters,type PetId} from '../../world/pets/pet-looks.ts'
import {seatNames} from '../online/island-storage.ts'

const games={
 sled:['썰매','<path fill="#fff" d="M3 32Q24 8 45 34V39H3Z"/><path d="M7 24L34 34Q40 36 43 31M15 26L18 19M29 31L32 24"/><path fill="#ee6766" d="M11 12L38 22L36 27L9 17Z"/><path stroke="#689eae" d="M37 5V15M32 10H42M11 30L17 32"/>'],
 slide:['미끄럼틀','<path d="M6 37L13 11H24V38M9 28H23M11 20H23"/><path fill="#ffb62d" d="M17 11H25C32 11 27 30 42 30V36C23 36 25 18 20 18H17Z"/><path fill="#e96a68" d="M11 12L16 5H21L28 12Z"/>'],
 gym:['정글짐','<path fill="#70ba92" d="M6 39L13 9H34L42 39Z"/><path stroke="#fff1be" d="M14 18H34M12 27H36M20 11L17 37M27 11L30 37"/><path d="M24 8V2L33 5L24 8" fill="#ee6766"/>'],
 ball:['공놀이','<circle cx="24" cy="24" r="18" fill="#fff1be"/><path fill="#f17a72" d="M7 19Q21 6 33 9Q44 15 42 27Q23 11 7 26Z"/><path fill="#66bfbb" d="M9 29Q23 24 38 35Q30 46 15 39Z"/>']
} as const
export type Activity=keyof typeof games
const icon=(art:string)=>'<svg aria-hidden="true" viewBox="0 0 48 48" stroke="#784c37" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">'+art+'</svg>'
const pupil=icon('<path fill="#d88a51" d="M15 12Q0 12 4 30Q11 34 17 26M33 12Q48 12 44 30Q37 34 31 26"/><path fill="#fff8e3" d="M11 19Q8 10 17 11Q23 3 30 10Q38 8 38 19Q44 39 24 39Q4 39 11 19Z"/><path d="M17 21V23M31 21V23M22 26H26L24 28ZM18 29Q20 33 24 29Q28 33 30 29"/>')
export function nurserySheet(role:0|1,enrolled:readonly PetId[]){
 const tiles=Object.entries(games).map(([id,[label,svg]])=>
  '<button data-watch="'+id+'">'+icon(svg)+label+'</button>').join('')
 const rows=rosters[role].map(id=>{
  const staying=enrolled.includes(id)
  return '<button data-pet-id="'+id+'" data-enrolled="'+staying+'">'+petNames[id]+'<span>'+(staying?'데려오기':'맡기기')+'</span></button>'
 }).join('')
 return '<div class="classroomTitle">'+pupil+'<h2 id="classTitle">복슬이 유치원</h2><button data-close aria-label="닫기">×</button></div>'+
 '<div class="toys">'+tiles+'</div><button data-greet>복슬이 부르기</button>'+
 '<h3>'+seatNames()[role]+'의 펫</h3><div class="roll">'+rows+'</div>'+
 '<p>데려올 때까지 유치원에서 놀아. 맡긴 기록은 이 기기에만 저장돼.</p>'
}

const style=`
#nurseryMenu{background:#fff8e5;color:#62432f;border:4px solid #fff;border-radius:30px;max-height:88dvh;width:min(424px,92vw);box-sizing:border-box;padding:16px 18px;box-shadow:0 12px 0 #9b5e3730,0 10px 42px #43332750;overscroll-behavior:contain}
#nurseryMenu::backdrop{background:#3d33275e}
#nurseryMenu button{cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;background:#ffebbe;color:#62432f;border:0;border-radius:13px;font:inherit;font-weight:800;min-height:40px;padding:6px 9px;box-shadow:0 3px 0 #8a592827}
#nurseryMenu button:is(:hover,:focus-visible){outline:3px solid #e69736;outline-offset:1px}
#nurseryMenu .classroomTitle{display:flex;align-items:center;gap:8px}
#nurseryMenu h2{margin:0;font-size:22px}
#nurseryMenu svg{width:43px;height:43px}
#nurseryMenu [data-close]{margin-left:auto;width:40px;border-radius:50%;font-size:22px}
#nurseryMenu .toys{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:15px 0 10px}
#nurseryMenu .toys button{flex-direction:column;font-size:clamp(12px,3.5vw,15px);white-space:nowrap;padding:7px 2px}
#nurseryMenu [data-watch=sled]{background:#daeff7}
#nurseryMenu [data-watch=gym]{background:#dbefd0}
#nurseryMenu [data-watch=ball]{background:#ffdfd9}
#nurseryMenu [data-greet]{color:white;background:#29826e;width:100%}
#nurseryMenu h3{font-size:16px;margin:20px 0 9px}
#nurseryMenu .roll{display:grid;gap:7px}
#nurseryMenu .roll button{justify-content:space-between;background:#fff;padding:7px 10px 7px 16px;font-size:15px}
#nurseryMenu span{background:#ffe295;padding:5px 12px;border-radius:20px;font-size:13px}
#nurseryMenu [data-enrolled=true] span{background:#c7efda;color:#215d4d}
#nurseryMenu p{font-size:13px;line-height:1.5;margin:12px 2px 0;word-break:keep-all}
`
export function nurseryMenu(reset:()=>void){
 const panel=document.createElement('dialog'),sheet=document.createElement('style')
 sheet.textContent=style
 panel.id='nurseryMenu'
 panel.setAttribute('aria-labelledby','classTitle')
 document.head.append(sheet)
 document.body.append(panel)
 panel.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();panel.close()}
  if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()
 }
 function open(role:0|1,enrolled:readonly PetId[],toggle:(id:PetId)=>void,greet:()=>void,watch:(id:Activity)=>void){
  if(panel.open)return
  reset()
  panel.innerHTML=nurserySheet(role,enrolled)
  panel.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>panel.close()
  panel.querySelector<HTMLButtonElement>('[data-greet]')!.onclick=()=>{panel.close();greet()}
  panel.querySelectorAll<HTMLButtonElement>('[data-watch]').forEach(b=>{
   b.onclick=()=>{panel.close();watch(b.dataset.watch as Activity)}
  })
  panel.querySelectorAll<HTMLButtonElement>('[data-pet-id]').forEach(b=>{
   b.onclick=()=>{
    toggle(b.dataset.petId as PetId)
    const dropped=b.dataset.enrolled!=='true'
    b.dataset.enrolled=String(dropped)
    b.querySelector('span')!.textContent=dropped?'데려오기':'맡기기'
   }
  })
  panel.showModal()
  panel.scrollTop=0
  panel.querySelector<HTMLButtonElement>('[data-watch=sled]')!.focus({preventScroll:true})
 }
 return {open,opened:()=>panel.open}
}
