import {move,from,to,extra,type Position,type Rules,type Side,type Undo} from './types.ts'

export const pawn=1,knight=2,bishop=3,rook=4,queen=5,king=6
export const chessNames=['','폰','나이트','비숍','룩','퀸','킹'] as const
const back=[rook,knight,bishop,queen,king,bishop,knight,rook]
const straight=[[1,0],[-1,0],[0,1],[0,-1]] as const,slant=[[1,1],[1,-1],[-1,1],[-1,-1]] as const
const round=[...straight,...slant],leaps=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]] as const
const value=[0,100,320,335,500,950,0]
// Castling rights: 1 white short, 2 white long, 4 black short, 8 black long.
const rights:Record<number,number>={60:3,63:1,56:2,4:12,7:4,0:8}
const at=(r:number,c:number)=>r>=0&&r<8&&c>=0&&c<8?r*8+c:-1

function attacked(b:Int8Array,square:number,by:Side){
 const r=square>>3,c=square&7
 for(const d of [-1,1]){const i=at(r+by,c+d);if(i>=0&&b[i]===by*pawn)return true}
 for(const [x,y] of leaps){const i=at(r+y,c+x);if(i>=0&&b[i]===by*knight)return true}
 for(let k=0;k<8;k++){
  const [x,y]=round[k]!
  for(let n=1;;n++){
   const i=at(r+y*n,c+x*n);if(i<0)break
   const v=b[i]!*by;if(!v)continue
   if(v===queen||v===(k<4?rook:bishop)||n===1&&v===king)return true
   break
  }
 }
 return false
}
function steps(p:Position,only?:'takes'){
 const {board:b,turn:s}=p,out:number[]=[]
 const put=(i:number,j:number)=>{if(j<0||b[j]!*s>0||only&&!b[j])return;out.push(move(i,j))}
 for(let i=0;i<64;i++){
  const v=b[i]!*s;if(v<=0)continue
  const r=i>>3,c=i&7
  if(v===pawn){
   const push=(j:number)=>{if(j>>3===(s>0?0:7))for(const e of [queen,knight,rook,bishop])out.push(move(i,j,e));else out.push(move(i,j))}
   const one=at(r-s,c)
   if(!b[one]&&(!only||one>>3===(s>0?0:7))){push(one);if(!only&&r===(s>0?6:1)&&!b[one-8*s])out.push(move(i,one-8*s))}
   for(const d of [-1,1]){const j=at(r-s,c+d);if(j>=0&&(b[j]!*s<0||j===p.ep))push(j)}
  }else if(v===knight)for(const [x,y] of leaps)put(i,at(r+y,c+x))
  else if(v===king){
   for(const [x,y] of round)put(i,at(r+y,c+x))
   if(only||!(p.castle&(s>0?3:12)))continue
   const enemy=-s as Side
   if(p.castle&(s>0?1:4)&&!b[i+1]&&!b[i+2]&&!attacked(b,i,enemy)&&!attacked(b,i+1,enemy))out.push(move(i,i+2))
   if(p.castle&(s>0?2:8)&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!attacked(b,i,enemy)&&!attacked(b,i-1,enemy))out.push(move(i,i-2))
  }else for(let k=v===bishop?4:0;k<(v===rook?4:8);k++){
   const [x,y]=round[k]!
   for(let n=1;;n++){const j=at(r+y*n,c+x*n);if(j<0)break;put(i,j);if(b[j])break}
  }
 }
 return out
}
function make(p:Position,m:number):Undo{
 const b=p.board,i=from(m),j=to(m),v=b[i]!,s=p.turn,u:Undo={took:b[j]!,castle:p.castle,ep:p.ep,quiet:p.quiet,faced:false}
 b[j]=extra(m)?extra(m)*s:v;b[i]=0
 if(v===pawn*s&&j===p.ep)b[j+8*s]=0
 if(v===king*s&&Math.abs(i-j)===2){const h=j>i?j+1:j-2;b[(i+j)/2]=b[h]!;b[h]=0}
 p.castle&=~((rights[i]??0)|(rights[j]??0))
 p.quiet=u.took||v===pawn*s?0:p.quiet+1
 p.ep=-1
 // The square counts only while an enemy pawn stands ready to use it.
 if(v===pawn*s&&Math.abs(i-j)===16)for(const d of [-1,1]){const k=at(j>>3,(j&7)+d);if(k>=0&&b[k]===-pawn*s)p.ep=(i+j)/2}
 p.turn=-s as Side
 return u
}
function undo(p:Position,m:number,u:Undo){
 const b=p.board,i=from(m),j=to(m),s=p.turn=-p.turn as Side
 b[i]=extra(m)?pawn*s:b[j]!;b[j]=u.took
 if(b[i]===pawn*s&&j===u.ep)b[j+8*s]=-pawn*s
 if(b[i]===king*s&&Math.abs(i-j)===2){const h=j>i?j+1:j-2;b[h]=b[(i+j)/2]!;b[(i+j)/2]=0}
 p.castle=u.castle;p.ep=u.ep;p.quiet=u.quiet
}
// Simple habits of good play: hold the middle, march pawns, hide the king
// until the heavy pieces are gone.
function worth(p:Position){
 const b=p.board;let sum=0,heavy=0
 for(let i=0;i<64;i++){const v=Math.abs(b[i]!);if(v>pawn&&v<king)heavy+=value[v]!}
 const late=heavy<2600
 for(let i=0;i<64;i++){
  const x=b[i]!;if(!x)continue
  const s=x>0?1:-1,v=x*s,r=s>0?7-(i>>3):i>>3,c=i&7,mid=3.5-Math.max(Math.abs(r-3.5),Math.abs(c-3.5))
  let n=value[v]!
  if(v===pawn)n+=late?r*r*3:r*4+(c>1&&c<6&&r>2?mid*9:0)
  else if(v===knight)n+=mid*13-18
  else if(v===bishop)n+=mid*7+(r?0:-9)
  else if(v===rook)n+=r===6?18:c===3||c===4?6:0
  else if(v===queen)n+=mid*3
  else n+=late?mid*14:(r?-28*Math.min(r,3):0)+(c===6||c===2||c===1?26:c===3||c===5?-14:0)
  sum+=n*s
 }
 return sum*p.turn+8
}
export const chess:Rules={kind:'chess',width:8,height:8,value,steps,make,undo,worth,
 start(){
  const board=new Int8Array(64)
  back.forEach((v,c)=>{board[c]=-v;board[8+c]=-pawn;board[48+c]=pawn;board[56+c]=v})
  return {board,turn:1,castle:15,ep:-1,quiet:0,faced:false}
 },
 danger:(p,side)=>{const k=p.board.indexOf(king*side);return k<0||attacked(p.board,k,-side as Side)}
}
// Neither side can ever give mate: bare kings, one light piece, or bishops
// that all walk on the same colour.
export function bare(b:Int8Array){
 let light=0,shades=0
 for(let i=0;i<64;i++){
  const v=Math.abs(b[i]!)
  if(!v||v===king)continue
  if(v===knight){light++;shades|=4}
  else if(v===bishop){light++;shades|=1<<((i>>3)+(i&7)&1)}
  else return false
 }
 return light<2||shades===1||shades===2
}
