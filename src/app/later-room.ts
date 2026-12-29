// Rooms that are not needed to walk onto the island arrive just after it. Until
// then the game carries on without them; the first visit waits for the door.
export function laterRoom<Room>(load:()=>Promise<Room>,notice:(text:string)=>void){
 let room:Room|undefined,lost=false
 const ready=load().then(r=>{room=r},()=>{lost=true})
 return {
  ready:()=>room,
  lost:()=>lost,
  use(visit:(room:Room)=>void){
   if(room)return visit(room)
   if(!lost)notice('문을 여는 중이야. 잠깐만!')
   void ready.then(()=>{if(room)visit(room);else notice('연결이 끊겨서 문을 열지 못했어. 다시 접속해 줘.')})
  }
 }
}
