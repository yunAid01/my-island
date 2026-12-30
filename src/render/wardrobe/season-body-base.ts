import * as T from 'three'
import {type SeasonOutfit} from '../../world/wardrobe/season-clothes.ts'
import {group,shape} from '../pets/toys.ts'
import {tailored} from './tailoring.ts'
import {ball,bead,cord,deeper,leafBlade,mix,paler,petal,stamp,thread} from './season-motifs.ts'
import {sin,PI,tau,sides,sew,soften,pin,hang,lapels,strip,along,bow} from './season-profile.ts'
import type {Ring,Profile} from './season-profile.ts'
// -------------------------------------------------------------- clothes
export const bodies:Record<string,readonly Ring[]>={
 tee:[[.27,.47],[.3,.49],[.6,.472],[.78,.445],[.85,.37]],
 cardigan:[[.24,.5],[.28,.52],[.6,.49],[.79,.455],[.86,.37]],
 overall:[[.25,.5],[.29,.52],[.46,.5],[.62,.475],[.79,.445],[.85,.37]],
 varsity:[[.31,.47],[.34,.525],[.5,.515],[.79,.465],[.87,.38]],
 jacket:[[.33,.49],[.36,.515],[.5,.5],[.79,.46],[.87,.38]],
 hoodie:[[.24,.49],[.29,.52],[.58,.505],[.79,.46],[.86,.39]],
 apron:[[.22,.55,0,.012],[.4,.51],[.56,.46],[.79,.44],[.85,.37]],
 dress:[[.2,.58,0,.022],[.36,.53],[.56,.45],[.79,.435],[.85,.37]],
 robe:[[.17,.53],[.2,.545],[.5,.49],[.79,.455],[.86,.38]],
 knit:[[.25,.49],[.29,.53],[.36,.52],[.6,.5],[.79,.46],[.87,.38]],
 vest:[[.27,.48],[.31,.5],[.6,.485],[.79,.45],[.85,.37]],
 coat:[[.15,.56],[.18,.575],[.46,.5],[.8,.462],[.87,.39]],
 hanbok:[[.15,.6,0,.018],[.34,.57],[.6,.47],[.8,.44],[.86,.37]],
 tiered:[[.17,.6,0,.02],[.36,.54],[.56,.45],[.79,.435],[.85,.37]],
 tail:[[.32,.48],[.35,.5],[.6,.475],[.79,.45],[.87,.38]],
 suit:[[.29,.5],[.33,.525],[.56,.475],[.79,.455],[.87,.38]],
 dopo:[[.12,.56],[.16,.575],[.5,.5],[.79,.46],[.87,.385]],
 tutu:[[.34,.57],[.42,.5],[.52,.445],[.79,.43],[.85,.36]],
 gown:[[.1,.63,0,.024],[.26,.6],[.44,.52],[.57,.44],[.79,.43],[.85,.36]],
 poncho:[[.28,.6],[.31,.61],[.56,.54],[.78,.45],[.87,.37]],
 wetsuit:[[.24,.48],[.28,.49],[.55,.455],[.79,.44],[.87,.37]],
 puffdress:[[.2,.5],[.26,.59],[.42,.6],[.56,.45],[.79,.435],[.85,.37]],
 mermaid:[[.1,.6,0,.035],[.2,.52],[.32,.47],[.56,.44],[.79,.43],[.85,.36]],
 cape:[[.22,.61,0,.02],[.26,.615,0,.015],[.54,.56],[.78,.46],[.87,.38]],
 puffer:[[.24,.5],[.28,.55],[.6,.53],[.79,.48],[.87,.4]],
}
export const bodyDeep=.82
export const cloth=(name:string):Profile=>({rows:bodies[name]!,deep:bodyDeep,fine:soften(bodies[name]!)})
export const neck=(p:T.Group,c:number,r=.36,h=.05)=>sew(p,c,{deep:.84,rows:[[.82,r],[.84,r+.035],[.84+h,r+.02],[.85+h,r-.03]]})
export const buttonsDown=(p:T.Group,f:Profile,c:number,n=4,a=0)=>{for(let i=0;i<n;i++){const g=pin(p,f,.36+i*(.4/(n-1)),a,.022);bead(g,c,0,0,0,.032,.032,.014);bead(g,deeper(c,.4),0,0,.012,.01,.01,.005)}}
export const bodyWork:Record<string,(p:T.Group,f:Profile,o:SeasonOutfit)=>void>={
 tee(p,f,o){neck(p,o.trim);strip(p,f,deeper(o.color,.14),.28,.31,.01)},
 cardigan(p,f,o){for(const e of sides)along(p,f,o.trim,.03,[[.27,e*.09],[.5,e*.09],[.68,e*.14],[.84,e*.5]]);sew(p,o.trim,{deep:bodyDeep,rows:[[.22,.5],[.24,.535],[.3,.535],[.32,.51]]});buttonsDown(p,f,o.accent,3,.09);tailored(p,'pouch',thread.cream,0,.74,.31,.17,.2,.08)},
 overall(p,f,o){
  strip(p,{rows:[[.55,.482],[.86,.38]],deep:bodyDeep},o.trim,.62,.85,.012)
  tailored(p,'pouch',o.color,0,.6,.35,.52,.36,.12);for(const e of sides){along(p,f,o.color,.034,[[.72,e*.42],[.82,e*.6],[.86,e*1.2]],.02);along(p,f,o.color,.034,[[.86,PI-e*1.2],[.76,PI-e*.6],[.62,PI-e*.3]],.02);const g=pin(p,f,.74,e*.42,.06);bead(g,thread.gold,0,0,0,.035,.035,.015)}
  for(const e of sides)along(p,f,paler(o.color,.45),.008,[[.29,e*.06],[.4,e*.06],[.44,e*.3],[.44,e*1.2]],.008)
 },
 // A letterman jacket: ribbed hem and neck with a stripe, a placket and five snaps.
 varsity(p,f,o){for(const [y,t,r] of [[.29,.42,.5],[.8,.91,.415]] as const){sew(p,o.trim,{deep:y<.5?bodyDeep:.87,rows:[[y,r-.03],[y+.02,r+.035],[t-.02,r+(y<.5?.045:.03)],[t,r-(y<.5?0:.04)]]});strip(p,{rows:[[y,r+.045],[t,r+.045]],deep:y<.5?bodyDeep:.87},o.color,(y+t)/2-.018,(y+t)/2+.018,.006)}along(p,f,deeper(o.color,.22),.012,[[.43,0],[.6,0],[.79,0]]);buttonsDown(p,f,o.accent,4)},
 jacket(p,f,o){sew(p,o.trim,{deep:bodyDeep,rows:[[.31,.49],[.33,.525],[.38,.525],[.4,.505]]});lapels(p,f,o.trim,.71,.13);along(p,f,deeper(o.color,.25),.012,[[.37,0],[.55,0],[.72,0]])},
 hoodie(p,f,o){sew(p,o.color,{deep:.9,rows:[[.78,.42],[.82,.5],[.9,.49],[.93,.4]]});if(!o.coat.includes('belly'))tailored(p,'pouch',deeper(o.color,.1),0,.4,.38,.42,.17,.1);for(const e of sides){along(p,f,o.trim,.014,[[.82,e*.16],[.7,e*.2],[.6,e*.18]],.05);bead(pin(p,f,.6,e*.18,.05),o.trim,0,0,0,.022,.03,.022)}sew(p,deeper(o.color,.12),{deep:bodyDeep,rows:[[.22,.49],[.24,.525],[.3,.53],[.32,.515]]})},
 apron(p,f,o){tailored(p,'pouch',o.trim,0,.68,.31,.42,.3,.12);strip(p,f,o.trim,.545,.585,.02);for(let i=-4;i<=4;i++){const g=hang(p,f,.55,.23,i*.16,.012);shape(g,petal(),i%2?o.trim:paler(o.trim,.3),0,0,0,.095,.33,.05)}for(const e of sides)along(p,f,o.trim,.026,[[.76,e*.38],[.84,e*.62],[.86,e*1.4]],.02);bow(pin(p,f,.56,PI,.03),o.trim,.17)},
 dress(p,f,o){neck(p,o.trim);for(let i=0;i<14;i++)along(p,f,deeper(o.color,.08),.012,[[.22,i*tau/14],[.36,i*tau/14],[.52,i*tau/14]],-.002)},
 robe(p,f,o){for(const e of sides)along(p,f,e>0?o.trim:paler(o.trim,.3),.036,[[.85,e*1.1],[.76,e*.5],[.62,-e*.1],[.5,-e*.42],[.36,-e*.5]],.014);strip(p,f,o.trim,.18,.225,.012)},
 knit(p,f,o){for(const a of [-.62,0,.62])for(const e of sides)along(p,f,paler(o.color,.22),.022,Array.from({length:9},(_,i)=>[.34+i*.055,a+e*.09*sin(i*PI/2)] as [number,number]),.01);sew(p,o.trim,{deep:.86,rows:[[.8,.38],[.83,.44],[.91,.43],[.93,.36]]});sew(p,o.trim,{deep:bodyDeep,rows:[[.23,.5],[.25,.54],[.31,.54],[.33,.52]]})},
 vest(p,f,o){tailored(p,'pouch',thread.cream,0,.66,.31,.3,.42,.12);neck(p,thread.cream,.35);for(const e of sides){along(p,f,o.trim,.022,[[.3,e*.13],[.5,e*.13],[.64,e*.24],[.82,e*.62]],.016);along(p,f,o.trim,.016,[[.42,e*.5],[.42,e*.95]],.012)}},
 coat(p,f,o){for(const e of sides){buttonsDown(p,f,thread.gold,3,e*.2)}lapels(p,f,o.trim,.68,.17);sew(p,o.trim,{deep:.86,rows:[[.81,.37],[.85,.45],[.92,.43],[.93,.37]]});along(p,f,deeper(o.color,.2),.012,[[.17,0],[.4,0],[.62,0]]);strip(p,f,deeper(o.color,.16),.16,.19,.012)},
 hanbok(p,f,o){sew(p,o.trim,{deep:bodyDeep,rows:[[.63,.495],[.65,.515],[.8,.47],[.87,.385]]});for(const e of sides)along(p,{rows:[[.63,.515],[.8,.47],[.87,.39]],deep:bodyDeep},e>0?thread.white:o.accent,.026,[[.86,e*1.1],[.77,e*.4],[.67,-e*.12]],.014);const g=pin(p,{rows:[[.6,.51],[.8,.47]],deep:bodyDeep},.69,.08,.05);for(const [x,h,k] of [[-.03,.44,0],[.05,.36,.18]] as const)shape(g,leafBlade(),mix(o.accent,thread.white,k),x,0,0,.06,h,.06).rotation.z=PI-x*3;shape(g,petal(),o.accent,0,0,.02,.06,.17,.08).rotation.z=1.4;for(let i=0;i<18;i++)along(p,f,deeper(o.color,.07),.012,[[.17,i*tau/18],[.36,i*tau/18],[.6,i*tau/18]],-.002)},
 tiered(p,f,o){for(let i=0;i<3;i++)sew(p,i%2?o.trim:paler(o.color,i*.12),{deep:bodyDeep,rows:[[.2+i*.13,.615-i*.05,0,.026],[.23+i*.13,.625-i*.05,0,.02],[.35+i*.13,.5-i*.03]]},11);neck(p,o.trim)},
 tail(p,f,o){for(const e of sides){const g=group(p,e*.13,.27,-.44);g.rotation.set(.16,0,e*.07);tailored(g,'pouch',o.color,0,0,0,.24,.42,.07);tailored(g,'pouch',o.trim,0,-.19,-.004,.22,.05,.07);}lapels(p,f,paler(o.color,.2),.66,.18);tailored(p,'pouch',thread.white,0,.7,.32,.22,.32,.1);bow(group(p,0,.8,.37),o.accent,.09,false)},
 suit(p,f,o){tailored(p,'pouch',thread.white,0,.7,.32,.24,.34,.1);lapels(p,f,paler(o.color,.16),.63,.2);const g=pin(p,f,.79,0,.045);bead(g,o.accent,0,0,0,.032,.028,.022);stamp(g,'kite',o.accent,0,-.13,0,.045,.12,.12);buttonsDown(p,f,thread.gold,2,.05);for(const e of sides){const b=pin(p,f,.42,e*.62,.01);tailored(b,'pouch',deeper(o.color,.14),0,0,0,.17,.05,.04)}const q=pin(p,f,.65,.62,.012);stamp(q,'triangle',o.trim,0,.02,0,.045,.05,.1);strip(p,f,deeper(o.color,.16),.29,.325,.012)},
 dopo(p,f,o){for(const e of sides)along(p,f,e>0?thread.white:paler(o.color,.22),.03,[[.86,e*1.1],[.76,e*.46],[.62,-e*.08],[.5,-e*.3]],.014);along(p,f,deeper(o.color,.22),.014,[[.48,-.3],[.32,-.34],[.14,-.36]],.006);const c=pin(p,f,.56,.12,.05);for(let k=0;k<2;k++)along(p,f,o.accent,.016,Array.from({length:25},(_,i)=>[.555+k*.03,i*tau/24] as [number,number]),.022);for(const x of [-.03,.035]){cord(c,o.accent,.013,[[0,0,0],[x,-.14,.012],[x*1.3,-.27,.02]]);shape(c,leafBlade(),o.accent,x*1.3,-.42,.02,.03,.17,.12)}bead(c,o.accent,0,0,.012,.035);tailored(p,'pouch',deeper(o.color,.14),0,.38,-.475,.2,.5,.05);strip(p,f,o.trim,.125,.165,.012)},
 tutu(p,f,o){for(let i=0;i<4;i++)sew(p,i%2?paler(o.color,.4):o.color,{deep:.88,rows:[[.31+i*.045,.63-i*.02,0,.036],[.325+i*.045,.635-i*.02,0,.036],[.44+i*.02,.43]]},13);neck(p,o.trim,.34);strip(p,f,o.accent,.47,.52,.02)},
 gown(p,f,o){neck(p,o.trim,.34);sew(p,paler(o.color,.28),{deep:bodyDeep,rows:[[.27,.63,0,.045],[.29,.635,0,.045],[.42,.555],[.56,.46]]},7);strip(p,f,o.trim,.545,.59,.022);for(const e of sides)shape(p,ball(),paler(o.color,.2),e*.4,.79,0,.13,.1,.16)},
 poncho(p,f,o){for(const [y,c] of [[.4,o.trim],[.46,o.accent],[.58,o.trim]] as const)strip(p,f,c,y,y+.035,.012);sew(p,o.trim,{deep:.88,rows:[[.82,.38],[.85,.44],[.92,.41],[.93,.35]]})},
 wetsuit(p,f,o){for(const e of sides)along(p,f,o.trim,.04,[[.27,e*.9],[.5,e*1.1],[.7,e*.95],[.85,e*.8]],.002);sew(p,o.trim,{deep:.86,rows:[[.82,.37],[.85,.41],[.91,.39],[.92,.35]]})},
 puffdress(p,f,o){neck(p,o.trim);strip(p,f,o.trim,.55,.59,.02)},
 mermaid(p,f,o){for(let i=0;i<10;i++)shape(pin(p,f,.24,i*tau/10,.004),petal(),i%2?o.trim:paler(o.color,.35),0,.05,0,.17,-.2,.1);strip(p,f,o.accent,.54,.57,.02)},
 cape(p,f,o){sew(p,deeper(o.color,.15),{deep:.9,rows:[[.8,.42],[.84,.5],[.92,.47],[.94,.38]]});for(const e of sides)along(p,f,o.trim,.024,[[.24,e*.1],[.5,e*.09],[.8,e*.1]],.012);strip(p,f,o.trim,.225,.265,.014)},
 puffer(p,_,o){for(let j=0;j<4;j++){const y=.25+.145*j,r=.52-j*.018;sew(p,j%2?paler(o.color,.1):o.color,{deep:.88,rows:[[y,r-.04],[y+.03,r+.02],[y+.075,r+.035],[y+.12,r+.015],[y+.145,r-.045]]})}sew(p,o.accent,{deep:.88,rows:[[.82,.4],[.85,.46],[.92,.44],[.94,.37]]})},
}
