export function noticeTimer(el:(id:string)=>HTMLElement,time:()=>number){
 let until=0
function notice(text:string){
 el('note').textContent=text
 until=time()+3.4
 el('note').hidden=false
}
 return {notice,expired:(t:number)=>t>until}
}
