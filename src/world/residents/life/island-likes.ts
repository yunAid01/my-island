import type {Region} from '../../terrain.ts'
export type Pastime='fish'|'nap'|'read'|'dance'|'drill'|'pick'|'swing'|'look'|'gaze'|'sit'|'stretch'
// Favourite things, most loved first, in the order of the island's roster.
export const likes:Record<Exclude<Region,'home'>,readonly (readonly Pastime[])[]>={
 lava:[['drill','look','stretch'],['drill','sit','look'],['dance','look','swing'],['sit','nap','look']],
 sky:[['pick','look','stretch'],['sit','look','nap'],['dance','look','pick'],['look','gaze','stretch']],
 ice:[['look','stretch','sit'],['fish','dance','fish'],['drill','look','sit'],['sit','read','nap']],
 amazon:[['swing','look','swing'],['pick','sit','pick'],['drill','dance','stretch'],['look','stretch','gaze']],
 deep:[['fish','look','stretch'],['dance','pick','look'],['sit','gaze','look'],['pick','nap','dance']],
 desert:[['nap','sit','look'],['pick','dance','look'],['look','dance','gaze'],['read','sit','read']],
 moon:[['gaze','pick','look'],['sit','gaze','nap'],['nap','nap','stretch'],['look','gaze','drill']],
 squirrel:[['pick','look','dance'],['pick','look','pick'],['look','dance','sit'],['sit','read','nap']]
}
export const outdoorsAtNight:Partial<Record<Pastime,Pastime>>={drill:'stretch',dance:'gaze',pick:'gaze',look:'gaze',read:'sit'}
export const pairings=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]] as const
export function mix(n:number){
 n=Math.imul(n^(n>>>15),0x2c1b3c6d);n=Math.imul(n^(n>>>12),0x297a2d39)
 return (n^(n>>>15))>>>0
}
