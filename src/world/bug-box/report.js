// What a player may send to the owner, shared by the page and the server.
export const partNames=Object.freeze({look:'화면·그림',move:'움직임·조작',save:'저장·마일',friends:'친구·접속',play:'놀이·낚시·농사',etc:'그 밖에'})
export const stateNames=Object.freeze({new:'새 신고',looking:'보는 중',fixed:'고쳤어요'})
export const messageMax=500,placeMax=60,hourly=10
const line=text=>typeof text==='string'?text.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g,' ').trim():''
export const cleanMessage=text=>typeof text==='string'?text.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,' ').replace(/\n{3,}/g,'\n\n').trim():''
// Answers the report as it will be kept, or null when it is not one.
export function readReport(body){
 const message=cleanMessage(body?.message)
 if(!Object.hasOwn(partNames,body?.part??'')||message.length<2||message.length>messageMax)return null
 return {part:body.part,message,place:line(body.place).slice(0,placeMax)}
}
