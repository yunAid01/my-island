// What dresses the way to 언덕항구, in world metres. Everything stands inside
// the strip that has always been kept free along the approach and the lanes.
/** Low brick walls with flower boxes on top: from, to. Everything along the
 *  avenue stands in pairs, on both sides of the axis of the doors. */
export const harbourWalls=[[[-40.4,-102.35],[-37.6,-102.35]],[[-40.4,-97.65],[-37.6,-97.65]]]
/** Lanterns on brick plinths. */
export const harbourLamps=[[-37.2,-102.35],[-37.2,-97.65],[-28.8,-102.35],[-28.8,-97.65],[-28.1,-94],[-23.6,-85.4],[-26.2,-78.4]]
/** Round brick tubs with clipped trees. */
export const harbourTubs=[[-33,-102.5],[-33,-97.5]]
export const harbourDressBlocked=(x,z)=>x<-23&&x>-45&&z<-76&&z>-105&&(
 harbourWalls.some(([[a,b],[u]])=>x>a-.35&&x<u+.35&&Math.abs(z-b)<.5)||
 harbourLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.42)||harbourTubs.some(([a,b])=>Math.hypot(x-a,z-b)<.75))
