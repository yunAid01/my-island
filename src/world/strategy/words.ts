import {chessNames} from './chess.ts'
import {janggiName,score} from './janggi.ts'
import {rulesOf,type Match} from './match.ts'
import {extra,from,passing,to,type Kind,type Side} from './types.ts'

// Plain words for what happened on the board.
export const sideName=(kind:Kind,s:Side)=>kind==='janggi'?s>0?'초':'한':s>0?'하양':'보라'
export const pieceName=(kind:Kind,v:number)=>kind==='janggi'?janggiName(v):chessNames[Math.abs(v)]!
const closed=(word:string)=>{const c=word.charCodeAt(word.length-1)-0xac00;return c>=0&&c%28>0}
// The particle that fits a word's last letter.
const joined=(word:string,a:string,b:string)=>word+(closed(word)?a:b)
export function told(m:Match,before:Int8Array,step:number){
 const {kind}=m,v=before[from(step)]!,name=pieceName(kind,v),took=before[to(step)]!
 if(passing(step))return '한 수 쉬었어요'
 if(extra(step))return '폰이 '+joined(chessNames[extra(step)]!,'으로','로')+' 바뀌었어요'
 if(kind==='chess'&&Math.abs(v)===6&&Math.abs(from(step)-to(step))===2)return '킹과 룩이 함께 움직였어요 (캐슬링)'
 if(took)return joined(name,'이 ','가 ')+joined(pieceName(kind,took),'을','를')+' 잡았어요'
 if(kind==='chess'&&Math.abs(v)===1&&(from(step)-to(step))%8)return '폰이 지나가던 폰을 잡았어요 (앙파상)'
 return joined(name,'을','를')+' 움직였어요'
}
export function finale(m:Match):string{
 const e=m.end;if(!e)return ''
 const a=score(m.pos.board,1),b=score(m.pos.board,-1),points='초 '+a+'점, 한 '+b+'점'
 return {mate:m.kind==='janggi'?'외통이에요. 궁이 피할 곳이 없어요.':'체크메이트! 킹이 피할 곳이 없어요.',stalemate:'움직일 수 있는 말이 없어서 비겼어요 (스테일메이트).',
  repeat:'같은 모양이 세 번 나와서 비겼어요.',fifty:'50수 동안 잡힌 말도 폰의 움직임도 없어서 비겼어요.',bare:'남은 말로는 이길 수 없어서 비겼어요.',
  faceoff:'빅장! 두 궁이 마주 봐서 점수로 정했어요. '+points,count:(m.pos.quiet>1?'둘 다 쉬어서':'200수가 되어서')+' 점수로 정했어요. '+points,
  resign:'기권으로 끝났어요.',away:'친구가 오래 자리를 비워서 끝났어요.'}[e.why]
}
// The state of play in a few letters: points in janggi, the lead in chess.
export function standing(m:Match){
 if(m.kind==='janggi')return '초 '+score(m.pos.board,1)+' : 한 '+score(m.pos.board,-1)
 const worth=[0,1,3,3,5,9,0];let lead=0;for(const v of m.pos.board)lead+=Math.sign(v)*worth[Math.abs(v)]!
 return lead?(sideName('chess',lead>0?1:-1)+' +'+Math.abs(lead)):'말 점수가 같아요'
}
export function placeName(m:Match,i:number){
 const r=rulesOf(m.kind),v=m.pos.board[i]!,row=Math.floor(i/r.width),col=i%r.width
 return (m.kind==='chess'?'abcdefgh'[col]!+(8-row):(col+1)+'열 '+(row+1)+'행')+(v?', '+sideName(m.kind,v>0?1:-1)+' '+pieceName(m.kind,v):', 빈자리')
}
// 조다현 and 김원식 explain the rules to each other, as at the card table.
export const lessons:Record<Kind,readonly (readonly ['peace'|'spoon',string])[]>={
 janggi:[['peace','상대 궁이 피할 곳 없게 몰면 이겨! 궁을 노리면 "장군!", 막아 내면 "멍군!"이야.'],
  ['spoon','차는 곧게 끝까지. 포는 말 하나를 꼭 뛰어넘어서 곧게. 포끼리는 넘지도 잡지도 못해.'],
  ['peace','마는 곧게 한 칸 가서 비스듬히 한 칸, 상은 비스듬히 두 칸이야. 가는 길에 말이 서 있으면 못 가!'],
  ['spoon','졸과 병은 앞이나 옆으로 한 칸. 뒤로는 못 가. 인생이지.'],
  ['peace','궁이랑 사는 궁성 안에서만 선을 따라 한 칸! 차, 포, 졸도 궁성 안에서는 대각선을 탈 수 있어.'],
  ['spoon','시작 전에 마와 상의 자리를 골라. 초가 먼저 두고, 대신 한은 덤 1.5점을 받아.'],
  ['peace','둘 데가 마땅치 않으면 한 수 쉬어도 돼. 둘이 이어서 쉬면 남은 말 점수로 정해!'],
  ['spoon','두 궁이 마주 봤는데 안 비키면 빅장. 우리 판에서는 비기지 않고 점수로 정해. 200수가 되어도 마찬가지고.'],
  ['peace','차 13, 포 7, 마 5, 상이랑 사는 3, 졸은 2점! 같은 모양을 세 번 만드는 수는 못 둬.']],
 chess:[['peace','상대 킹이 피할 곳 없게 몰면 체크메이트! 하양이 먼저 둬.'],
  ['spoon','룩은 곧게, 비숍은 비스듬히, 퀸은 둘 다. 나이트는 ㄱ자로 뛰어넘고, 킹은 한 칸씩.'],
  ['peace','폰은 앞으로 한 칸, 처음에만 두 칸도 돼. 잡을 때는 비스듬히!'],
  ['spoon','폰이 끝줄에 닿으면 퀸이든 나이트든 원하는 말로 바뀌어. 출세했지.'],
  ['peace','상대 폰이 두 칸 뛰어서 내 폰 옆에 서면, 바로 다음 수에 지나간 자리로 가서 잡을 수 있어. 앙파상이야!'],
  ['spoon','캐슬링은 킹을 옆으로 두 칸 옮기고 룩이 넘어오는 거야. 둘 다 안 움직였고, 사이가 비었고, 체크가 아닐 때만.'],
  ['peace','둘 곳이 없는데 체크가 아니거나, 같은 모양이 세 번 나오거나, 남은 말로 이길 수 없으면 비겨!'],
  ['spoon','50수 동안 잡힌 말도, 폰의 움직임도 없으면 그것도 비긴 거고.']]
}
