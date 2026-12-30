

// 미래도시 streets at real scale, laid out the way Korean roads are:
// double yellow centre lines, white edge lines and stop lines, zebra
// crossings striped along the traffic, turn arrows, granite kerbs with a
// concrete gutter, storm drains and manholes; raised block sidewalks with
// yellow tactile strips at the crossings; horizontal signal heads on mast
// arms over the lanes, pedestrian signals at every signalled crossing,
// blue guide signs, road name plates and 8 m LED streetlights.
// The signal lenses and every sign face are one draw call each.
export const {PI,sin,cos,floor}=Math
export const asphalt=0x515b66,white=0xf1efe8,yellow=0xf0c03a,kerb=0xc9c5bc,gutter=0x979ba0,pole=0x6b7580
export const reach=95,lineY=.053
export type Gap=readonly [number,number]
export function cut(a:number,b:number,gaps:readonly Gap[]){
 let parts:[number,number][]=[[a,b]]
 for(const [g0,g1] of gaps)parts=parts.flatMap(([p,q]):[number,number][]=>q<=g0||p>=g1?[[p,q]]:[...(p<g0?[[p,g0] as [number,number]]:[]),...(q>g1?[[g1,q] as [number,number]]:[])])
 return parts.filter(([p,q])=>q-p>.05)
}
