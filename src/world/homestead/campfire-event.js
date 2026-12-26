// Pure world rules; no device clock, storage, browser or network dependency.
// The caller must supply the authoritative server epoch in milliseconds.
const hour=3600000,day=24*hour,korea=9*hour
export const fireDuration=10*60000,fireCooldown=20*60000
const worlds={kkuik:4,'gang-park-park-min':4,'hyoseon-hyerin':3}
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<Number.MAX_SAFE_INTEGER-day
const roster={
 kkuik:['kang','park-pup','min','jinju','taeyoung','beomjin','seoyeon'],
 'gang-park-park-min':['acorn-fox','acorn-bear','acorn-raccoon','acorn-owl','acorn-dog'],
 'hyoseon-hyerin':['blossom-rabbit','blossom-cat','blossom-deer','blossom-duck','blossom-squirrel']
}
const names={kang:'경민','park-pup':'수빈',min:'서영',jinju:'진주',taeyoung:'태영',beomjin:'범진',seoyeon:'서연',
 'acorn-fox':'도담','acorn-bear':'보리','acorn-raccoon':'마루','acorn-owl':'루루','acorn-dog':'호두',
 'blossom-rabbit':'모모','blossom-cat':'냥콩','blossom-deer':'새봄','blossom-duck':'몽이','blossom-squirrel':'밤비'}
const lines={
 kang:['오늘 특별한 일 없어도 잘 보낸 하루야.','별빛이 물에 닿는 사진을 찍고 싶다.','내일은 아무 약속 없이 산책하자.'],
 'park-pup':['오늘은 책을 덮었어. 불 소리만 듣자.','커피 대신 따뜻한 차도 좋네.','여기선 바쁜 이야기 금지!'],
 min:['우리가 나중에 이 밤을 기억하면 좋겠어.','누가 제일 바삭하게 구울 수 있나?','저 별이 하트 모양 같지 않아?'],
 jinju:['언니가 간식 나눌게. 작은 조각도 귀하게!','오늘 작전명은 천천히 쉬기야.','아까 넘어질 뻔했는데 아무도 못 봤지?'],
 taeyoung:['달리기보다 앉아 있는 것도 훈련이지.','불이 타닥거릴 때마다 졸려.','내일 뛰기 전에 다 같이 물부터 마시자.'],
 beomjin:['오늘은 회장 명령이다. 아무도 뛰지 마!','완주하고 나면 이런 저녁이 있으면 좋겠다.','선글라스에 불빛이 반짝인다!'],
 seoyeon:['불빛 때문에 친구들 얼굴이 더 예뻐 보여.','나중에 이 순간을 그림으로 남기자.','마음이 느긋해지는 밤이야.'],
 'acorn-fox':['지도에 오늘의 불자리를 표시해 둘게.','길을 잃어도 이 빛을 찾으면 되겠어.','바람 방향이 바뀌네.'],
 'acorn-bear':['빵을 따뜻하게 데우면 향이 두 배야.','작은 조각도 나눠 먹으면 커지지.','모닥불 옆이 제빵 오븐보다 좋네.'],
 'acorn-raccoon':['오늘 주운 솔방울은 내일 소품으로 만들 거야.','불씨를 바라보니 작은 구리 단추 같아.','낡은 상자도 따뜻한 마음을 담을 수 있지.'],
 'acorn-owl':['별자리에 오늘 밤의 이름을 지어 주자.','기록장에 불빛 그리는 법을 연구 중이야.','조용한 밤도 이야기 한 장이야.'],
 'acorn-dog':['실컷 뛰고 여기 앉으니 행복해!','파도 소리랑 나무 소리가 같이 난다.','내일은 모두 천천히 걸어 보자.'],
 'blossom-rabbit':['리본이 불빛에 반짝반짝하네.','꽃씨가 자라는 동안 우리도 쉬자.','오늘 밤 색깔은 주황빛이야.'],
 'blossom-cat':['담요가 없어도 마냥 포근하네.','이렇게 조용한 시간은 잠깐씩 꼭 필요해.','별을 보다가 잠들어도 비밀이야.'],
 'blossom-deer':['숲에서 들은 소리랑 조금 달라.','내일 풀잎에 맺힌 이슬도 같이 보자.','불빛이 잔잔해서 마음이 놓여.'],
 'blossom-duck':['첨벙 소리 말고 타닥 소리도 좋다!','오늘은 물웅덩이 가지 않고 여기 앉을래.','별이 물방울처럼 반짝인다.'],
 'blossom-squirrel':['오늘 만난 친구에게 편지 한 장 쓸래.','작은 기억도 주머니에 넣을 수 있겠지.','따뜻한 차를 한 모금 더 마셔도 될까?']
}
export function fireWindow(now){
 if(!validTime(now))return null
 const localDay=Math.floor((now+korea)/day)*day-korea
 return {open:localDay+20*hour,close:localDay+23*hour}
}
export function campfireState(world){
 if(!Object.hasOwn(worlds,world))throw Error('unknown world')
 return {world,event:null,sequences:Array(worlds[world]).fill(0)}
}
export function fireDialogue(world,start,now){
 const cast=roster[world]
 if(!cast||!validTime(start)||!validTime(now)||now<start)return null
 // Use server start as the seed and global 15-second beats, not a local
 // dialogue cursor. Reconnect and late spectators see the current beat.
 const beat=Math.floor((now-start)/15000),offset=Math.floor(start/60000)%cast.length
 const id=cast[(beat+offset)%cast.length],text=lines[id][(Math.floor(beat/cast.length)+Math.floor(start/60000))%lines[id].length]
 return {beat,id,name:names[id],text}
}
export function campfireView(state,now){
 const w=fireWindow(now)
 if(!w)return null
 const e=state.event,active=!!e&&now>=e.start&&now<e.end
 const night=now>=w.open&&now<w.close
 const phase=active?'active':!night?'closed':e&&now<e.cooldownUntil?'cooldown':w.close-now<60000?'closing':'ready'
 const candidate=active||phase==='cooldown'?Math.max(e.cooldownUntil,w.open):phase==='ready'?now:now<w.open?w.open:w.open+day
 const nextStart=candidate>=w.close-59999&&candidate<w.open+day?w.open+day:candidate
 return {world:state.world,serverNow:now,phase,event:e?{...e}:null,nextStart,dialogue:active?fireDialogue(state.world,e.start,now):null}
}
export function startCampfire(state,role,sequence,now){
 const bad=error=>({ok:false,error})
 if(!Number.isInteger(role)||role<0||role>=state.sequences.length||!Number.isSafeInteger(sequence)||sequence<=0||!validTime(now))return bad('invalid')
 if(sequence===state.sequences[role])return {ok:true,replayed:true,view:campfireView(state,now)}
 if(sequence!==state.sequences[role]+1)return bad('sequence')
 const w=fireWindow(now),view=campfireView(state,now)
 if(view.phase!=='ready')return bad(view.phase)
 if(w.close-now<60000)return bad('closing')
 const end=Math.min(now+fireDuration,w.close)
 state.event={id:state.world+'/'+now,start:now,end,cooldownUntil:end+fireCooldown}
 state.sequences[role]=sequence
 return {ok:true,view:campfireView(state,now)}
}
