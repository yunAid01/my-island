import type {Verdict} from '../../world/sports/rules.ts'

/** How a point or a match ended, in the words of the one who plays. */
export const call=(v:Verdict,won:boolean,good:boolean)=>
 won?(good?'이겼다! 정말 멋진 경기였어.':'아쉽게 졌어. 한 판 더 하자!'):v.why==='out'?'아웃!':v.why==='net'?'네트에 걸렸어!':v.why==='goal'?(good?'골!':'골을 내줬어.'):v.why==='basket'?(v.points===3?'3점 슛!':good?'골인!':'상대가 넣었어.'):good?'득점!':'한 점 내줬어.'
