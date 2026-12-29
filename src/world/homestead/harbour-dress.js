// What dresses the way to 언덕항구, in world metres. Everything stands inside
// the strip that has always been kept free along the approach and the lanes.
/** Low brick walls with flower boxes on top: from, to. */
export const harbourWalls=[[[-43.4,-103.25],[-40.6,-103.25]],[[-43.4,-96.75],[-40.9,-96.75]]]
/** Lanterns on brick plinths. */
export const harbourLamps=[[-40.2,-103.25],[-40.5,-96.75],[-32.2,-102.6],[-26.6,-98.6],[-36.2,-90.2],[-28.9,-83.2],[-25.6,-77.4]]
/** Round brick tubs with clipped trees. */
export const harbourTubs=[[-36.6,-103],[-29.4,-102.7]]
export const harbourDressBlocked=(x,z)=>x<-24&&x>-45&&z<-76&&z>-105&&(
 harbourWalls.some(([[a,b],[u]])=>x>a-.35&&x<u+.35&&Math.abs(z-b)<.5)||
 harbourLamps.some(([a,b])=>Math.hypot(x-a,z-b)<.42)||harbourTubs.some(([a,b])=>Math.hypot(x-a,z-b)<.75))
