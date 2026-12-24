// The ticket zone inside the 꾸버랜드 gate: two booths stand on the plaza
// corners that were already off the walking area, so every route stays as it
// was, and a guide greets visitors beside the western booth.
type Point={x:number,z:number}
export const ticketBooths=[{x:-10.8,z:10.9,yaw:0},{x:10.8,z:10.9,yaw:0}] as const
export const ticketGuide={x:-8.3,z:12.6}
export function nearTicketGuide(p:Point,radius=2.2){return Math.hypot(p.x-ticketGuide.x,p.z-ticketGuide.z)<radius}
const lines=[
 (n:number)=>'어서 오세요, 꾸버랜드입니다! 지금 티켓 '+n+'장을 가지고 있어요. 놀이기구마다 필요한 티켓이 달라요.',
 (n:number)=>'티켓 '+n+'장이면 넉넉해요! 별똥 롤러코스터는 역에서, 다른 기구는 안전요원에게 말을 걸면 탈 수 있어요.',
 (n:number)=>'놀이기구 경기에서 점수를 내면 티켓을 더 받을 수 있어요. 지금은 '+n+'장이에요. 즐거운 하루 보내세요!'
]
export function ticketGreeting(tickets:number,visit:number){return lines[((visit%lines.length)+lines.length)%lines.length]!(tickets)}
