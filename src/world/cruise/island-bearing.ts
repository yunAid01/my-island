/** The middle of 꾸익섬, which every passenger looks at. */
export const heart={x:0,z:-8} as const
/** Which way the island lies from a place on the sea. */
export const bearing=(x:number,z:number)=>Math.atan2(heart.x-x,heart.z-z)
