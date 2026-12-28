import type {Avatar} from './avatar.ts'
// The barber in 미래도시 cuts and dyes. A cut is worn over the character the
// player already is: no cut at all means the hair they were drawn with.
export const hairStyles={
 own:'원래 머리',short:'산뜻한 커트',bob:'찰랑 단발',long:'긴 생머리',bangs:'앞머리 내린 긴 머리',curl:'구름 파마',bun:'동글 올림머리',pony:'옆 포니테일',braid:'양갈래 땋기',
 space:'우주 만두머리',high:'높은 포니테일',puff:'뽀글뽀글 파마',flip:'뻗친 단발'
} as const
export const hairColors={
 own:['원래 색',0],ink:['까만색',0x26212a],chestnut:['밤색',0x5a3826],caramel:['카라멜',0xa9683c],honey:['꿀 금발',0xdfb055],
 cherry:['체리',0xb8442f],blossom:['벚꽃',0xe99ab2],lilac:['라벤더',0x9a83cf],ocean:['바다',0x4b89be],mint:['민트',0x6fbfa6],silver:['은빛',0xc6cad4]
} as const
// Only the barber on the far island cuts these. Each starts from an older cut.
export const isleCuts={space:'bob',high:'short',puff:'short',flip:'bob'} as const
export const cutFare=180,dyeFare=90
export type HairStyle=keyof typeof hairStyles
export type HairColor=keyof typeof hairColors
export type Hair=`${HairStyle}-${HairColor}`
export function readHair(value:unknown):{style:HairStyle,color:HairColor}|undefined{
 if(typeof value!=='string')return
 const [style,color,...rest]=value.split('-')
 if(rest.length||!Object.hasOwn(hairStyles,style!)||!Object.hasOwn(hairColors,color??''))return
 return {style:style as HairStyle,color:color as HairColor}
}
// 'own-own' is not a cut, so it is never stored or sent.
export const validHair=(value:unknown):value is Hair=>value!=='own-own'&&!!readHair(value)

// Who a player looks like, as one word for everything that draws them.
export const lookOf=(p:{avatar?:Avatar,hair?:Hair}|null|undefined)=>p?.hair?(p.avatar??'')+'/'+p.hair:p?.avatar
export function readLook(look?:string){
 const [avatar,hair]=(look??'').split('/')
 return {avatar,hair:validHair(hair)?readHair(hair):undefined}
}
