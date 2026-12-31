import type {Reel} from './reel.ts'
/** The ways a beaten monster goes: thrown off, over onto its side, spun up like a top, pressed flat,
 *  circling down out of the air, or the long goodbye of a boss. */
export type Fall='flung'|'flop'|'whirl'|'flat'|'spiral'|'grand'
export const fallTimes:Record<Fall,number>={flung:.5,flop:1,whirl:.9,flat:.95,spiral:1,grand:1.75}
/** Everybody sees the same one, so it follows from which monster it is and which of its lives this was. */
export function fallOf(slot:number,life:number,flies:boolean,boss:boolean):Fall{
 if(boss)return 'grand'
 const all:Fall[]=flies?['spiral','whirl','flung']:['flop','flat','whirl','flung']
 return all[(((slot*7+3)>>1)+life)%all.length]!
}
const ease=(v:number,a:number,b:number)=>{const u=Math.min(1,Math.max(0,(v-a)/(b-a)));return u*u*(3-2*u)}
const {sin,cos,exp,PI,max}=Math
/** `a` seconds after the last blow bit. It always ends with a small swell and a pop to nothing. */
export function fallAt(fall:Exclude<Fall,'flung'>,a:number,push:number,light:number):Reel{
 const end=fallTimes[fall],pop=ease(a,end-.2,end),puff=ease(a,end-.34,end-.2)*(1-pop),size=(1+.16*puff)*(1-pop),go=1-(1-Math.min(1,a/.22))**3
 const r:Reel={back:.9*go*max(.4,push)*light,side:0,up:0,tip:0,lean:0,spin:0,wide:1,tall:1,size}
 if(fall==='flop'){
  const down=ease(a,.04,.3),hop=a>.3?.16*max(0,sin((a-.3)*PI/.16))*exp(-(a-.3)*7):0
  r.lean=-PI*.5*down+hop*.5;r.up=.62*sin(PI*Math.min(1,a/.3))+.3*down+hop;r.tip=down*.08*sin(a*34)*exp(-max(0,a-.3)*2.2)
 }else if(fall==='whirl'){
  const u=a/end;r.spin=30*u*u+3*u;r.up=.12+1.15*u*u;r.back*=1-.4*u;r.wide=1-.3*ease(a,.2,.7);r.tall=1+.34*ease(a,.2,.7);r.lean=.16*sin(a*17)*(1-u)
 }else if(fall==='flat'){
  const press=ease(a,0,.1),wave=exp(-6*max(0,a-.1))*cos(max(0,a-.1)*26);r.back*=.35
  r.tall=1-press*(.8-.12*wave);r.wide=1+press*(.52-.14*wave);r.up=.5*ease(a,end-.3,end-.12);r.tall+=(1-r.tall)*ease(a,end-.32,end-.16);r.wide+=(1-r.wide)*ease(a,end-.32,end-.16)
 }else if(fall==='spiral'){
  const u=a/end;r.back+=.55*sin(a*8.6)*(1-.4*u);r.side=.6*(1-cos(a*8.6))*(1-.4*u);r.up=.3*sin(PI*Math.min(1,a/.24))-.95*ease(a,.15,.8);r.spin=a*11;r.tip=.5*sin(a*8.6+1);r.lean=.42
 }else{
  // A boss reels three times, shakes, swells up and only then is gone.
  const beat=[.16,.46,.76].reduce((n,at)=>n+(a>at?exp(-(a-at)*11):0),0),shake=ease(a,.85,1.25)*(1-pop)
  r.back=.42*go*light+.1*beat;r.lean=.2*sin(a*10.5)*(1-ease(a,.8,1.1));r.tip=.24*beat+.1*go;r.side=.035*sin(a*95)*shake;r.up=.28*ease(a,1.05,1.5);r.wide=1+.1*beat+.1*shake;r.tall=1-.12*beat+.08*shake;r.spin=9*pop
 }
 return r
}
