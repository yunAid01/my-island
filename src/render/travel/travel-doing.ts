import type {Moment} from '../../world/quests/island-life.ts'
export const doing:Record<Moment['kind'],(friend:string)=>string>={
 walk:()=>'어딘가로 걸어가는 중',wave:f=>f?f+' 기다리는 중':'안녕!',talk:f=>f+' 만나서 수다 떠는 중',hear:f=>f+' 이야기 듣는 중',
 fish:()=>'찌만 바라보는 중',nap:()=>'쿨쿨 낮잠 중',read:()=>'책에 푹 빠진 중',dance:()=>'혼자 춤추는 중',drill:()=>'하나, 둘! 운동 중',
 pick:()=>'뭔가 줍는 중',swing:()=>'살금살금 나비 쫓는 중',look:()=>'주변을 둘러보는 중',gaze:()=>'밤하늘 구경 중',sit:()=>'앉아서 쉬는 중',stretch:()=>'쭉쭉 기지개 켜는 중'
}
