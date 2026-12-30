import type {IslandId} from '../land/islands.ts'
export type NodeId='entry'|'fork'|'sun'|'moon'|'secret'|'gate'|'boss'|'exit'
export type Node={id:NodeId,label:string,x:number,z:number,h:number,neighbors:readonly NodeId[],puzzle?:string}
type N=[label:string,x:number,z:number,h:number]
type Layout={name:string,story:string,ground:number,edge:number,feature:string,spots:readonly [N,N,N,N,N,N,N,N],links:readonly (readonly [NodeId,NodeId])[],puzzles:readonly [string,string,string],cues:readonly Cue[]}
export type Response='wait'|'step'|'light'|'listen'
export type Cue={signal:string,response:Response}
const commonLinks=[['entry','fork'],['fork','sun'],['fork','moon'],['sun','gate'],['moon','gate'],['gate','boss'],['boss','exit']] as const satisfies readonly (readonly [NodeId,NodeId])[]
const layout={
 lava:{name:'흑요석 안전 발판',story:'불씨 표식을 찾아 식은 길을 밝혀요.',ground:0x71524e,edge:0xf9915d,feature:'lava',spots:[['입구',0,5,0],['현무암 갈림길',0,2,.45],['식은 발판',-3,0,.7],['불씨 등불',3,0,.9],['숨은 흑요석 방',4,-3,.45],['가라앉은 아치',0,-2,1.1],['불씨 수호자',0,-5,1.35],['별빛 출구',0,-7,.8]],links:[...commonLinks,['moon','secret'],['secret','gate']],puzzles:['식은 발판 표식','불씨 등불 켜기','흑요석 별 찾기'],cues:[{signal:'노란 원이 커져요',response:'wait'},{signal:'파란 발자국이 켜져요',response:'step'},{signal:'등불이 반짝여요',response:'light'}]},
 sky:{name:'바람의 구름 길',story:'구름 섬의 소리를 듣고 안전한 다리를 찾아요.',ground:0xb1d2cb,edge:0x8bbdd4,feature:'cloud',spots:[['범선 선착장',0,5,.3],['구름 갈림길',0,2,1],['바람 종',-3,0,1.7],['부유 정원',3,0,1.3],['숨은 구름방',-5,-2,2],['종탑 앞 다리',0,-2,1.9],['구름 수호자',0,-5,2.25],['별빛 정류장',2,-7,1.5]],links:[...commonLinks,['sun','secret'],['secret','gate']],puzzles:['바람 종 듣기','구름 색 순서','숨은 깃털'],cues:[{signal:'바람 종이 울려요',response:'listen'},{signal:'하얀 다리가 드러나요',response:'step'},{signal:'바람이 잠잠해져요',response:'wait'}]},
 ice:{name:'빛을 담은 빙궁',story:'얼음 발판과 오로라 랜턴을 맞춰요.',ground:0xb6dfec,edge:0x89b7d5,feature:'ice',spots:[['눈꽃 입구',0,5,.2],['빙판 호수',-1,2,.15],['서리 랜턴',-3,-.1,.8],['얼음 발판',3,1,.35],['숨은 결정 동굴',4,-2,1.4],['빙궁 문',0,-3,1.4],['눈꽃 수호자',-1,-5.5,1.7],['눈길 출구',1,-7,1]],links:[...commonLinks,['moon','secret'],['secret','sun']],puzzles:['푸른 랜턴','눈꽃 발판','숨은 결정 조각'],cues:[{signal:'서리빛이 희미해져요',response:'light'},{signal:'반짝이는 발판이 나타나요',response:'step'},{signal:'오로라 종소리가 울려요',response:'listen'},{signal:'얼음이 잔잔해져요',response:'wait'}]},
 amazon:{name:'덩굴 신전의 숨은 길',story:'잎과 돌에 남은 표식을 연결해요.',ground:0x618758,edge:0x79b6a0,feature:'forest',spots:[['폭포 입구',0,5,.2],['이끼 갈림길',0,2,.5],['덩굴 길',-3,1,.8],['수련 늪',3,-.5,.1],['낡은 숨은 신전',5,-3,1.2],['돌 문자 아치',0,-2,1.3],['숲 수호자',-1,-5,1.6],['급류 출구',2,-7,.4]],links:[...commonLinks,['sun','moon'],['moon','secret'],['secret','gate']],puzzles:['덩굴 표식','물빛 잎','숨은 돌 문자'],cues:[{signal:'잎이 한쪽으로 흔들려요',response:'step'},{signal:'숲의 종소리가 들려요',response:'listen'},{signal:'꽃이 닫혔다가 펴요',response:'wait'}]},
 deep:{name:'산호 미로의 등불',story:'난파선의 등불을 따라 진주 방을 찾아요.',ground:0x4a7790,edge:0x71c6c3,feature:'coral',spots:[['잠수정 입구',0,5,0],['해초 갈림길',-1,2,.2],['열수구 등불',-4,0,.3],['산호 미로',3,0,.7],['비밀 진주 방',4,-3,.8],['난파선 문',0,-2,.4],['진주 수호자',0,-5,1.1],['잠수정 출구',-2,-7,.4]],links:[...commonLinks,['moon','secret'],['secret','gate']],puzzles:['열수구 등불','산호 색깔','진주 숨은 문'],cues:[{signal:'산호 불빛이 꺼져요',response:'light'},{signal:'물결 소리가 울려요',response:'listen'},{signal:'푸른 길이 밝혀져요',response:'step'},{signal:'물방울이 가라앉아요',response:'wait'}]},
 desert:{name:'태양과 그림자의 탑',story:'모래길의 그림자와 오아시스 기호를 읽어요.',ground:0xd2ad73,edge:0xd89169,feature:'sand',spots:[['협곡 입구',0,5,0],['모래 갈림길',0,2,.5],['해시계',-3,.5,1.1],['오아시스',3,0,.1],['숨은 수로',4,-3,.1],['모래시계 문',0,-2,1.4],['초승달 수호자',0,-5,1.6],['남쪽 출구',2,-7,.5]],links:[...commonLinks,['moon','secret'],['secret','gate']],puzzles:['태양 그림자','오아시스 기호','지하 수로 별'],cues:[{signal:'그림자가 길어져요',response:'wait'},{signal:'모래길이 드러나요',response:'step'},{signal:'물소리가 가까워져요',response:'listen'}]},
 squirrel:{name:'거목 뿌리의 비밀',story:'솔방울 다리와 도토리 표식으로 길을 열어요.',ground:0x9a865c,edge:0x87b16b,feature:'tree',spots:[['거목 입구',0,5,.2],['뿌리 갈림길',1,2,.5],['솔방울 다리',-3,0,1],['도토리 언덕',3,0,1.25],['비밀 나무집',-4,-3,1.6],['통나무 문',0,-2,1.4],['도토리 수호자',0,-5,1.8],['개암 개울',2,-7,.6]],links:[...commonLinks,['sun','secret'],['secret','gate']],puzzles:['솔방울 색','도토리 표식','비밀 나무집'],cues:[{signal:'솔방울 모양이 바뀌어요',response:'wait'},{signal:'나무가 소리를 내요',response:'listen'},{signal:'나뭇잎 발자국',response:'step'}]},
 moon:{name:'별자리 분화구',story:'월석과 별모래로 사라진 별자리를 되찾아요.',ground:0x928baa,edge:0xa8a0eb,feature:'star',spots:[['야간열차 입구',0,5,.2],['달그늘 갈림길',0,2,.4],['월석 관측대',-3,0,1.4],['별모래 웅덩이',3,0,.2],['숨은 유성 방',3,-3,1.9],['초승달 문',0,-2,1.25],['은하 수호자',-1,-5,2.1],['별빛 출구',1,-7,1]],links:[...commonLinks,['moon','secret'],['secret','sun'],['sun','moon']],puzzles:['월석 반사','별자리 이어보기','숨은 유성'],cues:[{signal:'별빛이 깜빡여요',response:'light'},{signal:'점선 별자리가 보여요',response:'step'},{signal:'은하 소리가 울려요',response:'listen'},{signal:'반짝임이 잦아들어요',response:'wait'}]}
} as const satisfies Record<IslandId,Layout>
const ids=['entry','fork','sun','moon','secret','gate','boss','exit'] as const
export function dungeon(island:IslandId){
 if(!Object.hasOwn(layout,island))throw new RangeError('Only an expedition island may enter')
 const l=layout[island]
 const nodes:Node[]=l.spots.map(([label,x,z,h],i)=>{
  const id=ids[i]!,neighbors=l.links.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[])
  return {id,label,x,z,h,neighbors,...(i>=2&&i<=4?{puzzle:l.puzzles[i-2]!}:{})}
 })
 return {...l,island,nodes}
}
