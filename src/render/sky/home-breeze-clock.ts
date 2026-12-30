// The real in-game home breeze travels in this direction. Reuse the exact
// scenery clock so cloth, foliage and nearby grass respond together.
export const homeBreezeClock={value:0}
export const homeBreezeFlow={x:.81,z:.39} as const
const norm=Math.hypot(homeBreezeFlow.x,homeBreezeFlow.z)
export const homeBreezeDirection={x:homeBreezeFlow.x/norm,z:homeBreezeFlow.z/norm}
