// Toy hammers sold on 꾸익섬: one for each travel island, then the prettier special
// ones. The place in the list is
// what friends receive and a save holds, so it is append only; 0 is the free one.
const special='특별'
export type HammerKind={id:string,island:string,name:string,say:string,miles:number}
export const hammerKinds:readonly HammerKind[]=[
 {id:'basic',island:'꾸익섬',name:'기본 뿅망치',say:'빙글빙글 돌리다가 팡!',miles:0},
 {id:'lava',island:'용암섬',name:'용암 뿅망치',say:'쿵쿵 발을 구르며 흔들다가 화산처럼 터뜨려',miles:300},
 {id:'sky',island:'하늘섬',name:'구름 뿅망치',say:'머리 위로 프로펠러처럼 돌려 둥실 떠올라',miles:300},
 {id:'ice',island:'얼음섬',name:'고드름 뿅망치',say:'한 발로 피겨 스핀을 돌고 얼음꽃을 터뜨려',miles:300},
 {id:'amazon',island:'아마존섬',name:'통나무 뿅망치',say:'덩굴 타듯 좌우로 크게 휘두르다가 옆에서 쿵',miles:300},
 {id:'deep',island:'심해섬',name:'문어 뿅망치',say:'물결처럼 느릿느릿 8자를 그리다가 첨벙',miles:300},
 {id:'desert',island:'사막섬',name:'선인장 뿅망치',say:'모래 회오리처럼 빠르게 돌다가 퍽',miles:300},
 {id:'squirrel',island:'다람쥐섬',name:'도토리 뿅망치',say:'콩콩 뛰며 돌리다가 통통 두 번 튀어 콩',miles:300},
 {id:'moon',island:'달나라섬',name:'보름달 뿅망치',say:'달에서처럼 높이 천천히 뛰다가 별빛 쾅',miles:300},
 {id:'blossom',island:special,name:'벚꽃 뿅망치',say:'꽃잎을 날리며 왈츠를 추다가 꽃보라 팡',miles:500},
 {id:'galaxy',island:special,name:'은하수 뿅망치',say:'둥둥 떠서 별 고리를 그리다가 별똥별처럼 쾅',miles:500},
 {id:'cake',island:special,name:'딸기 케이크 뿅망치',say:'크림을 휘휘 젓다가 세 번 콩콩 뛰어 철퍼덕',miles:500},
 {id:'jewel',island:special,name:'보석 왕관 뿅망치',say:'무릎을 높이 들고 행진하다가 보석을 와르르',miles:500},
 {id:'fairy',island:special,name:'요정 나비 뿅망치',say:'나풀나풀 날아다니다가 나비 떼를 터뜨려',miles:500},
 {id:'carousel',island:special,name:'회전목마 뿅망치',say:'목마를 탄 듯 오르내리며 돌다가 반짝 팡',miles:500}
]
export const validHammer=(n:unknown):n is number=>Number.isInteger(n)&&(n as number)>0&&(n as number)<hammerKinds.length
// Owned hammers and the one in hand live in the player's log of counts, which
// every save already has: `hammer.lava`, and `hammer.held` with its place. A count
// of 1 was bought on the opening day's higher price, 2 is settled at today's.
const openingMiles=[0,1500,1500,1200,1000,1500,1000,800,2000],settled=2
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
 s.isles={...s.isles,[key(kind)]:settled}
 return holdHammer(s,kind)
}
/** Gives back, once, what a hammer cost above today's price. Returns the miles paid. */
export function refundHammers(s:Log&{miles:number}){
 let back=0
 const isles={...s.isles}
 for(const [kind,was] of openingMiles.entries())if(kind&&isles[key(kind)]===1){isles[key(kind)]=settled;back+=was-hammerKinds[kind]!.miles}
 if(back){s.isles=isles;s.miles+=back}
 return back
}
