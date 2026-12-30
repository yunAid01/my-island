// The team's mark, traced from a picture of it in thousandths of its width, y up.
// A layer is a colour and its shapes; a shape is an outline, then any holes, each
// a flat list of x, y. (Eight more teams are in the history of this file, c88dfa2d.)
type Mark=readonly (readonly [color:number,shapes:readonly (readonly (readonly number[])[])[]])[]
export const teamMarks:Readonly<Record<'HLE',Mark>>={
 HLE:[
  [0xf37321,[[[-94,183,-52,172,-38,160,86,114,190,46,287,-34,403,-163,415,-166,454,-153,498,-121,500,-108,392,-12,316,41,225,95,142,135,34,169,-39,179,-57,187]]]],
  [0xcfd2d8,[[[117,-43,61,-20,-34,4,-156,9,-211,2,-287,-19,-366,-57,-460,-135,-494,-172,-500,-187,-432,-138,-369,-103,-278,-75,-223,-69,-149,-74,-47,-103,50,-149]],
   [[-439,116,-437,107,-349,17,-287,45,-230,58,-172,65,-86,63,1,45,80,17,151,-19,215,-62,150,-3,59,59,4,90,-88,120,-168,136,-265,141,-358,135]]]]
 ]
}
