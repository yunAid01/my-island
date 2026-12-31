import {furnishings,type RoomPiece} from '../../world/furniture/furniture.ts'
import type {SnackKind} from '../../world/plaza/snack.ts'
import {pages,type RoomActivity,type RoomTarget} from '../../world/homes/room-activities.ts'

// The words under the picture and on the button, for whatever is close by.
export const roomLabels=(opened:boolean,lit:boolean)=>({door:'밖으로 나가기',bed:'침대에 눕기',dresser:opened?'서랍 닫기':'서랍 열기',
 fire:lit?'불 끄기':'불 켜기',tea:'차 마시기',books:'책 읽기'})
export const snackLine=(kind:SnackKind)=>kind==='cookie'?'바삭바삭, 별 쿠키 한 입!':kind==='tea'?'후후… 따뜻한 차 한 모금!':'냠냠, 한 입 더 먹고 싶어!'
export const extraLabel=({kind,page,opened,near}:Pick<Scene,'kind'|'page'|'opened'|'near'>,asleep:boolean,stars:boolean)=>opened?'소품 바꾸기':
 kind==='books'?page===pages.length-1?'처음부터':'다음 쪽':kind==='bed'?asleep?'푹 쉬고 일어나기':'':near==='fire'?stars?'별빛 끄기':'별빛 켜기':''
type Scene={seated:boolean,piece?:RoomPiece,where:string,kind?:RoomActivity,page:number,opened:boolean,near?:RoomTarget,lit:boolean,visiting:boolean}
export function roomHint({seated,piece,where,kind,page,opened,near,lit,visiting}:Scene){
 return seated?'일어나려면 방향키를 눌러 줘.':piece?where+' · '+furnishings[piece.index]!.name:kind==='books'?(page+1)+' / '+pages.length+'　'+pages[page]:
  kind==='bed'?'포근한 침대에서 잠깐 쉬어 가자.':kind==='tea'?'따뜻한 차 한 모금…':
  opened?'서랍 안에서 소품을 골라 서랍장 위에 놓아 봐.':
  near==='fire'?(lit?'장작이 타닥타닥 타고 있어.':'장작이 식었어.'):
  near==='bed'?'푹신한 침대가 비어 있어.':near==='dresser'?'서랍의 소품 또는 내 옷장을 골라 봐.':
  near==='books'?'오늘 읽을 책은 「찻잔 속 별」이야.':near==='tea'?'차가 식기 전에 한 잔 할까?':
  where+(visiting?' · 천천히 구경해요.':' · 가구 가까이 걸어가 봐.')
}
