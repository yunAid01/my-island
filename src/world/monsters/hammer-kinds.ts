// Toy hammers sold on 꾸익섬, one for each travel island. The place in the list is
// what friends receive and a save holds, so it is append only; 0 is the free one.
export type HammerKind={id:string,island:string,name:string,say:string,miles:number}
export const hammerKinds:readonly HammerKind[]=[
 {id:'basic',island:'꾸익섬',name:'기본 뿅망치',say:'빙글빙글 돌리다가 팡!',miles:0},
 {id:'lava',island:'용암섬',name:'용암 뿅망치',say:'쿵쿵 발을 구르며 흔들다가 화산처럼 터뜨려',miles:1500},
 {id:'sky',island:'하늘섬',name:'구름 뿅망치',say:'머리 위로 프로펠러처럼 돌려 둥실 떠올라',miles:1500},
 {id:'ice',island:'얼음섬',name:'고드름 뿅망치',say:'한 발로 피겨 스핀을 돌고 얼음꽃을 터뜨려',miles:1200},
 {id:'amazon',island:'아마존섬',name:'통나무 뿅망치',say:'덩굴 타듯 좌우로 크게 휘두르다가 옆에서 쿵',miles:1000},
 {id:'deep',island:'심해섬',name:'문어 뿅망치',say:'물결처럼 느릿느릿 8자를 그리다가 첨벙',miles:1500},
 {id:'desert',island:'사막섬',name:'선인장 뿅망치',say:'모래 회오리처럼 빠르게 돌다가 퍽',miles:1000},
 {id:'squirrel',island:'다람쥐섬',name:'도토리 뿅망치',say:'콩콩 뛰며 돌리다가 통통 두 번 튀어 콩',miles:800},
 {id:'moon',island:'달나라섬',name:'보름달 뿅망치',say:'달에서처럼 높이 천천히 뛰다가 별빛 쾅',miles:2000}
]
export const validHammer=(n:unknown):n is number=>Number.isInteger(n)&&(n as number)>0&&(n as number)<hammerKinds.length
// Owned hammers and the one in hand live in the player's log of counts, which
// every save already has: `hammer.lava` 1, and `hammer.held` with its place.
type Log={isles?:Record<string,number>}
const key=(kind:number)=>'hammer.'+hammerKinds[kind]!.id
export const ownsHammer=(s:Log,kind:number)=>kind===0||!!hammerKinds[kind]&&(s.isles?.[key(kind)]??0)>0
/** The hammer in hand; an unknown or missing one is the free hammer. */
export function heldHammer(s:Log|undefined){
 const n=s?.isles?.['hammer.held']??0
 return validHammer(n)&&ownsHammer(s!,n)?n:0
}
export function holdHammer(s:Log,kind:number){
 if(!hammerKinds[kind]||!ownsHammer(s,kind)||heldHammer(s)===kind)return false
 const isles={...s.isles}
 if(kind)isles['hammer.held']=kind;else delete isles['hammer.held']
 s.isles=isles
 return true
}
// Paying, receiving and taking it in hand are one step: a refusal changes nothing.
export function buyHammer(s:Log&{miles:number},kind:number){
 const h=hammerKinds[kind]
 if(!h||ownsHammer(s,kind))return false
 if(s.miles<h.miles)return false
 s.miles-=h.miles
 s.isles={...s.isles,[key(kind)]:1}
 return holdHammer(s,kind)
}
