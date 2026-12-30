import {hatDeep} from './season-hat-base.ts'
import * as T from 'three'
import {type SeasonOutfit,type Stitch} from '../../world/wardrobe/season-clothes.ts'
import {group,shape} from '../pets/toys.ts'
import {bead,cord,deeper,leafBlade,mix,motif,paler,petal,stamp,thread} from './season-motifs.ts'
import {sin,cos,PI,max,min,sign,tau,sides,sew,measure,pin,hang,around,strip,along,bow,scatter} from './season-profile.ts'
import type {Ring,Profile} from './season-profile.ts'
export type Work=(p:T.Group,f:Profile,s:Stitch,o:SeasonOutfit)=>void
export const ears=(p:T.Group,c:number,inner:number,x:number,y:number,w:number,h:number,tilt:number,sharp=false)=>{for(const s of sides){
 const g=group(p,s*x,y,.02);g.rotation.z=-s*tilt
 shape(g,sharp?leafBlade():petal(),c,0,sharp?-.08:-.02,0,w,h,.3*w+.05);shape(g,sharp?leafBlade():petal(),inner,0,.01,.06,w*.6,h*.74,.2*w+.05)
}}
export const hatStitch:Record<string,Work>={
 band:(p,f,s)=>{const y=max(.4,f.rows[0]![0]+.1);strip(p,f,s.thread,y,y+.1,.02)},
 sprout:(p,_,s)=>{cord(p,s.thread,.035,[[0,.84,-.04],[.02,.96,-.04],[0,1.04,-.02]]);for(const e of sides)shape(p,petal(),e>0?s.thread:paler(s.thread,.25),0,1.02,-.03,.1,.26,.08).rotation.z=-e*1.08},
 pom:(p,f,s)=>{const top=f.rows.at(-1)!,x=top[2]??0;for(let i=0;i<16;i++){const a=i*2.4,y=1-(i+.5)/8;bead(p,i%3?s.thread:paler(s.thread,.4),x+.1*sin(a)*Math.sqrt(1-y*y),min(1.08,top[0]+.07)+.1*y,-.04+.1*cos(a)*Math.sqrt(1-y*y),.062)}},
 ring:(p,f,s)=>{const wide=f.rows.at(-1)![1]>0||f.rows.length<6,y=wide?(f.rows[0]![0]+f.rows.at(-1)![0])/2+.02:.5,big=s.motif==='rose'||s.motif==='flower'||s.motif==='maple'||s.motif==='ginkgo'||s.motif==='feather';around(big?11:13,(a,i)=>{motif(pin(p,f,y,a,.03),s.motif!,i%3===1?paler(s.thread,.22):s.thread,s.motif==='dot'?.06:big?.125:.09)})},
 front:(p,f,s)=>{motif(pin(p,f,.52,0,.045),s.motif!,s.thread,s.motif==='gem'?.13:.17)},
 side:(p,f,s,o)=>{const g=pin(p,f,.54,.72,.05);if(s.motif==='feather'){g.rotation.z=-.5;motif(group(g,.04,.24,0),'feather',s.thread,.24)}else{motif(g,s.motif!,s.thread,.23);if(['flower','rose','peony','sunflower','lotus','mum'].includes(s.motif!))for(const e of sides)shape(g,leafBlade(),thread.leaf,0,-.04,-.03,.09,.32,.06).rotation.z=-e*1.9-.2;if(s.motif==='rose'||s.motif==='mum'||s.motif==='peony')motif(pin(p,f,.44,1.08,.04),s.motif!,mix(s.thread,o.trim,.4),.13)}},
 top:(p,f,s)=>{const g=group(p,0,f.rows.at(-1)![0],-.04);g.scale.setScalar(.85);motif(group(g,0,.12,0),s.motif!,s.thread,.18)},
 feelers:(p,_,s)=>{for(const e of sides){cord(p,s.thread,.026,[[e*.2,.72,.2],[e*.27,.94,.24],[e*.42,1.08,.26]]);bead(p,s.thread,e*.43,1.1,.26,.07)}},
 all:(p,f,s)=>scatter(p,f,s.motif!,s.thread,.4,.84,.075,7,2),
 bunny:(p,_,s,o)=>ears(p,o.color,s.thread,.34,.68,.15,.52,.2),
 bear:(p,_,s,o)=>ears(p,o.color,s.thread,.56,.62,.2,.36,.6),
 fox:(p,_,s,o)=>{ears(p,o.color,s.thread,.5,.62,.25,.52,.38,true);for(const e of sides)shape(p,leafBlade(),o.accent,e*.62,.98,.03,.08,.17,.07).rotation.z=-e*.38},
 veil:(p,_,s)=>{around(30,a=>cord(p,s.thread,.008,[[.98*sin(a),.3,.98*hatDeep*cos(a)-.04],[1.0*sin(a),.08,1.0*hatDeep*cos(a)-.04],[.9*sin(a),-.12,.9*hatDeep*cos(a)-.04]],3));for(const [y,r] of [[-.12,.9],[-.02,.955],[.08,1],[.19,.99]] as const)cord(p,s.thread,.008,Array.from({length:25},(_,i)=>[r*sin(i*tau/24),y,r*hatDeep*cos(i*tau/24)-.04] as [number,number,number]),3)},
 tails:(p,f,s)=>{const g=pin(p,f,.42,PI);bow(g,s.thread,.2);for(const e of sides)shape(g,leafBlade(),s.thread,e*.05,0,.03,.08,.56,.07).rotation.z=PI+e*.28},
 beak:(p,f,s)=>{const g=pin(p,f,.36,0,.02);shape(g,leafBlade(),s.thread,0,0,-.04,.2,.27,.4).rotation.x=PI/2-.1},
 eyes:(p,f,s)=>{for(const e of sides){const g=pin(p,f,.52,e*.38,0);bead(g,s.thread,0,0,0,.12,.14,.05);bead(g,thread.ink,-e*.02,0,.04,.06,.075,.03)}},
 crestfeather:(p,f,s)=>{for(let i=-1;i<=1;i++){const g=pin(p,f,.62,i*.22,.02);g.rotation.z=-i*.4;const m=motif(group(g,0,.2,0),'feather',i?paler(s.thread,.2):s.thread,.17);m.position.z=.02;bead(m,thread.gold,0,.66,.2,.16,.2,.08)}motif(pin(p,f,.52,0,.06),'gem',s.thread,.1)},
 ruffle:(p,_,s)=>{sew(p,paler(s.thread,.3),{deep:hatDeep,rows:[[.12,.94,0,.035],[.16,.985,0,.035],[.26,.92]]},14)},
 lace:(p,f,s)=>{const y=f.rows[0]![0]+.015;around(26,a=>{const g=pin(p,f,y,a,.01);bead(g,s.thread,0,-.02,0,.075,.06,.025)});strip(p,f,s.thread,.42,.47,.02)},
 tassels:(p,f,s)=>{for(const e of sides){const y=f.rows[0]![0],g=group(p,min(.98,measure(f,y).r+.03)*sin(e*1.25),y,.26);bead(g,thread.gold,0,0,0,.04);cord(g,s.thread,.013,[[0,0,0],[0,-.16,.01],[0,-.3,0]]);bead(g,thread.gold,0,-.3,0,.032,.026,.032);for(let i=0;i<5;i++)shape(g,leafBlade(),i%2?deeper(s.thread,.12):s.thread,.012*(i-2),-.51,.012*(i%2),.018,.22,.14)}},
 pearls:(p,f,s)=>{const y=(f.rows[0]![0]+f.rows[min(3,f.rows.length-1)]![0])/2;around(28,(a,i)=>bead(pin(p,f,y-.02*sin(i*PI/2),a,.018),i%4?paler(s.thread,.4):s.thread,0,0,0,i%4?.025:.04))},
 beads:(p,_,s)=>{for(let i=0;i<=16;i++){const a=(i/16-.5)*2.5;bead(p,i%4?s.thread:thread.gold,.96*sin(a),.28-.62*cos(a*.72),.8*cos(a)*hatDeep-.02,i%4?.03:.045)}},
 antler:(p,f,s)=>{const y=min(.6,f.rows.at(-1)![0]);for(const e of sides){cord(p,s.thread,.05,[[e*.42,y-.04,.02],[e*.6,y+.22,.03],[e*.58,1.13,.05]],6);cord(p,s.thread,.038,[[e*.59,y+.2,.03],[e*.8,y+.27,.04],[e*.86,y+.42,.04]],6);cord(p,s.thread,.034,[[e*.62,y+.32,.03],[e*.46,y+.4,.06],[e*.42,y+.5,.06]],6)}},
 points:(p,f,s)=>{const y=f.rows.at(-1)![0]-.02;around(9,(a,i)=>{const g=pin(p,f,y,a,0);stamp(g,'triangle',s.thread,0,.1,-.02,.1,i%3?.13:.19,.12);bead(g,i%3?paler(s.thread,.6):thread.red,0,i%3?.24:.31,0,.034)})},
 gems:(p,f,s)=>{const last=f.rows.at(-1)!,y=last[1]>0?(f.rows[0]![0]+last[0])/2:.46;around(8,(a,i)=>motif(pin(p,f,y,a,.03),'gem',i%2?s.thread:mix(s.thread,0xffffff,.35),i%2?.05:.065))},
 fan:(p,_,s)=>{const g=group(p,-.5,.86,-.12);g.rotation.z=.5;for(let i=0;i<9;i++){const b=group(g);b.rotation.z=(i-4)*.2;stamp(b,'square',i%2?s.thread:paler(s.thread,.5),0,.15,i*.003,.036,.22,.08);bead(b,thread.gold,0,.3,.01,.02)}bead(g,thread.gold,0,0,.03,.04)},
 goggles:(p,f,s)=>{strip(p,f,thread.ink,.42,.48,.02);for(const e of sides){const g=pin(p,f,.46,e*.3,.03);shape(g,new T.TorusGeometry(.16,.04,8,18),thread.ink,0,0,.02);bead(g,s.thread,0,0,0,.15,.15,.06);bead(g,paler(s.thread,.7),-.05,.05,.055,.035,.05,.012)}},
 snorkel:(p,_,s)=>{cord(p,s.thread,.05,[[.72,.02,.5],[.93,.12,.3],[.96,.5,.12],[.94,1.0,.08]],7);bead(p,thread.white,.94,1.06,.08,.065,.09,.065)},
 drip:(p,f,s)=>{around(13,(a,i)=>shape(hang(p,f,.64,i%2?.42:.52,a,.0),petal(),s.thread,0,-.06,0,.2,i%2?.3:.2,.1));sew(p,s.thread,{deep:f.deep,rows:(f.fine??f.rows).filter(([y])=>y>.6).map(([y,r])=>[y+.012,r+.018] as Ring)});for(let i=0;i<14;i++)bead(pin(p,f,.7+(i%3)*.07,i*2.4,.03),[thread.gold,thread.white,thread.red][i%3]!,0,0,0,.03,.015,.015)},
 stick:(p,_,s)=>{const w=group(p,.36,.98,.04);w.rotation.z=-.5;shape(w,new T.CylinderGeometry(.055,.055,.34,8),s.thread,0,.06,0);bead(p,thread.red,-.06,1.06,-.02,.1);cord(p,thread.leaf,.014,[[-.06,1.12,-.02],[-.02,1.17,0],[.05,1.19,.02]])},
 leaftop:(p,_,s)=>{for(const [n,h,l] of [[7,.36,.9],[5,.38,.45]] as const)around(n,a=>{const g=group(p,0,.82,-.04);g.rotation.order='YXZ';g.rotation.set(l,a,0);shape(g,leafBlade(),l>.6?s.thread:paler(s.thread,.2),0,0,0,.09,h,.06)},l)},
 dotsface:(p,f,s)=>{for(let j=0;j<3;j++)around(16-j*5,a=>bead(pin(p,f,.54+j*.1,a),j%2?s.thread:deeper(s.thread,.2),0,0,-.01,.06),j*.2)},
 coral:(p,f,s)=>{for(let i=-2;i<=2;i++){const a=i*.42,g=pin(p,f,.46,a,0);g.rotation.x=0;const h=.46-Math.abs(i)*.08;cord(g,s.thread,.034,[[0,0,0],[.03,h*.5,0],[0,h,0]]);cord(g,s.thread,.026,[[.02,h*.4,0],[.11,h*.62,.01],[.13,h*.86,0]]);cord(g,s.thread,.024,[[.02,h*.55,0],[-.08,h*.74,.01],[-.1,h*.95,0]])}},
 tentacles:(p,f,s)=>{around(13,(a,i)=>{const r=.99+.03*(i%2);if(cos(a)>.45)return;cord(p,i%2?s.thread:paler(s.thread,.35),.028,[[r*sin(a),.3,r*f.deep*cos(a)-.04],[1.02*r*sin(a+.08),.06,1.0*r*f.deep*cos(a+.08)-.04],[.95*r*sin(a-.05),-.2,.95*r*f.deep*cos(a-.05)-.04]])})},
 flames:(p,f,s)=>{for(let i=-4;i<=4;i++){const g=pin(p,f,.5,i*.3,0);g.rotation.x=0;const h=.62-Math.abs(i)*.08;for(const [c,k,w] of [[mix(s.thread,0xd9341c,.6),1,.13],[s.thread,.66,.075],[paler(s.thread,.6),.36,.04]] as const)shape(g,leafBlade(),c,0,-.05,.05*(1-k),w,h*k,.12).rotation.z=.12*sign(i)}},
 stem:(p,f,s)=>{cord(p,s.thread,.05,[[0,.9,-.04],[0,1.02,-.04],[.08,1.09,-.02]])},
 calyx:(p,_,s)=>{around(6,a=>{const g=group(p,0,.9,-.04);g.rotation.order='YXZ';g.rotation.set(1.85,a,0);shape(g,leafBlade(),s.thread,0,0,0,.13,.36,.08)});cord(p,thread.bark,.045,[[0,.88,-.04],[0,.98,-.04],[.05,1.04,-.02]])},
 stalks:(p,f,s)=>{for(let i=-2;i<=2;i++){const g=pin(p,f,.46,1+i*.13,.03);g.rotation.z=i*.18;cord(g,s.thread,.014,[[0,-.1,0],[0,.16,.02],[.02,.34,0]]);for(let j=0;j<5;j++)bead(g,j%2?s.thread:paler(s.thread,.3),(j%2?1:-1)*.026,.2+j*.045,.02,.026,.04,.026)}},
 spikes:(p,f,s)=>{for(let j=0;j<4;j++)around(13-j*2,a=>{if(cos(a)>.72&&j<1)return;const g=pin(p,f,.36+j*.15,a,-.02);shape(g,new T.ConeGeometry(.055,.2,5),j%2?s.thread:paler(s.thread,.18),0,.03,.07).rotation.x=PI/2-.35},j*.25)},
 ribs:(p,f,s)=>around(20,a=>along(p,f,s.thread,.012,[[.4,a],[.6,a],[.8,a]],.003)),
 spots:(p,f,s)=>{for(const [n,y,r] of [[8,.42,.15],[6,.6,.13],[3,.8,.1]] as const)around(n,(a,i)=>bead(pin(p,f,y+(i%2)*.04,a,0),s.thread,0,0,0,r*(i%2?.75:1),r*(i%2?.7:.9),.03),y*3)},
 patch:(p,f,s)=>{const g=pin(p,f,.66,-.5,.01);g.rotation.z=.3;stamp(g,'square',s.thread,0,0,0,.14,.17,.1);for(let i=-1;i<=1;i++)for(const e of sides)bead(g,thread.cream,e*.12,i*.06,.035,.035,.01,.01)},
 owl:(p,f,s)=>{motif(pin(p,f,.5,0,.05),'owl',s.thread,.2)},
 coins:(p,f,s)=>around(17,a=>{const g=pin(p,f,.33,a,.03);bead(g,s.thread,0,-.05,0,.045,.045,.014);bead(g,paler(s.thread,.5),0,-.05,.012,.02,.02,.008)}),
 mask:(p,f,s)=>{const g=group(p,0,.36,.88);for(const e of sides){const w=group(g,e*.17,0,0);w.rotation.y=e*.34;shape(w,petal(),s.thread,-e*.17,0,0,.13,.42,.12).rotation.z=-e*1.42;bead(w,thread.ink,e*.02,.0,.055,.075,.045,.02);motif(group(w,e*.2,.1,.04),'spark',paler(s.thread,.6),.05)}},
 lights:(p,f,s)=>{const y=f.rows[0]![0]+.13;along(p,f,thread.leaf,.012,Array.from({length:25},(_,i)=>[y+.03*sin(i*PI/2),i*tau/24] as [number,number]),.02);around(12,(a,i)=>bead(pin(p,f,y-.03,a+.13,.035),[s.thread,0xffd45e,0xff8fa3,0x9ff0cf][i%4]!,0,0,0,.034,.048,.034))},
 dimples:(p,f,s)=>{for(let j=0;j<3;j++)around(15-j*3,a=>bead(pin(p,f,.56+j*.1,a,-.004),s.thread,0,0,0,.018,.018,.008),j*.3)},
 carrot:(p,f,s)=>{const g=pin(p,f,.58,.0,.03);shape(g,leafBlade(),s.thread,0,-.02,0,.09,.3,.3).rotation.z=-1.4;for(let i=0;i<3;i++)shape(g,leafBlade(),thread.leaf,-.02,0,0,.04,.18,.06).rotation.z=1.3+i*.35;for(const e of [0,1,2])bead(pin(p,f,.44,(e-1)*.3,.03),thread.red,0,0,0,.05)},
 muffs:(p,f,s)=>{for(const e of sides){const g=group(p,e*.9,.12,-.02);for(let i=0;i<14;i++){const a=i*2.4,k=.17*Math.sqrt((i+.5)/14);bead(g,i%3?s.thread:paler(s.thread,.4),e*(.05-k*.18),k*cos(a),k*sin(a),.085)}cord(p,s.thread,.035,[[e*.9,.2,-.02],[e*.87,.42,-.03],[e*.7,.62,-.04],[e*.36,.8,-.05],[0,.86,-.05]])}},
 icing:(p,f,s)=>{along(p,f,s.thread,.026,Array.from({length:49},(_,i)=>[.55+.05*sin(i*PI/2),i*tau/48] as [number,number]));around(8,(a,i)=>bead(pin(p,f,.7,a,.01),[thread.red,thread.leaf,thread.gold][i%3]!,0,0,0,.05,.05,.03))},
 spiral:(p,f,s)=>{for(const e of [0,1,2])along(p,f,s.thread,.045,Array.from({length:18},(_,i)=>[.4+i*.035,e*tau/3+i*.3] as [number,number]),-.01)},
 fleece:(p,f,s)=>{for(let j=0;j<2;j++)around(20,(a,i)=>bead(pin(p,f,.36+j*.1,a),i%3?s.thread:paler(s.thread,.4),0,0,0,.082,.075,.055),j*.16)},
 fur:(p,f,s)=>{const y=f.rows[0]![0]+.05;around(24,(a,i)=>bead(pin(p,f,y+(i%2)*.03,a),i%3?s.thread:paler(s.thread,.5),0,0,0,.095,.085,.07))},
 plume:(p,f,s)=>{for(let i=0;i<7;i++)shape(p,leafBlade(),i%2?s.thread:paler(s.thread,.3),.02*(i-3),.72+i*.02,.88-.02*i,.09,.36,.1).rotation.z=(i-3)*.13;bead(p,thread.gold,0,.72,.9,.07)},
 braid:(p,f,s)=>{for(const e of sides)along(p,f,s.thread,.024,[[.98,e*.2],[.82,e*.42],[.7,e*.9],[.72,e*1.6]],.05);along(p,f,s.thread,.03,Array.from({length:25},(_,i)=>[.42,i*tau/24] as [number,number]),.05)},
 icicles:(p,f,s)=>{const last=f.rows.at(-1)!,y=last[1]>0?last[0]:f.rows[0]![0]+.2;for(let i=-5;i<=5;i++){const g=pin(p,f,y,i*.27,0);g.rotation.x=-.12;stamp(g,'diamond',i%2?s.thread:mix(s.thread,0x8fc9f2,.45),0,.1,0,.055,i%2?.2:.34-.02*i*i,.14)}},
 bells:(p,f,s)=>around(9,a=>{const g=pin(p,f,.45,a,.05);bead(g,s.thread,0,0,0,.06);bead(g,thread.ink,0,-.03,.045,.018,.03,.012)}),
 rednose:(p,f,s)=>{const g=pin(p,f,.56,0,.1);bead(g,s.thread,0,0,.05,.11);bead(g,thread.white,-.04,.04,.14,.028)},
 halo:(p,_,s)=>{for(const [r,k] of [[.62,0],[.55,.4]] as const)shape(p,new T.TorusGeometry(r,.026,6,40),paler(s.thread,k),0,1.06,-.12).rotation.x=PI/2-.24;around(8,a=>motif(group(p,.62*sin(a),1.08+.14*cos(a),.58*cos(a)-.12),'spark',s.thread,.06))},
 swan:(p,_,s)=>{cord(p,s.thread,.06,[[0,.5,.8],[.02,.72,.92],[.0,.93,.86],[.0,1.05,.92],[0,1.02,1.02]],7);bead(p,s.thread,0,1.03,.98,.085,.08,.11);shape(p,leafBlade(),0xf2932f,0,1.02,1.05,.04,.13,.06).rotation.x=PI/2+.3;for(const e of sides){bead(p,thread.ink,e*.06,1.05,1.03,.016);for(let i=0;i<4;i++)shape(p,petal(),i%2?s.thread:deeper(s.thread,.06),e*.12,.5,.76-.05*i,.12,.44-.06*i,.12).rotation.z=-e*(.5+i*.24)}},
 horns:(p,f,s)=>{for(const e of sides){cord(p,s.thread,.07,[[e*.4,.44,.14],[e*.52,.78,.02],[e*.46,1.0,-.18],[e*.56,1.14,-.34]],7);for(let i=0;i<4;i++)bead(p,paler(s.thread,.4),e*(.45+.02*i),.58+i*.1,.1-i*.06,.078,.018,.078)}},
 pumpkin:(p,f,s)=>{const g=pin(p,f,.62,0,.02);for(let i=0;i<7;i++){const a=(i-3)*.42;bead(g,i%2?s.thread:deeper(s.thread,.1),.15*sin(a),.12,.1*cos(a),.075,.15,.1)}cord(g,thread.leaf,.032,[[0,.25,.03],[.01,.33,.03],[.06,.38,.04]])},
}

