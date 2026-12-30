import {cityStory} from '../city/city-district.ts'
import {residents} from '../residents/roster/neighbors.ts'
import {pickParkReply} from '../park/park-social.ts'
import {clubTalk} from '../residents/club/talk.ts'
import {coupleTalk} from '../residents/couple/talk.ts'
import {sisterTalk} from '../residents/sister/talk.ts'
import type {Local} from './locals.ts'

const voices=['station','market','garden','seaside']
/** What they have to say besides their line about this place: words they also use at home, none of them about being there. */
export function chatter(id:Local['id']):readonly string[]{
 if(id==='beomjin'||id==='taeyoung'||id==='seoyeon')return clubTalk[id].any
 if(id==='jiwon'||id==='yejin')return coupleTalk[id].any
 if(id==='jinju')return sisterTalk.any
 if(id.startsWith('host-'))return [0,1,2].flatMap(c=>[0,.5].map(roll=>pickParkReply(+id.slice(5),c,roll).text))
 const voice=cityStory.voices[voices.indexOf(id)]
 if(voice)return [voice[1]]
 if(id==='professor')return ['학점은 지나가도 학식 맛은 남는다네.','질문이 있으면 손을 들게. 없으면 발이라도 들게.','내 수업에는 지각이 없네. 어디서든 시작하면 그게 1교시니까.']
 if(id==='archive')return ['오래된 지도는 접힌 자리부터 닳는단다. 사람 마음도 그렇지.']
 if(id==='barber')return ['가위가 두 개라서 두 배로 빨라요. 두 배로 조심하고요!']
 return residents.find(([look])=>look!.id===id)?.[0]!.lines??[]
}
/** The next short talk, in pages: first about this island, then something not told lately. */
export function converse(who:Pick<Local,'id'|'line'>,told:string[],random=Math.random){
 const all=[who.line,...chatter(who.id)],fresh=all.filter(l=>!told.includes(l)),from=fresh.length?fresh:all
 const line=told.length?from[Math.floor(random()*from.length)]!:who.line
 told.push(line);if(told.length>=all.length)told.splice(0,told.length-1)
 return line.split('|')
}
