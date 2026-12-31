type Hands={holdNet:(tool:'net'|'bugnet')=>void,notice:(s:string)=>void}
/** Insects take the light net and fish the big one. With the wrong one in hand, F swaps it first. */
export function netChoice(tool:'net'|'bugnet',bug:boolean,shallow:boolean,ctx:Hands,sweep:()=>void){
 if(tool==='net')return {label:'잠자리채로 바꾸기',run(){ctx.holdNet('bugnet');ctx.notice('곤충은 잠자리채로 잡아요. 한 번 더 누르면 휘둘러요!')}}
 if(bug)return {label:'잠자리채로 잡기',run:sweep}
 if(shallow)return {label:'양손 뜰채로 바꾸기',run(){ctx.holdNet('net');ctx.notice('물고기는 양손 뜰채로 떠요. 한 번 더 누르면 떠 올려요!')}}
 return {label:'곤충 찾기',run(){ctx.notice('곤충이 가까이 있을 때 눌러 줘. 도감에서 곤충 그림을 누르면 찾아가요.')}}
}
