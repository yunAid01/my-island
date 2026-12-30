import type {Park} from './theme-park.ts'
// The ticket hall just inside the 꾸버랜드 gate. Trains stop at the pier behind a small roped
// court; a day pass opens the turnstile into the plaza, and the way home
// leads back past the guide.
type Point={x:number,z:number}
export const dayPass={cost:30,gift:5} as const
export const ticketHall={x:-2.35,z:11.3,w:1.95,d:1.5}
export const turnstile={x:0,z:11.3,half:.92}
export const court={side:3.45,north:11.3,south:14}
export const passGuide={x:2.05,z:11.95}
export const ticketWindow={x:-2.1,z:12.75}
const reach=.3
// Rope lines: the front beside the turnstile and both flanks of the court.
export const courtRopes=[
 [{x:.92,z:court.north},{x:court.side,z:court.north}],
 [{x:court.side,z:court.north},{x:court.side,z:court.south+.3}],
 [{x:-court.side,z:court.north},{x:-court.side,z:court.south+.3}]
] as const satisfies readonly (readonly [Point,Point])[]
const inBox=(x:number,z:number,c:Point,w:number,d:number)=>Math.abs(x-c.x)<w/2&&Math.abs(z-c.z)<d/2
export function ticketHallBlocked(x:number,z:number){
 if(inBox(x,z,ticketHall,ticketHall.w+.5,ticketHall.d+.4)||Math.hypot(x-passGuide.x,z-passGuide.z)<.42)return true
 return courtRopes.some(([a,b])=>{
  const px=Math.max(Math.min(a.x,b.x),Math.min(Math.max(a.x,b.x),x)),pz=Math.max(Math.min(a.z,b.z),Math.min(Math.max(a.z,b.z),z))
  return Math.hypot(x-px,z-pz)<reach
 })
}
export const inCourt=(p:Point)=>Math.abs(p.x)<court.side&&p.z>court.north&&p.z<=court.south
// Without a pass only the landing court is open; the turnstile stays shut.
export const beforeTurnstile=(x:number,z:number)=>Math.abs(x)<court.side&&z>court.north+.55&&z<=court.south

// One pass lasts the whole Korean day, however often the train is taken.
const day=(now:number)=>new Date(now+9*36e5).toISOString().slice(0,10)
export const validPass=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)
export const hasPass=(park:Park,now:number)=>park.pass===day(now)
export function buyPass(wallet:{miles:number},park:Park,now:number){
 if(hasPass(park,now)||!Number.isSafeInteger(wallet.miles)||wallet.miles<dayPass.cost)return false
 wallet.miles-=dayPass.cost
 park.pass=day(now)
 park.tickets=Math.min(1e7,park.tickets+dayPass.gift)
 return true
}

export const ticketStaff={seller:'동동',guide:'단추'} as const
export const nearTicketWindow=(p:Point,radius=1.5)=>Math.hypot(p.x-ticketWindow.x,p.z-ticketWindow.z)<radius
export const nearPassGuide=(p:Point,radius=1.5)=>Math.hypot(p.x-passGuide.x,p.z-passGuide.z)<radius
const pick=<V>(list:readonly V[],n:number)=>list[((n%list.length)+list.length)%list.length]!
export const sellerLine=(visit:number)=>pick([
 '어서 오세요, 꾸버랜드예요! 입장권 한 장이면 오늘 하루 종일 들락날락해도 돼요.',
 '오늘 바람이 좋아서 관람차 타기 딱이에요. 입장권 끊어 드릴까요?',
 '잘 오셨어요! 입장권을 사면 놀이기구 티켓도 같이 드려요.'
],visit)
const ticketLines=[
 (n:number)=>'티켓은 '+n+'장 있네요. 기구마다 필요한 장수가 달라요.',
 (n:number)=>'티켓 '+n+'장이면 충분히 놀 수 있어요! 기구 앞 안전요원에게 말을 걸어 보세요.',
 (n:number)=>'범퍼카 경기에서 점수를 내면 티켓을 더 받아요. 지금은 '+n+'장이에요.'
]
export const ticketGreeting=(tickets:number,visit:number)=>pick(ticketLines,visit)(tickets)
export const farewell=(visit:number)=>pick([
 '벌써 가시게요? 유람선은 바로 탈 수 있어요. 지금 나갈까요?',
 '오늘 재밌었어요? 섬으로 돌아가는 유람선을 탈까요?',
 '입장권은 오늘 밤까지 쓸 수 있으니 또 와도 돼요. 지금 나갈까요?'
],visit)
