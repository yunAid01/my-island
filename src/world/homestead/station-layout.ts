import {expressTree} from './west-express-geometry.js'
let west=false
export const selectWestStation=(enabled:boolean)=>{west=enabled}
export const westStationLayout=()=>west
export const stationTreeMap=(x:number,z:number):readonly [number,number]=>west?expressTree(x,z):[x,z]
