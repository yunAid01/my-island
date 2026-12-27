import type {Breed} from './monster-species.ts'

// Hip height, poll above hip and ahead of hip, cranial scale, stance.
// Y up, +Z forward. Wing roots and limbs take their offsets from the ribcage.
type Frame=[height:number,neck:number,snout:number,scale:number,spread:number]
export const frames:Record<Breed,Frame>={
 burr:[.57,.26,.27,.87,.21],finch:[0,.18,.3,.75,0],spring:[.61,.44,.27,.87,.24],
 golem:[.58,.27,.21,.93,.27],bat:[0,.08,.244,.74,0],basalt:[.68,.19,.33,.97,.36],ember:[.66,.47,.53,.94,.28],
 ram:[.62,.33,.43,.78,.21],ray:[0,.01,.39,.73,0],ibex:[.695,.422,.51,.873,.23],storm:[.66,.62,.51,.79,.22],
 frost:[.665,.462,.46,.77,.16],owl:[0,.18,.26,.99,0],bison:[.646,.151,.555,1.03,.31],vixen:[.68,.36,.53,.84,.2],
 moss:[.52,.18,.22,.86,.22],wasp:[0,.02,.26,.65,0],grove:[.64,.35,.22,.95,.27],frog:[.42,.22,.33,1.12,.44],
 puffer:[.56,.02,.29,.85,.23],horse:[0,.39,.14,.65,0],reef:[.65,.05,.33,.94,.32],whale:[.46,.02,.5,1,.4],
 fennec:[.54,.26,.42,.78,.18],glass:[0,.035,.25,.55,0],dune:[.36,.02,.32,.71,.34],scarab:[.39,.08,.4,.83,.31],
 acorn:[.44,.04,.31,.77,.2],maple:[0,.19,.29,.73,0],briar:[.46,.025,.39,.88,.26],hazel:[.571,.407,.27,.936,.22],
 sentinel:[.63,.27,.13,.81,.18],moth:[0,.07,.24,.65,0],monolith:[.76,.33,.1,.87,.32],hare:[.594,.429,.26,.882,.26]
}
export const hoof=(b:Breed)=>b==='ram'||b==='ibex'||b==='frost'||b==='bison'
export const quadruped=(b:Breed)=>hoof(b)||b==='fennec'||b==='vixen'||b==='frog'||b==='briar'||b==='acorn'
export const plated=(b:Breed)=>b==='scarab'||b==='dune'
export const finned=(b:Breed)=>b==='puffer'||b==='reef'||b==='whale'
export const furred=(b:Breed)=>quadruped(b)||b==='hare'||b==='hazel'||b==='spring'
