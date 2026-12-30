import type {Region} from '../../world/land/terrain.ts'
import type {FolkFace} from './island-folk-faces.ts'

// The lava, ice, desert and Amazon villagers from the owner's sketch sheets
// (references/characters/{lava-ice,desert-amazon}-residents-sketch.webp). They share the island
// human proportions: head centre at 1.39 m, hips at 0.42 m, soles at 0.
type Style='tee'|'dress'|'gown'|'robe'|'coat'|'sweater'|'toga'|'drape'|'cloak'
export type Build={face?:FolkFace,top:number,bottom:number,shoe:number,style:Style,
 legs:'pants'|'shorts'|'hidden'|'socks'|'bare'|'balloon',pose:'free'|'hook'|'akimbo'|'spread'|'carry'|'read'|'squat',girth:number,
 // Reference sheet proportions and dyes. The rig fits them to the player skeleton.
 head?:readonly [number,number],sleeve?:number,tone?:number,arms?:number,tall?:number}
export type Spec=Build&{name:string,face:FolkFace}
export const skin=0xffe6c7,cream=0xfff6df
const folk:Partial<Record<Region,readonly Spec[]>>={
 lava:[
  {name:'재리',face:'grit',top:0x56505c,bottom:0x34303a,shoe:0x2a2428,style:'tee',legs:'pants',pose:'free',girth:1},
  {name:'홍옥',face:'siren',top:0xb3263b,bottom:0x7e1a2a,shoe:0x3a2026,style:'dress',legs:'socks',pose:'hook',girth:.95},
  {name:'불티',face:'grin',top:0xf2ede4,bottom:0x5d5662,shoe:0xc9432f,style:'tee',legs:'shorts',pose:'akimbo',girth:1},
  {name:'탄이',face:'worry',top:0x8f8a84,bottom:0x5d5855,shoe:0x3c3533,style:'sweater',legs:'pants',pose:'free',girth:1.22}
 ],
 ice:[
  {name:'서리',face:'serene',top:0x6d8fd2,bottom:0x5878bd,shoe:0x3f5b93,style:'gown',legs:'hidden',pose:'free',girth:1},
  {name:'눈비',face:'cheer',top:0xf4f5f9,bottom:0x587ccf,shoe:0x34508f,style:'tee',legs:'pants',pose:'free',girth:1},
  {name:'겨울',face:'growl',top:0x6e503a,bottom:0xe6e0d6,shoe:0x4a3628,style:'coat',legs:'pants',pose:'free',girth:1.15},
  {name:'빙수',face:'sage',top:0x9fd6e4,bottom:0x86c3d6,shoe:0x5d8fa3,style:'robe',legs:'hidden',pose:'free',girth:1}
 ],
 desert:[
  {name:'해솔',face:'drowsy',top:0xf0a04c,bottom:0xd9843a,shoe:0x9a6238,style:'toga',legs:'bare',pose:'free',girth:1,head:[.88,1.05],sleeve:skin},
  {name:'오아',face:'hooray',top:0xfffaf0,bottom:0xf0953f,shoe:0xb87443,style:'tee',legs:'balloon',pose:'spread',girth:1.02,head:[1.14,.84],sleeve:skin,arms:1.42},
  {name:'여울',face:'sparkle',top:0xf09a46,bottom:0xe08636,shoe:0xb06a35,style:'drape',legs:'hidden',pose:'free',girth:1,head:[.93,1.02],sleeve:skin},
  {name:'노을비',face:'reader',top:0xf2b632,bottom:0xe0a127,shoe:0xffe6c7,style:'cloak',legs:'hidden',pose:'read',girth:1,head:[1.14,.92]}
 ],
 amazon:[
  {name:'나비',face:'wistful',top:0xf3efe2,bottom:0x8c7a5a,shoe:0x5b4634,style:'tee',legs:'shorts',pose:'carry',girth:.92,head:[1.04,1.03]},
  {name:'초록',face:'whistle',top:0x34383c,bottom:0xd9cfae,shoe:0x6a5138,style:'tee',legs:'shorts',pose:'free',girth:.9,head:[1.12,.86],sleeve:skin},
  {name:'두리',face:'brawn',top:0x2f7a4a,bottom:0x24623c,shoe:0x3f342b,style:'tee',legs:'pants',pose:'squat',girth:1.34,head:[.94,.96],sleeve:skin,arms:1.62},
  {name:'라임',face:'warden',top:0xfaf7ec,bottom:0x55a865,shoe:0x3f6a48,style:'tee',legs:'pants',pose:'carry',girth:.95,head:[.9,1.02],arms:1.1}
 ]
}
export function folkFor(id:Region,index:number):Spec|undefined{return folk[id]?.[index]}
