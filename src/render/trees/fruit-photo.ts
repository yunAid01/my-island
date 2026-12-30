import * as T from 'three'
import {menuPhoto} from '../icons/menu-photo.ts'
import {livePhoto} from '../icons/prop-photo.ts'
import {pickedFruit} from './fruits.ts'
// The first three are on the shared strip; newer fruit is photographed once, live.
const strip=['apple','tangerine','peach'] as const
export const fruitPhoto=(kind:number)=>strip[kind]?menuPhoto(strip[kind]):livePhoto('fruit-'+kind,()=>{const g=new T.Group();pickedFruit(g,kind);return g})
