import {smooth} from '../smooth.ts'

// Going into 언덕항구, in seconds after one asks to: a moment to line up, the
// doors swing open, one walks in, and the picture is covered near the end.
export const entry={wait:.3,opened:.85,cover:1.4,end:1.72} as const
/** How far the doors are open. */
export const doorAt=(age:number)=>smooth(entry.wait*.5,entry.opened,age)
/** How far one has walked from the bricks outside into the porch. */
export const strideAt=(age:number)=>smooth(entry.wait+.15,entry.end,age)
