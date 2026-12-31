import type {Hall} from './own-rooms.ts'
// Two ornament stalls on Culture street, one beside each hall. World metres;
// `turn` is where the counter looks. No forage spot lies under them.
export type Stall={hall:Hall,name:string,x:number,z:number,turn:number,clerk:string,hello:readonly string[]}
export const stalls:readonly Stall[]=[
 {hall:'garden',name:'정원 장식품 매대',x:79,z:118.5,turn:0,clerk:'밤톨이',hello:['어서 와! 온실에 놓을 장식품이야.','꽃 분수는 아침마다 내가 닦아 둬.','장미 아치 밑으로는 걸어서 지나갈 수 있어!']},
 {hall:'bugs',name:'곤충 장식품 매대',x:90.9,z:142.1,turn:-.5,clerk:'너굴이',hello:['어서 와! 곤충들이 좋아할 물건만 모았어.','황금 장수풍뎅이? 무거워서 나도 겨우 들었어.','버섯 등 옆에 반딧불이를 두면 정말 예뻐.']}
]
export const stallSize={w:1.55,d:.95} as const
const local=(s:Stall,x:number,z:number)=>{const dx=x-s.x,dz=z-s.z,c=Math.cos(s.turn),n=Math.sin(s.turn);return [dx*c-dz*n,dx*n+dz*c] as const}
export const stallsBlocked=(x:number,z:number)=>stalls.some(s=>{const [a,b]=local(s,x,z);return Math.abs(a)<stallSize.w+.28&&Math.abs(b)<stallSize.d+.28})
/** The stall itself and the ground its customers stand on. */
export const stallsReserved=(x:number,z:number,margin=0)=>stalls.some(s=>{const [a,b]=local(s,x,z);return Math.abs(a)<stallSize.w+.4+margin&&b>-stallSize.d-.4-margin&&b<stallSize.d+2.2+margin})
export const nearStall=(x:number,z:number)=>stalls.find(s=>{const [a,b]=local(s,x,z);return Math.abs(a)<stallSize.w+.3&&b>0&&b<stallSize.d+1.7})
