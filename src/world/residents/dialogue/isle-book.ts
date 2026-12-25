import type {Region} from '../../terrain.ts'
// The shape of an island's dialogue book, and how its young ones address an elder.
type Voices=readonly [readonly string[],readonly string[],readonly string[],readonly string[]]
type Four=readonly [string,string,string,string]
export type IsleBook={
 scenes:Record<'0-1'|'0-2'|'0-3'|'1-2'|'1-3'|'2-3',readonly string[]>,
 stories:Voices,replies:Voices,
 // Finding the player listening, and talking about them while they are away.
 caught:Four,gossip:Four,
 moments:Record<'morning'|'day'|'sunset'|'night'|'weather'|'again'|'news',Four>
}
// How the younger ones agree with an elder: island, elder, then speaker.
export const toElder:Partial<Record<Region,{elder:number,lines:Partial<Record<number,string>>}>>={
 lava:{elder:3,lines:{0:'그러게 말이에요!',1:'흥, 맞는 말씀이네요.'}},
 sky:{elder:3,lines:{2:'오, 그 말씀 멋진데요!'}},
 ice:{elder:3,lines:{0:'…뭐, 그렇긴 하네요.',1:'하하, 맞아요!',2:'그렇습니다.'}},
 desert:{elder:3,lines:{0:'그러네요. 물 드실래요?',1:'우와, 적어 둘게요!',2:'어머, 정말요?'}},
 moon:{elder:1,lines:{0:'반짝이는 말씀이에요!',2:'음냐… 좋아요…',3:'그렇습니다.'}},
 squirrel:{elder:3,lines:{0:'역시 촌장님이세요!',1:'어? 아, 네! 맞아요!',2:'어머, 진짜요?'}}
}
