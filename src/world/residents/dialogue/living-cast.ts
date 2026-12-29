// Game identities only; names and traits come from the existing fictional roster.
export const cast={
 jiwon:['지원','낚시','사진','바다'],
 yejin:['예진','그림','사진','정원'],
 kang:['경민','산책','사진','별'],
 'park-pup':['수빈','휴식','강아지','커피'],
 min:['서영','패션','사진','티파티'],
 hyoseon:['효선','수영','간식','소풍'],
 hyerin:['혜린','시루','낚시','뜨개질'],
 jinju:['진주','차','대화','휴식'],
 taeyoung:['태영','산책','러닝','휴식'],
 beomjin:['범진','러닝','산책','응원'],
 seoyeon:['서연','러닝','음악','스트레칭'],
 chicken:['조현덕','요리','산책','영상'],
 toast:['김호빈','빵','휴식','산책'],
 spoon:['김원식','게임','요리','친구'],
 peace:['조다현','사진','장난','영상'],
 produce:['박사장','농사','정원','산책'],
 orchard:['서여사','과일','꽃','차'],
 fish:['쭌사장','낚시','수족관','바다']
} as const
export type ResidentId=keyof typeof cast
export const residentIds=Object.keys(cast) as ResidentId[]
export const isResident=(id:unknown):id is ResidentId=>typeof id==='string'&&Object.hasOwn(cast,id)
// Existing established in-game groups only. Other encounters start as strangers.
const circles:readonly (readonly ResidentId[])[]=[
 ['jiwon','yejin'],['jiwon','taeyoung'],['kang','park-pup','min'],['hyoseon','hyerin'],
 ['yejin','kang','park-pup','min'],['yejin','hyoseon','hyerin'],
 ['beomjin','taeyoung','seoyeon'],['chicken','toast','spoon','peace'],['produce','orchard','fish']
]
export const initiallyKnown=(a:ResidentId,b:ResidentId)=>a!==b&&circles.some(group=>group.includes(a)&&group.includes(b))
