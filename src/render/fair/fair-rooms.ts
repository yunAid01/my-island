import type {CardRoomView} from '../cards/rooms/online-card-room.ts'
import type {StrategyRoomView} from '../strategy/strategy-room.ts'
import type {IslandPurse} from '../cards/rooms/card-purse.ts'

type Peers=Parameters<CardRoomView['tick']>[0]&Parameters<StrategyRoomView['tick']>[0]

/** The rooms that arrive when they are first opened: the card table, and janggi and chess. */
export function fairRooms(role:number|null,token:string,purse?:IslandPurse){
 let cards:CardRoomView|undefined,coming:Promise<CardRoomView>|undefined
 let boards:StrategyRoomView|undefined,setting:Promise<StrategyRoomView>|undefined
 return {
  cards:()=>coming??=import('../cards/rooms/online-card-room.ts')
   .then(m=>cards=m.onlineCardRoom({token,role,...(purse?{purse}:{})})).catch(e=>{coming=undefined;throw e}),
  strategy:()=>setting??=import('../strategy/strategy-room.ts')
   .then(m=>boards=m.strategyRoom(role)).catch(e=>{setting=undefined;throw e}),
  tick(peers:Peers){cards?.tick(peers);boards?.tick(peers)},
  packet:()=>cards?.packet()??boards?.packet(),
 }
}

export const roomButtons=(art:{cards:string,strategy:string})=>
 '<button data-cards class="fa-cards">'+art.cards+'<span><strong>카드 테이블</strong>원카드 · 훌라 · 도둑잡기 · 맞고 · 보석 공방<br>펫 친구들과, 온라인 친구와 다섯 자리까지</span></button>'+
 '<button data-strategy class="fa-cards fa-strategy">'+art.strategy+'<span><strong>장기와 체스</strong>펫 친구와, 한 기기에서 둘이<br>온라인 친구와도 한 판</span></button>'
