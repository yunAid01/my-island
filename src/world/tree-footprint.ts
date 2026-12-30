// The measured horizontal trunk/root mesh radius below .75 model metres, not
// the canopy bounding sphere. Keep the walker's body clearance consistent.
export const walkerClearance=.34
const trunk={pine:.91,birch:.48,maple:.91,willow:.91,palm:.68} as const
export type TrunkKind=keyof typeof trunk
export const treeRadius=(kind:TrunkKind,width:number)=>trunk[kind]*width+walkerClearance
// A stump retains a visible solid cut face, while low flared roots can be
// stepped past. Matches the .61 m core in settlement-view's timber(true).
export const stumpRadius=.61+walkerClearance
export const grovePlanting=['pine','birch','maple','pine','birch','maple','birch','willow','willow','willow','maple','pine'] as const satisfies readonly TrunkKind[]
export const groveScale=(x:number,z:number)=>.91+.065*Math.sin(x+z*2.4)
export const woodlandHeightScale=(kind:TrunkKind)=>({pine:.86,birch:.91,maple:1,willow:.94,palm:1}[kind])
