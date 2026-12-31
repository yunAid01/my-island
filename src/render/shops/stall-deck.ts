import {joiner,type Joiner} from '../parts/house-kit.ts'

// The white boards, sea-blue caps and brass of the front pier of 리스항구, for
// every stage that is built against its side.
export const pierLook={plank:0xfff7e8,grain:0xe6efeb,beam:0x89acb4,blue:0x3678b6,brass:0xf0c05a} as const
const {plank,grain,beam,blue,brass}=pierLook
type Stage={left:number,right:number,back:number,front:number}
/** A stage on four piles, its boards level with y 0. `pier` is the side that
 *  lies against the pier and needs no edge of its own. */
export function pierStage(k:Joiner,{left,right,back,front}:Stage,pier:-1|1,low=-3){
 const w=right-left,d=front-back,x=(left+right)/2,z=(back+front)/2,n=Math.round(d/.42),sea=pier<0?right:left
 for(let i=0;i<n;i++)k.box(i%3?plank:grain,x,-.06,back+(i+.5)*d/n,w,.12,d/n-.014)
 for(const s of [back+.3,front-.3])k.box(beam,x,-.27,s,w-.04,.3,.22)
 // Edge boards hide the plank ends, with the pier's own strake below them.
 for(const [s,e] of [[back,-1],[front,1]] as const){k.box(grain,x,-.12,s+e*.03,w,.27,.07);k.box(beam,x,-.2,s+e*.08,w,.06,.05)}
 k.box(grain,sea-pier*.03,-.12,z,.07,.27,d+.12);k.box(beam,sea-pier*.08,-.2,z,.05,.06,d+.12)
 // One blue and one brass line run round the boards, as they do on the pier.
 for(const [c,m,t] of [[blue,.3,.1],[brass,.43,.045]] as const){
  for(const s of [back+m,front-m])k.box(c,x,.004,s,w-2*m+t,.014,t,undefined,0)
  for(const s of [left+m,right-m])k.box(c,s,.005,z,t,.014,d-2*m,undefined,0)
 }
 for(const px of [left+.2,right-.2])for(const pz of [back+.2,front-.2]){
  k.box(beam,px,(low-.1)/2,pz,.27,-low-.1,.27)
  for(const y of [-.5,-1.05])k.box(blue,px,y,pz,.32,.06,.32)
 }
}
/** A capped post at a corner, like those along the pier. */
export function pierPost(k:Joiner,x:number,z:number,tall=.62){
 k.box(plank,x,tall/2,z,.25,tall,.25);k.box(brass,x,tall-.12,z,.28,.08,.28);k.box(blue,x,tall+.06,z,.35,.13,.35);k.ball(brass,x,tall+.2,z,.1,.13,.1)
}
// The floor under the counter on 꾸익섬. The travel islands lay theirs in
// `sea/dock`, in the timber of their own pier.
export function homeStallDeck(){
 const d=joiner(17),edge={left:-1.49,right:1.74,back:-1.74,front:1.74}
 pierStage(d,edge,-1)
 for(const z of [-1.56,1.56])pierPost(d,1.56,z)
 return d.bake('stall-deck')
}
