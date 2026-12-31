import {smooth} from '../smooth.ts'
import {wildShore,type Spot} from '../homestead/wild-shore.ts'

// The sports ground: a level headland east of the hill, won from the sea like
// the hill's own north, with the three courts on it. World metres. It joins the
// lawn between the park's road and the way to the lighthouse, which keeps the
// edge further north to itself.
const corners:readonly Spot[]=[[50,-146],[62,-149.5],[70,-145],[79,-139],[90,-137],[103,-136],[116,-132.5],[130,-136],[142,-133],[148,-121],[160,-116],[161,-104],[149,-98],[146,-89],[132,-85],[120,-81.5],[106,-83],[90,-81],[76,-85],[64,-86],[50,-92]]
const shore=wildShore(corners,117,.6)
export const headlandLine=shore.line
const box={left:46,right:182,back:-162,front:-60} as const
/** Metres outside the lawn, negative on it; far away just a large number. */
export const headlandOutside=(x:number,z:number)=>x<box.left||x>box.right||z<box.back||z>box.front?99:-shore.gap(x,z)
/** One edge for the hill and the headland, rounded where they meet. */
export function joined(hill:number,x:number,z:number){
 const land=headlandOutside(x,z),k=9,h=Math.max(0,k-Math.abs(hill-land))
 return Math.min(hill,land)-h*h/(4*k)
}
export const headlandEast=box.right
/** The strip of sand round its foot, open to everybody who walks round. */
export const headlandBeach=(x:number,z:number,outside:(x:number,z:number)=>number)=>x>58&&x<box.right&&z>-152&&z<-66&&outside(x,z)<13.5

/** Sand washed up between its foot and the island's north beach: one strand
 *  in the west that opens to a bay in the east. */
export const headlandStrand=(x:number,z:number)=>x<56||x>124||z<-90||z>-58?0:smooth(1.5,.55,Math.hypot((x-84)/25,(z+73)/10.5))
