import {smooth} from '../smooth.ts'

// A lay-by at the far end of a home bridge: the deck widens on the side a bus
// leaves from, so a waiting minibus never narrows the way for walkers or cars.
// `s` counts metres from the main island, `side` -1 is left of that way. At the
// other end the bus stands on land, beside the railway station.
export const standAt=12,bayOut=2.9
const wide=(s:number)=>smooth(standAt-5.2,standAt-3.7,s)*(1-smooth(standAt+5,standAt+8.8,s))
/** Extra deck beyond the usual edge. */
export const bayWidth=(length:number,s:number,side:number)=>side<0?bayOut*wide(length-s):0
