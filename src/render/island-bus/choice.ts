import {lines} from '../../world/island-bus/lines/plan.ts'
import {stopName,type Trip} from '../../world/island-bus/lines/stops.ts'

const css=`
#busChoice{border:0;padding:20px 18px 16px;width:min(640px,94vw);max-height:88dvh;box-sizing:border-box;overflow:auto;border-radius:28px;background:#fffaea;color:#5f4636;box-shadow:0 8px 0 #d8c096,0 22px 40px #12302e55}
#busChoice::backdrop{background:#12302e55}
#busChoice h2{margin:0 0 12px;font-size:22px;letter-spacing:-.02em;text-align:center}
#busChoice section{display:grid;grid-template-columns:84px 1fr;gap:10px;align-items:start;padding:10px 0;border-top:2px dashed #eadcb8}
#busChoice section:first-of-type{border-top:0}
#busChoice b{justify-self:center;margin-top:5px;min-width:60px;padding:5px 9px;box-sizing:border-box;border-radius:12px;background:var(--bus);color:#4d3426;font-size:20px;text-align:center;box-shadow:0 3px 0 #0002}
#busChoice section div{display:flex;flex-wrap:wrap;gap:8px}
#busChoice button{min-height:44px;padding:0 15px;border:0;border-radius:14px;background:#fff;color:inherit;font:inherit;font-size:16px;font-weight:800;cursor:pointer;box-shadow:0 4px 0 var(--bus,#d8c9a8)}
#busChoice button:active{transform:translateY(2px);box-shadow:0 2px 0 var(--bus,#d8c9a8)}
#busChoice button:focus-visible{outline:3px solid #f0a23a;outline-offset:2px}
#busChoice .later{display:block;margin:12px auto 0;background:#f3ead0}
@media(max-width:560px){#busChoice section{grid-template-columns:68px 1fr}#busChoice b{font-size:17px;min-width:54px;padding:5px 6px}#busChoice button{padding:0 12px;font-size:15px}}
`
export const paintOf=(line:number)=>'#'+lines[line]!.body.toString(16).padStart(6,'0')
// Where to? One row for each bus that calls here, one button for each stop.
export function busChoice(){
 let dialog:HTMLDialogElement|undefined,after:()=>void=()=>{}
 const make=()=>{
  const d=document.createElement('dialog');d.id='busChoice';d.setAttribute('aria-labelledby','busChoiceName')
  d.addEventListener('keydown',e=>e.stopPropagation());d.addEventListener('close',()=>after());document.body.append(d);return d
 }
 return {
  open:()=>!!dialog?.open,
  offer(title:string,trips:readonly Trip[],go:(trip:Trip)=>void,reset:()=>void){
   const d=dialog??=make();if(d.open)return
   reset();after=reset
   const rows=lines.map((l,i)=>({l,i,trips:trips.filter(t=>t.course.line===i)})).filter(r=>r.trips.length)
   d.innerHTML='<style>'+css+'</style><h2 id="busChoiceName"></h2>'+rows.map(r=>`<section style="--bus:${paintOf(r.i)}"><b>${r.l.num}</b><div></div></section>`).join('')+'<button class="later">다음에 탈게요</button>'
   d.querySelector('h2')!.textContent=title
   d.querySelectorAll('section div').forEach((box,k)=>{for(const trip of rows[k]!.trips){const b=document.createElement('button');b.textContent=stopName(trip.to);b.dataset.stop=trip.to;b.onclick=()=>{d.close();go(trip)};box.append(b)}})
   d.querySelector<HTMLButtonElement>('.later')!.onclick=()=>d.close()
   d.showModal()
  }
 }
}
