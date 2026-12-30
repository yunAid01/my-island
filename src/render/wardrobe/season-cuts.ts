import * as T from 'three'
import {cutting,type SeasonOutfit} from '../../world/wardrobe/season-clothes.ts'
import {group} from '../pets/toys.ts'
import {tailored} from './tailoring.ts'
import {bead,deeper,motif,paler,thread} from './season-motifs.ts'
import {sin,cos,sew,around} from './season-profile.ts'
import {bases,cut,hatWork} from './season-hat-base.ts'
import {hatStitch} from './season-hat-stitch.ts'
import {bodies,cloth,bodyWork} from './season-body-base.ts'
import {coatStitch} from './season-body-stitch.ts'
const hatOps=Object.keys(hatStitch),coatOps=Object.keys(coatStitch)
export const kit={hats:Object.keys(bases),bodies:Object.keys(bodies),hatOps,coatOps}

export function seasonHat(p:T.Group,o:SeasonOutfit){
 const [base,...rest]=cutting(o).hat,f=cut(base!.op)
 sew(p,base!.op==='busby'?0x33313f:base!.op==='straw'?0xe9c67c:o.color,f)
 hatWork[base!.op]?.(p,o)
 for(const s of rest)hatStitch[s.op]!(p,f,s,o)
}
export function seasonCoat(p:T.Group,o:SeasonOutfit){
 const [base,...rest]=cutting(o).coat,f=cloth(base!.op)
 sew(p,o.color,f,base!.op==='gown'||base!.op==='hanbok'?9:6)
 bodyWork[base!.op]!(p,f,o)
 for(const s of rest)coatStitch[s.op]!(p,f,s,o)
}
const trousers:Record<string,'c'|'t'|'d'>={tail:'c',suit:'c',overall:'c',wetsuit:'c',puffer:'c',jacket:'d',varsity:'d',vest:'d',hoodie:'d',tee:'d',knit:'d',cardigan:'d'}
export function seasonBoot(p:T.Group,o:SeasonOutfit){
 const {color,trim,accent,season,grade}=o,sole=deeper(color,.35)
 tailored(p,'brim',color,0,.187,.011,.317,.108,.346)
 tailored(p,'brim',trim,0,.223,.016,.322,.043,.351)
 tailored(p,'brim',sole,0,.045,.053,.329,.035,.457)
 const leg=trousers[o.coat.split(' ')[0]!]
 if(leg)sew(p,leg==='c'?deeper(color,.1):deeper(trim,.42),{deep:1,rows:[[.2,.15],[.22,.168],[.34,.172],[.42,.15]]})
 if(season===3)around(9,(a,i)=>bead(p,i%2?trim:paler(trim,.4),.14*sin(a),.225,.15*cos(a)+.012,.046))
 else if(season===0)motif(group(p,0,.17,.2),'flower',accent,.055)
 else if(season===1)motif(group(p,0,.17,.2),'shell',accent,.05)
 else motif(group(p,0,.17,.2),'maple',accent,.055)
 if(grade>2)around(10,a=>bead(p,thread.gold,.165*sin(a),.19,.18*cos(a)+.012,.014))
}
