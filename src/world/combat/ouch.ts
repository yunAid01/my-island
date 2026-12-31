import type {Style} from '../monsters/roster.ts'
/** What a blow does to the one who takes it: staggering back, stumbling forward, spun about,
 *  thrown onto their seat, stamped flat, or splashed and shaking it off. */
export const ouches=['stagger','stumble','spin','launch','squash','splat'] as const
export type Ouch=typeof ouches[number]
/** `long` is how long it shows, `hold` how long the legs do not obey, `push` the speed it sends one off with. */
export const ouchRules:Record<Ouch,{long:number,hold:number,push:number}>={
 stagger:{long:.62,hold:.16,push:2.3},stumble:{long:.72,hold:.2,push:2.8},spin:{long:.78,hold:.26,push:2.2},
 launch:{long:1.25,hold:.72,push:5.2},squash:{long:.95,hold:.42,push:.7},splat:{long:1.05,hold:.14,push:1.1}
}
/** `ahead` is 1 when it came from straight in front and -1 from behind; `strong` for bosses. */
export function ouchOf(style:Style,ahead:number,strong=false):Ouch{
 if(style==='slam')return 'squash'
 if(style==='spit')return 'splat'
 if(style==='charge'||strong)return 'launch'
 return ahead>.55?'stagger':ahead<-.55?'stumble':'spin'
}
