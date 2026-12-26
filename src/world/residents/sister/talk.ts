import type {Scene} from './day.ts'
// What the big sister says: unabashed, teasing, and quietly dependable. Each
// entry is one short talk, a bar between its pages.
export const sisterTalk:Record<Scene|'walk'|'night'|'any',readonly string[]>={
 any:['뭐야~ 언니 없으면 어떻게 살려고?|뭐, 없을 일은 없으니까 걱정 말고.','그걸 고민하고 있었어? 언니가 해결해 줄게.|일단 제일 쉬운 것부터 하나. 봐, 벌써 줄었지?','역시 나 좀 멋있지?|대답 안 해도 돼. 표정에 다 쓰여 있어.',
  '어휴 귀여워라.|어디 가서 언니 같은 사람 못 만난다?','쫄지 마. 안 되면 다른 방법 찾으면 되지.|방법은 늘 세 개쯤 있어. 두 개는 내가 알고.','누가 괴롭혔어? 이름 대봐.|…펫이 간식 뺏어 갔다고? 음, 그건 네가 져 줘.',
  '반박해 봐. 진짜로, 나 토론 좋아해.|근데 결론은 내가 맞는 걸로 끝날 거야.','오늘 할 일 다 했어? 안 했다고?|좋아, 그럼 놀고 나서 하자. 순서도 전략이야.','밥은 먹었어? 거짓말하면 티 난다.|얼른 뭐라도 먹고 와. 여기 있을게.',
  '내가 놀리는 건 애정 표현이야.|안 놀리면 그때 걱정해.'],
 pond:['연못에 비친 나 좀 봐.|아니 물고기 말고, 나.','물고기 안 잡혀? 자리가 아니라 마음이 급한 거야.|천천히 해. 언니가 옆에서 약 올려 줄게.'],
 street:['여기 옷 다 나한테 어울리지 않아?|문제는 옷이 나를 못 따라온다는 거지.','사고 싶은데 고민된다고? 논리적으로 보자.|갖고 싶다, 마일이 있다. 끝!'],
 alley:['짠! 달려 달려~|천천히 마셔. 달리는 건 기분만이야.','먹방 골목에 왔으면 한 잔은 예의지.|안주는 네가 골라. 계산은… 가위바위보?'],
 sea:['바다 보면서 멍때리는 것도 능력이야.|나? 당연히 잘하지.','답답하면 여기 와서 소리 질러.|창피하면 언니가 먼저 질러 줄게.'],
 home:['여기가 언니 집이야. 문 열려 있으니까 들어가 봐.|신발은 벗고. 과자는 들고.','옆집 회장님이 새벽부터 뛰자고 난리야.|나? 나는 응원 담당이지.'],
 walk:['따라올 거면 옆으로 와. 뒤에 있으면 심심하잖아.','어디 가냐고? 재밌는 데.|가 보고 재미없으면 재밌게 만들면 돼.'],
 night:['아직 안 잤어? 나는 되고 너는 안 돼.|논리? 언니잖아.','늦었다. 집까지 조심히 가.|무서우면 불러, 데려다줄게.']
}
// Prefers what was not told lately, and what fits the hour and the place.
export function sisterLines(scene:Scene|'walk',hour:number,told:string[],random=Math.random){
 const here=[...sisterTalk[scene],...(hour<5||hour>=21?sisterTalk.night:[])],all=[...here,...sisterTalk.any]
 const fresh=all.filter(l=>!told.includes(l)),near=fresh.filter(l=>here.includes(l))
 const from=near.length&&random()<.5?near:fresh.length?fresh:all,line=from[Math.floor(random()*from.length)]!
 told.push(line);if(told.length>9)told.shift()
 return line.split('|')
}
