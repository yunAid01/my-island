import type * as T from 'three'
import {homeStand} from '../timber/stand.ts'
import {woodGeometry,type Wood} from '../trees/woods.ts'
export {softNormals,relaxNormals} from '../land/grove-normals.ts'
// A copy for places that recolour or merge the trees of their own woods.
export const woodlandGeometry=(kind:Wood)=>woodGeometry(kind).clone()
export const woodland=(home:T.Object3D,time?:{value:number},gust?:string)=>homeStand(home,time&&gust?{time,gust}:undefined).root
