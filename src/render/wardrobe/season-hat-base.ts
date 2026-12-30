import * as T from 'three'
import {type SeasonOutfit} from '../../world/wardrobe/season-clothes.ts'
import {group,shape} from '../pets/toys.ts'
import {tailored} from './tailoring.ts'
import {bead,cord,deeper,leafBlade,motif,paler,petal,stamp,thread} from './season-motifs.ts'
import {sin,cos,PI,tau,sides,sew,soften,stiff,pin,panel,bill,around,strip,along,bow,scatter} from './season-profile.ts'
import type {Ring,Profile} from './season-profile.ts'
// ---------------------------------------------------------------- hats
export const crown:readonly Ring[]=[[.62,.8],[.78,.55],[.84,.24],[.855,0]]
export const bases:Record<string,readonly Ring[]>={
 cap:[[.3,.86],[.36,.875],[.55,.84],...crown.slice(1)],
 beret:[[.3,.84],[.35,.88],[.45,1],[.6,1.03,.05],[.74,.84,.09],[.82,.45,.1],[.84,0,.1]],
 bucket:[[.2,1.06],[.24,1.07],[.44,.885],[.48,.87],[.72,.74],[.8,.62],[.815,.3],[.82,0]],
 hood:[[.26,.9],[.36,.925],[.52,.905],[.7,.75],[.84,.47],[.89,.2],[.9,0]],
 boater:[[.32,1.12],[.35,1.13],[.385,1.12],[.39,.87],[.68,.82],[.715,.79],[.73,0]],
 bonnet:[[.26,.9],[.34,.93],[.5,.91],[.7,.76],[.83,.48],[.87,0]],
 helmet:[[.27,1.08],[.31,1.1],[.42,.9],[.62,.8],[.78,.56],[.86,.2],[.875,0]],
 headband:[[.36,.862],[.375,.89],[.47,.875],[.485,.845]],
 beanie:[[.25,.88],[.29,.925],[.46,.92],[.485,.875],[.7,.745],[.84,.45],[.885,.16],[.89,0]],
 jokduri:[[.6,.36],[.63,.42],[.8,.46],[.96,.4],[.985,.34],[.985,0]],
 straw:[[.29,1.13],[.32,1.15],[.36,1.12],[.41,.89],[.64,.79],[.78,.55],[.84,.2],[.845,0]],
 puff:[[.3,.86],[.42,.865],[.5,.97,0,.02],[.66,1.02,0,.035],[.82,.8,0,.03],[.92,.4],[.94,0]],
 top:[[.33,1.03],[.36,1.05],[.385,1.02],[.4,.85],[.7,.77],[1.02,.8],[1.045,.78],[1.05,0]],
 turban:[[.28,.88],[.36,.96],[.52,.98],[.68,.86],[.8,.6],[.87,.3],[.88,0]],
 leafcrown:[[.38,.865],[.4,.885],[.46,.88],[.48,.85]],
 sun:[[.25,1.17,0,.045],[.28,1.18,0,.045],[.36,1.02,0,.02],[.41,.885],[.64,.78],[.78,.54],[.84,0]],
 tiara:[[.42,.845],[.43,.872],[.5,.855],[.51,.83]],
 hairpin:[[.42,.85],[.6,.78],[.76,.55],[.83,.22],[.84,0]],
 visor:[[.34,.865],[.36,.89],[.5,.875],[.52,.845]],
 sailor:[[.33,.86],[.36,.9],[.48,.92],[.5,.88],[.56,.88],[.62,.97],[.7,.93],[.78,.6],[.8,0]],
 swimcap:[[.24,.86],[.29,.88],[.5,.86],...crown],
 lilypad:[[.5,1.16,0,.03],[.52,1.17,0,.03],[.6,.95],[.72,.62],[.76,.2],[.75,0]],
 scoop:[[.4,.87],[.44,.95],[.52,.93],[.6,.9],[.78,.7],[.92,.4],[.98,0]],
 petalhat:[[.34,.86],[.4,.88],[.6,.8],[.76,.55],[.82,0]],
 tricorn:[[.32,.86],[.46,.87],[.66,.78],[.79,.56],[.83,0]],
 pineapple:[[.28,.86],[.34,.9],[.56,.86],[.72,.68],[.82,.36],[.84,0]],
 fanband:[[.34,.862],[.355,.895],[.45,.88],[.465,.848]],
 jelly:[[.28,1.02,0,.05],[.33,1.05,0,.03],[.5,1.02],[.72,.84],[.9,.5],[.97,.18],[.98,0]],
 nemes:[[.3,.87],[.36,.91],[.56,.89],[.74,.7],[.85,.36],[.87,0]],
 crest:[[.36,.862],[.38,.89],[.54,.86],[.56,.83]],
 crown:[[.4,.85],[.42,.89],[.47,.895],[.5,.875],[.62,.88],[.64,.86]],
 sunburst:[[.4,.85],[.42,.88],[.52,.87],[.54,.84]],
 nut:[[.32,.86],[.38,.94],[.52,.95],[.7,.79],[.84,.48],[.92,.16],[.93,0]],
 mushroom:[[.3,.88],[.27,1.1],[.33,1.18],[.5,1.12],[.72,.86],[.88,.48],[.93,0]],
 floppy:[[.24,1.15,0,.06],[.27,1.16,0,.06],[.42,.88],[.66,.74],[.86,.46,.06],[1.02,.2,.2],[1.08,0,.3]],
 chef:[[.3,.86],[.32,.885],[.5,.875],[.56,.95,0,.02],[.72,1.04,0,.05],[.9,.86,0,.05],[1.02,.4],[1.03,0]],
 mortar:[[.32,.86],[.36,.88],[.56,.84],[.7,.7],[.76,.5],[.78,0]],
 bandana:[[.3,.865],[.34,.89],[.54,.86],[.72,.68],[.83,.38],[.85,0]],
 robin:[[.32,.9],[.36,.95],[.44,.9],[.6,.79],[.78,.5],[.93,.16],[.96,0]],
 gat:[[.41,1.18],[.425,1.185],[.44,1.18],[.45,.85],[.62,.76],[.8,.66],[1.02,.6],[1.04,.58],[1.045,0]],
 night:[[.29,.875],[.33,.9],[.55,.83],[.76,.6,-.07],[.94,.38,-.3],[1.02,.24,-.56],[.96,.12,-.78],[.86,0,-.87]],
 cookiecap:[[.38,.9],[.4,.98],[.5,1],[.66,.92],[.78,.6],[.83,0]],
 ushanka:[[.28,.87],[.33,.94],[.5,.94],[.6,.87],[.76,.7],[.85,.4],[.87,0]],
 busby:[[.3,.865],[.36,.93],[.7,.96],[.98,.9],[1.1,.66],[1.14,0]],
 ayam:[[.42,.87],[.44,.9],[.66,.79],[.76,.66],[.77,.62]],
 wizard:[[.27,1.15,0,.05],[.3,1.16,0,.05],[.4,.89],[.6,.72],[.82,.42,.06],[1.02,.2,.18],[1.13,.08,.34],[1.15,0,.4]],
}
export const hatDeep=.9
export const softened=new Map<string,Profile>()
export function cut(name:string):Profile{
 let f=softened.get(name)
 if(!f){const rows=bases[name]!;softened.set(name,f={rows,deep:hatDeep,...(stiff.has(name)?{}:{fine:soften(rows)})})}
 return f
}
export const hatWork:Record<string,(h:T.Group,o:SeasonOutfit)=>void>={
 cap(h,o){
  bill(h,o.trim,.36,1.2)
  const f=cut('cap')
  around(6,a=>along(h,f,deeper(o.color,.16),.011,[[.4,a],[.6,a],[.8,a]]));bead(h,o.trim,0,.86,-.04,.06,.045,.06)
 },
 visor(h,o){bill(h,o.trim,.4,1.26,.06)},
 bonnet(h,o){sew(h,o.trim,{deep:hatDeep,rows:[[.2,.96,0,.03],[.24,1.02,0,.03],[.32,.94]]},12);bow(group(h,0,.16,.86),o.trim,.14)},
 headband(h,o){strip(h,cut('headband'),paler(o.color,.4),.41,.435,.022)},
 beanie(h,o){around(26,a=>along(h,cut('beanie'),deeper(o.color,.12),.017,[[.28,a],[.37,a],[.47,a]],.004));strip(h,cut('beanie'),o.trim,.55,.61,.014)},
 jokduri(h,o){for(const s of [.63,.955])strip(h,cut('jokduri'),thread.gold,s,s+.035,.02);motif(group(h,0,.8,.41),'flower',o.accent,.1);bead(h,thread.red,0,1.03,-.04,.08);along(h,{rows:[[.3,.87],[.62,.8]],deep:hatDeep},o.accent,.02,[[.2,-1.5],[.45,-1.2],[.61,-.5]]);along(h,{rows:[[.3,.87],[.62,.8]],deep:hatDeep},o.accent,.02,[[.2,1.5],[.45,1.2],[.61,.5]])},
 straw(h,o){for(let i=0;i<5;i++)strip(h,cut('straw'),deeper(0xe9c67c,.14),.5+i*.065,.515+i*.065,.008);around(40,a=>bead(h,0xd3aa5d,1.145*sin(a),.322,1.145*hatDeep*cos(a)-.04,.034,.03,.034))},
 boater(h,o){for(const r of [1.02,1.09])sew(h,deeper(o.trim,.12),{deep:hatDeep,rows:[[.388,r],[.394,r+.015],[.388,r+.03]]});strip(h,cut('boater'),o.trim,.63,.7,.01)},
 top(h,o){strip(h,cut('top'),deeper(o.color,.3),.34,.375,.02)},
 turban(h,o){const f=cut('turban');for(let i=0;i<5;i++)along(h,f,i%2?paler(o.color,.2):o.color,.055,[[.32+i*.09,-2.6],[.38+i*.1,-1.3],[.5+i*.075,0],[.38+i*.1,1.3],[.32+i*.09,2.6]],-.012)},
 leafcrown(h,o){const f=cut('leafcrown');around(22,(a,i)=>{const g=pin(h,f,.42+(i%2)*.03,a);shape(g,leafBlade(),i%3?thread.leaf:paler(thread.leaf,.3),0,-.05,0,.085,.26,.07).rotation.set(.3,0,(i%2?.7:-.7))});along(h,f,thread.bark,.03,Array.from({length:13},(_,i)=>[.42+.02*sin(i*2),i*tau/12] as [number,number]))},
 tiara(h,o){const f=cut('tiara');strip(h,f,thread.gold,.425,.505,.012);for(let i=-3;i<=3;i++){const g=pin(h,f,.5,i*.22),k=.3-Math.abs(i)*.055;stamp(g,'diamond',thread.gold,0,k*.7,0,.06,k,.09);bead(g,i%2?paler(o.accent,.4):o.accent,0,k*.72,.04,.032)}},
 hairpin(h,o){for(const s of sides){bead(h,0x40303a,s*.4,.84,-.2,.3,.24,.26);const g=group(h,s*.42,.88,-.02);g.rotation.z=s*.5;motif(g,'flower',o.accent,.13).position.z=.24}cord(h,thread.gold,.028,[[-.98,.88,-.12],[0,.99,-.14],[.98,.88,-.12]]);for(const s of sides)motif(group(h,s*1.0,.88,-.1),'gem',o.accent,.075)},
 sailor(h,o){strip(h,cut('sailor'),o.trim,.38,.46,.014);for(const s of sides)shape(h,leafBlade(),o.trim,s*.08,.42,-.84,.07,.44,.1).rotation.z=PI+s*.3},
 swimcap(h,o){for(const s of [-.42,0,.42])along(h,cut('swimcap'),o.trim,.022,[[.4,s*.7],[.6,s*.8],[.76,s]]);strip(h,cut('swimcap'),o.trim,.25,.3,.016)},
 lilypad(h,o){const f=cut('lilypad');around(11,a=>along(h,f,paler(o.color,.35),.014,[[.52,a],[.6,a],[.7,a]],.01),.3);sew(h,deeper(o.color,.1),{deep:hatDeep,rows:[[.3,.87],[.5,.85],[.54,.9]]})},
 petalhat(h,o){const f=cut('petalhat');for(const [n,y,k] of [[14,.4,0],[14,.44,.2]] as const)around(n,a=>{const g=pin(h,f,y,a);g.rotation.x=.9-(k?.35:0);shape(g,petal(),paler(o.color,k),0,-.04,0,.17,k?.27:.33,.1)},k)},
 tricorn(h,o){const f=cut('tricorn');around(3,a=>{for(const e of [-1,0,1]){const g=pin(h,f,.4,a+e*.55);shape(g,petal(),o.color,0,-.05,.0,.42,e?.36:.44,.16)}along(h,{rows:[[.3,.98],[.7,1.02]],deep:hatDeep},o.trim,.026,[[.56,a-.98],[.72,a-.5],[.77,a],[.72,a+.5],[.56,a+.98]])},PI)},
 pineapple(h,o){const f=cut('pineapple');for(let j=0;j<4;j++)around(16-j*3,a=>{const g=pin(h,f,.37+j*.11,a);stamp(g,'diamond',j%2?o.trim:deeper(o.color,.12),0,0,-.01,.115,.085,.14);bead(g,o.second,0,0,.035,.02)},j*.2)},
 fanband(h,o){const f=cut('fanband'),g=pin(h,f,.44,-.7);for(let i=0;i<9;i++){const b=group(g);b.rotation.z=(i-4)*.27;stamp(b,'square',i%2?o.trim:o.accent,0,.21,i*.004,.052,.3,.1);bead(b,thread.gold,0,.42,.02,.03)}bead(g,thread.gold,0,0,.05,.06)},
 nemes(h,o){const f=cut('nemes');for(let i=0;i<5;i++)strip(h,f,i%2?o.accent:o.trim,.38+i*.075,.415+i*.075,.012);for(const s of sides)for(let j=0;j<5;j++)panel(h,j%2?o.accent:o.trim,[[.24-j*.115,.86],[.25-j*.115,.99-.012*j],[.355-j*.115,.985-.012*j],[.36-j*.115,.86]],s*1.0,s*1.95,0,.01)},
 crown(h,o){const f=cut('crown');strip(h,f,thread.gold,.41,.63,.014);around(16,a=>bead(pin(h,f,.44,a,.03),paler(o.accent,.5),0,0,0,.026))},
 crest(h,o){const f=cut('crest');strip(h,f,thread.gold,.37,.41,.02);strip(h,f,thread.gold,.51,.55,.02)},
 sunburst(h,o){const f=cut('sunburst');strip(h,f,thread.gold,.41,.53,.02);for(let i=0;i<13;i++){const a=(i-6)*.27,g=group(h,.8*sin(a),.46+.34*cos(a),-.18);g.rotation.z=-a;stamp(g,'triangle',i%2?o.accent:thread.gold,0,.18,0,.07,i%2?.17:.25,.2)}},
 nut(h,o){const f=cut('nut');for(let j=0;j<4;j++)around(20-j*4,a=>shape(pin(h,f,.42+j*.12,a),petal(),j%2?o.accent:deeper(o.color,.18),0,.05,-.02,.11,-.15,.09),j*.16)},
 mushroom(h,o){sew(h,o.trim,{deep:hatDeep,rows:[[.29,.86],[.27,1.02],[.28,1.09]]})},
 floppy(h,o){strip(h,cut('floppy'),o.accent,.43,.52,.02)},
 chef(h,o){around(18,a=>along(h,cut('chef'),deeper(o.color,.1),.014,[[.54,a],[.68,a],[.84,a]],.004))},
 mortar(h,o){const board=group(h,0,.82,-.04);board.rotation.y=PI/4;tailored(board,'pouch',o.color,0,0,0,1.5,.06,1.5);bead(h,o.accent,0,.87,-.04,.07,.04,.07)},
 bandana(h,o){const f=cut('bandana');strip(h,f,o.trim,.31,.36,.016);bow(pin(h,f,.36,PI),o.color,.24);scatter(h,f,'diamond',o.trim,.44,.76,.05,8,2)},
 robin(h,o){for(const s of sides)shape(h,petal(),deeper(o.color,.1),s*.55,.34,.1,.44,.36,.5).rotation.z=-s*.5;bill(h,deeper(o.color,.1),.38,1.22,.02)},
 gat(h,o){const f=cut('gat');strip(h,f,o.accent,.47,.55,.02);for(const r of [1.0,1.1,1.17])sew(h,deeper(o.color,.2),{deep:hatDeep,rows:[[.442,r],[.45,r+.008],[.442,r+.016]]})},
 cookiecap(h,o){around(9,(a,i)=>bead(pin(h,cut('cookiecap'),.44,a),deeper(o.color,.2),0,0,-.02,.035,.03,.02))},
 ushanka(h,o){for(const s of sides){tailored(h,'pouch',o.color,s*.86,.12,-.02,.2,.62,.62);tailored(h,'pouch',o.trim,s*.94,.1,-.02,.1,.52,.52)}panel(h,o.trim,[[.37,.9],[.38,1],[.6,1],[.68,.9],[.7,.8]],-.95,.95)},
 busby(h,o){const f=cut('busby');for(let j=0;j<6;j++)around(18,a=>shape(pin(h,f,.4+j*.12,a),leafBlade(),j%2?0x2b2a38:0x3b394a,0,-.1,0,.1,.24,.1).rotation.x=.25,j*.17);bill(h,0x2b2a38,.36,1.12,.1)},
 ayam(h,o){const f=cut('ayam');strip(h,f,o.trim,.425,.5,.02);around(16,a=>along(h,f,paler(o.color,.25),.012,[[.52,a],[.64,a],[.75,a]]));for(const s of sides)shape(h,leafBlade(),o.trim,s*.1,.5,-.84,.09,.8,.1).rotation.z=PI+s*.12},
 wizard(h,o){strip(h,cut('wizard'),o.trim,.4,.5,.02);motif(group(h,.42,1.12,-.03),'star',o.second,.07)},
 beret(h,o){cord(h,deeper(o.color,.15),.03,[[.1,.83,-.04],[.11,.9,-.04],[.15,.94,-.02]]);strip(h,cut('beret'),deeper(o.color,.18),.3,.35,.012)},
 puff(h,o){strip(h,cut('puff'),o.trim,.33,.41,.016)},
 night(h,o){sew(h,o.trim,{deep:hatDeep,rows:[[.25,.88],[.29,.94],[.38,.94],[.42,.87]]})},
 jelly(h,o){around(9,a=>along(h,cut('jelly'),paler(o.color,.4),.018,[[.4,a],[.66,a],[.88,a]]))},
 hood(h,o){sew(h,deeper(o.color,.12),{deep:hatDeep,rows:[[.22,.89],[.24,.94],[.31,.95],[.34,.91]]})},
 helmet(h,o){around(6,a=>along(h,cut('helmet'),deeper(o.color,.12),.013,[[.44,a],[.64,a],[.84,a]]));bead(h,o.trim,0,.88,-.04,.07,.05,.07)},
}
