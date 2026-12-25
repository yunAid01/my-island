// Crop order is part of the save: add at the end.
import {treeHour} from '../orchard.ts'

export const crops=['당근','토마토','호박','벼'] as const
export const rice=3
export const produceName=(i:number)=>i===rice?'쌀':crops[i]!
export const prices={axe:60,can:40,build:{wood:9,miles:120},sale:[25,35,50,60]}
export const regrowth=treeHour
export const duration=[45000,75000,120000,150000]
