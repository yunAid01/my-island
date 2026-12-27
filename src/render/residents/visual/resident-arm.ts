import type {Group} from 'three'
import {group} from '../../toys.ts'
import {relaxedReach} from '../../player-arm-fit.ts'
import type {sculpture} from './resident-sculpture.ts'

// A gentle bend at the elbow puts the palm in front of the hip. Bake both
// parts and the hand at the prop pivot into the existing sleeve draw.
export function residentArm(body:Group,a:ReturnType<typeof sculpture>,side:number,skin:number,sleeve:number){
 const arm=group(body,side*.377,.81,0)
 const x=side*.093,z=.089,y=-Math.sqrt(relaxedReach**2-x*x-z*z)
 const hand=group(arm,x,y,z)
 a.rings(skin,[
  [y,.066,.07,x,z],[y+.054,.081,.082,x,z-.011],[-.225,.089,.09,.086*side,.04],
  [-.179,.091,.094,.071*side,.019],[-.109,.086,.09,.048*side,.012]
 ])
 a.rings(sleeve,[
  [-.191,.103,.109,.073*side,.025],[-.176,.113,.12,.07*side,.022],[-.153,.109,.114,.064*side,.018],
  [-.092,.128,.133,.036*side,.009],[.015,.121,.13,-.007*side,0],[.062,.065,.072,-.027*side,0]
 ])
 a.hand(skin,side,x,y,z,.224,.256,.23)
 return {arm,hand}
}
