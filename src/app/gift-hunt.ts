import { startIslandSession } from './session/admission.ts'
export function giftHunt(gifts:readonly {visible:boolean}[],profile:Awaited<ReturnType<typeof startIslandSession>>["profile"],el:(id:string)=>HTMLElement,notice:(s:string)=>void){
const bag=new Set<number>(profile?.state.gifts)
for(const i of bag)if(gifts[i])gifts[i]!.visible=false
function saveGifts(){
 if(profile){profile.state.gifts=[...bag];profile.change()}
}
function score(){
 el('score').textContent='선물  '+bag.size+' / '+gifts.length
 el('again').hidden=bag.size!==gifts.length
}
el('again').onclick=()=>{bag.clear();saveGifts();gifts.forEach(g=>g.visible=true);score();notice('선물을 다시 숨겼어!')}
 return {bag,saveGifts,score}
}
