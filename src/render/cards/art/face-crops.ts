import type {Drawing} from './drawing-data.ts'

// Close-ups of 윤꾸익 and 박꾸익 from the same drawings: where the head sits in
// each one, as parts of its width and height.
export const crops={
 yunGrin:['thumbs',0,0,1,.63],yunCool:['boxer',0,0,.84,.8],yunWink:['cheersYun',0,0,.73,1],yunSmile:['cake',0,0,.86,.8],yunHelmet:['helmet',0,0,1,.63],
 parkWow:['surprise',.12,0,.8,.74],parkPout:['belly',0,0,1,.67],parkKiss:['kiss',.1,0,.9,.8],parkBox:['redGloves',.02,0,.98,.62],parkLaugh:['cheersPark',.1,0,.9,.66]
} as const satisfies Record<string,readonly [Drawing,number,number,number,number]>
export type Face=keyof typeof crops
export const isFace=(name:string):name is Face=>name in crops
// 4, 7 and 10 of every suit and half of the animal cards.
export const numberFaces:Partial<Record<string,Face>>={
 S4:'yunSmile',S7:'parkWow',S10:'yunGrin',H4:'yunWink',H7:'parkPout',H10:'yunCool',
 D4:'yunHelmet',D7:'parkKiss',D10:'yunSmile',C4:'yunCool',C7:'parkLaugh',C10:'yunWink'}
export const monthFaces:Partial<Record<number,Face>>={5:'yunSmile',6:'parkPout',7:'yunWink',9:'parkLaugh',10:'yunCool'}
export const stallFaces:readonly Face[]=['yunGrin','parkKiss','yunHelmet','parkWow','yunCool','parkLaugh','yunWink','parkPout','yunSmile','parkBox','yunGrin','parkWow']
