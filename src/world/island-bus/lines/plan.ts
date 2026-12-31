import type {Spot} from '../../homestead/wild-shore.ts'
import {hillWay} from '../station-bay.ts'
import {slopeWay} from '../../homestead/hill-slope.ts'

// The four lines of the 복슬 bus. Each has one bus with a stand of its own:
// three at the terminal on the quay of 리스항구, the one of the hill at 언덕항구.
// 24 also climbs the slope, so the hill can be reached from the terminal.
export type StopId='terminal'|'sunset'|'shops'|'plaza'|'mine'|'breakfast'|'lantern'|'sparkle'|'culture'|'harbour'|'hill'|'isle0'|'isle1'|'isle2'|'isle3'
/** `body` and `light` paint the bus; signs and the map use them too. */
export type Line={num:string,body:number,light:number,base:StopId,routes:readonly RoutePlan[]}
/** `inland` runs on from the terminal's level crossing; a route to a home island
 * goes on over its own crossing and its bridge. `side` is where the last lay-by is. */
export type RoutePlan={inland:readonly Spot[],isle?:number,side:1|-1,stops:readonly StopId[],end:StopId}

// From the crossing by the pier past the market, up to the high road.
const spine:readonly Spot[]=[[.5,80.6],[.2,77],[0,70],[0,56],[-.6,50],[-1.7,45]]
const west:readonly Spot[]=[...spine,[-2.6,40],[-4.4,36.4],[-7.6,34.6],[-12,34.35],[-31,34.35],[-35.5,34.85],[-46,34.85],[-50.5,34.7],[-54.4,36.1],[-58,37.3],[-62,38.7],[-67,39.2],[-73,39.3],[-85,39.3],[-93,40.5]]
const east:readonly Spot[]=[...spine,[-1.9,40.5],[-.7,37.4],[2,35],[6,34.35],[17,34.35],[19.6,36.4],[20,39.6],[22.4,41.7],[26,41.7],[31,41.6],[80,40.6],[95,40.6]]
const square:readonly Spot[]=[...spine,[-2.5,40],[-1.7,35.5],[-.1,30],[1.4,26],[2.4,22],[2.6,17],[.8,12],[-2.6,5.6],[-6.4,.6],[-7.6,-6],[-5.4,-11],[-2,-14.4]]
// To 깜깜끝역 and round in front of it, back to the foot of the slope and up to
// the round crossing at 언덕항구. The lay-by there lies across from that of 59.
const uphill:readonly Spot[]=[...square,[-6.6,-19.2],[-14,-23.4],[-20.5,-23.2],[-24.5,-21.08],[-29.6,-23.6],[-31,-30],[-36,-33.6],[-41,-36.6],[-48,-38.4],[-54,-39.2],[-60,-40.3],[-66,-40.3],[-71,-38.6],[-76.2,-35.4],
 [-78.6,-33.6],[-79.6,-31.6],[-78.4,-29.9],[-76.2,-30.2],[-72.8,-33],[-68.6,-36.2],[-63,-38],[-57,-38.2],[-52.6,-39],[-50.8,-42.4],...slopeWay.filter((_,i)=>i>5&&i%3===0),[-23.6,-76.4],[-24,-80],[-24,-90],[-24,-101]]
export const lines:readonly Line[]=[
 {num:'24',body:0xffc83d,light:0xffd968,base:'terminal',routes:[
  {inland:west,isle:0,side:-1,stops:['shops','sunset'],end:'isle0'},
  {inland:[...square,[-6.6,-19.2],[-14,-23.4],[-20.5,-23.2],[-24.5,-21.08],[-29.6,-23.6],[-31,-30],[-36,-33.6],[-41,-36.6],[-48,-38.4],[-54,-38.9],[-60,-39.9],[-66,-39.7],[-72,-37.5],[-79.44,-32.39],[-87,-30.5],[-93,-30.6]],isle:2,side:-1,stops:['plaza','lantern'],end:'isle2'},
  {inland:uphill,side:-1,stops:['plaza','lantern'],end:'harbour'}]},
 {num:'40',body:0x68b56c,light:0x9ed69b,base:'terminal',routes:[
  {inland:east,isle:1,side:-1,stops:['breakfast'],end:'isle1'},
  {inland:[...east,[107.69,40.82],[111,42.6],[109.6,50],[101,60],[95.5,74],[90,88],[86.9,94.2],[84.7,100.3],[82,106],[77.6,111.5],[75.6,118],[74.2,125],[71.7,132],[70.8,138.6]],side:-1,stops:['breakfast'],end:'culture'}]},
 {num:'720-3',body:0x4a92d4,light:0x8fc3ee,base:'terminal',routes:[
  {inland:[...square,[-6.8,-19.6],[-7.4,-25],[-4.6,-31.5],[0,-37],[6,-40.4],[14,-40.6],[24.6,-40.6],[28.6,-36.6],[32,-34.4],[38,-34.35],[90,-34.2],[100.5,-33.2]],isle:3,side:-1,stops:['plaza','mine','sparkle'],end:'isle3'}]},
 {num:'59',body:0xf08a3c,light:0xf8b67c,base:'harbour',routes:[
  {inland:hillWay.slice(hillWay.findIndex(([,z])=>z<-78.5)).filter((_,i,all)=>i%3===0||i===all.length-1),side:1,stops:[],end:'hill'}]}
]
/** Where on its way a line stops; the sign stands beside the road there. */
export const stopSpots:Partial<Record<StopId,Spot>>={sunset:[-75,39.3],shops:[-31,34.35],plaza:[2.5,21],mine:[9,-40.6],breakfast:[84,40.6],lantern:[-77,-34.5],sparkle:[88,-34.2]}
/** Every route with the line it belongs to, in one row. */
export const routes=lines.flatMap((line,k)=>line.routes.map(plan=>({...plan,line:k})))
/** The bays of the terminal belong to these lines, in this order. */
export const depotLines=lines.flatMap((l,i)=>l.base==='terminal'?[i]:[])
/** Where houses, rocks or a parapet stand close, the two directions share the middle. */
export const closeKeep=(x:number,z:number)=>Math.abs(x)<5&&z>70&&z<84?.95:x<-28&&x>-52&&z>33&&z<36||x<-56&&x>-68&&z>36&&z<42?0:Math.abs(z-41)<4&&x>85&&x<97||Math.abs(z+31)<4&&x>-94&&x<-83||Math.abs(z+34.5)<3&&x>96&&x<105||Math.hypot(x+4,z+13)<8?.25:x>68&&z>86?.35:undefined
