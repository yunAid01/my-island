import type {Style} from './styles.ts'

const {sin,cos,abs,max}=Math
// How the dressed-up hammers swing, in the order of `fancyLooks`.
export const fancyStyles:readonly Style[]=[
 // 벚꽃: a waltz, one-two-three, dipping to either side under falling petals.
 {whirl:({turn,level,ease})=>{
   const a=turn*.75,s=sin(a*1.5)
   return {y:(.05+.1*level)*abs(sin(a*1.5))*ease,lean:-.1*ease,yaw:a*1.5,roll:.17*s*ease,pitch:.2+.08*cos(a),tilt:.3*s*ease,spin:0,
    legs:[[.3*max(0,s),.06+.3*max(0,s)],[.3*max(0,-s),.06+.3*max(0,-s)]],trail:true}},
  slam:{leap:.85,turns:2,hops:1,side:.45,back:.25},burst:{puff:1.1,bits:1.8,spike:.8,up:1.9}},
 // 은하수: weightless, drawing one wide ring of stars after another.
 {whirl:({held,turn,level,ease})=>{
   const a=turn*.55
   return {y:ease*(.25+.55*level+.1*sin(held*2.2)),lean:-.2*ease,yaw:a,roll:.24*sin(held*1.6)*ease,pitch:.34+.14*cos(a*2)*ease,tilt:.3*sin(a*2)*ease,spin:turn*1.3,
    legs:[[.45+.2*sin(held*2.2),.22],[-.15+.2*cos(held*2.2),.22]],trail:true}},
  slam:{leap:2,turns:2,hops:1,side:0,back:.3},burst:{puff:1.2,bits:1.75,spike:1.4,up:1.7}},
 // 딸기 케이크: whisking a sky-high bowl of cream, hips and all.
 {whirl:({turn,level,ease})=>{
   const a=turn*1.15,s=sin(a),b=sin(turn*.5)
   return {y:.05*abs(cos(turn*.5)),lean:-.05*ease,yaw:.35*b*ease,roll:.13*b*ease,pitch:.24+(.12+.12*level)*cos(a)*ease,tilt:(.2+.18*level)*s*ease,spin:turn*.6,
    legs:[[0,.1+.3*max(0,b)],[0,.1+.3*max(0,-b)]]}},
  slam:{leap:.6,turns:0,hops:3,side:0,back:.4},burst:{puff:1.45,bits:1.6,spike:.9,up:1.5}},
 // 보석 왕관: a royal parade, knees high, the mace flashing round in the hands.
 {whirl:({turn,level,ease})=>{
   const a=turn*.62,s=sin(a)
   return {y:.09*abs(cos(a))*ease,lean:.06*ease,yaw:turn*.31,roll:.05*s*ease,pitch:.08+.06*abs(s),tilt:(.2+.1*level)*sin(a*.5)*ease,spin:turn*2.4,
    legs:[[-1.25*max(0,s),.06],[-1.25*max(0,-s),.06]]}},
  slam:{leap:1,turns:1,hops:1,side:.9,back:.2},burst:{puff:.95,bits:1.7,spike:1.7,up:1.35}},
 // 요정 나비: fluttering from flower to flower.
 {whirl:({held,turn,level,ease})=>{
   const a=turn*.36,s=sin(a),beat=sin(held*15)
   return {y:ease*(.3+.45*level+.16*sin(a*2)+.05*beat),lean:(-.26+.05*beat)*ease,yaw:.85*s*ease,roll:.26*cos(a)*ease,pitch:.27+.09*beat*ease,tilt:-.36*cos(a)*ease,spin:.5*s,
    legs:[[.6+.12*beat,.06],[.8-.12*beat,.06]],trail:true}},
  slam:{leap:1.45,turns:1,hops:2,side:-.7,back:.2},burst:{puff:1.05,bits:1.75,spike:1,up:2}},
 // 회전목마: seated as on a pony, gliding up and down while it all goes round.
 {whirl:({turn,level,ease})=>{
   const a=turn*.8
   return {y:ease*(.28+.24*level)*(1+sin(a)),lean:-.08*ease,yaw:turn*.7,roll:0,pitch:.13+.05*cos(a),tilt:0,spin:-turn*1.1,
    legs:[[-.95*ease,.32],[-.95*ease,.32]],trail:true}},
  slam:{leap:.95,turns:3,hops:2,side:0,back:.3},burst:{puff:1.15,bits:1.65,spike:1.25,up:1.6}}
]
