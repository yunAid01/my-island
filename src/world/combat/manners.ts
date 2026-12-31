import type {Style} from '../monsters/roster.ts'
/** One way to attack, in seconds and metres. It sees somebody within `notice`, takes `wait` before it starts, draws up
 *  for `tell` while the mark follows for `lock`, comes down `bite` after that and then catches its breath for `rest`. */
export type Manner={notice:number,wait:number,tell:number,lock:number,pounce:number,bite:number,rest:number,back:number,wide:number,leap:number}
export const temperRules:Manner={notice:4.6,wait:.95,tell:.88,lock:.5,pounce:.3,bite:.21,rest:1.35,back:.55,wide:1.05,leap:4.4}
export const manners:Record<Style,Manner>={
 pounce:temperRules,
 twice:{...temperRules,tell:.85,pounce:.28,rest:1.5},
 charge:{notice:7,wait:1.05,tell:.95,lock:.55,pounce:.52,bite:.5,rest:1.9,back:1.3,wide:.8,leap:8},
 slam:{notice:2.9,wait:.9,tell:1,lock:0,pounce:.24,bite:.15,rest:1.5,back:.4,wide:2.7,leap:0},
 spit:{notice:7.6,wait:1.15,tell:.78,lock:.46,pounce:.66,bite:.62,rest:1.35,back:.3,wide:1.1,leap:0}
}
/** The second leap of the pair, straight from where the first one came down. */
export const onceMore:Manner={...temperRules,tell:.48,lock:.22,pounce:.26,bite:.18,rest:1.6}
/** How many may be at one hunter at the same time, and how long after the first the second may start. */
export const together=2,apart=.7
