import type * as T from 'three'
import {workModel} from '../../src/render/build/works/index.ts'
// The second page: ferris wheel, carousel, seesaw, trampoline and windmill.
export const row=()=>([[324,-11],[325,-3],[326,2.8],[327,7.4],[328,12.4]] as const).map(([code,x])=>({name:String(code),object:workModel(code) as T.Object3D,x}))
