import {islandCalendar} from '../quests/life-calendar.js'
import type {Outfit} from './player-clothes.ts'

export const seasons=['봄','여름','가을','겨울'] as const
// Twenty-five sets a season, from everyday wear to the finest needlework.
export const gradeSizes=[6,6,6,4,3] as const
export const gradeNames=['편한 옷','나들이옷','멋낸 옷','특별한 옷','작품'] as const

// id | name | note | cloth,trim,accent,second | hat | clothes
// A pattern is a base cut followed by what is sewn on: `where.motif:thread`.
import {spring,summer,autumn,winter} from './season-clothes-data.ts'

const letters=['c','t','a','b'] as const
export type Threads=Record<(typeof letters)[number],number>
export type Stitch={op:string,motif?:string,thread:number}
export type Cutting={hat:Stitch[],coat:Stitch[]}
const lines=[spring,summer,autumn,winter].map(s=>s.trim().split('\n').map(l=>l.split('|')))

// Dearer cloth takes longer to earn: simple sets cost miles or a small basket
// of crops in turn, and the three finest of a season ask for both.
const fares=[[120,20],[320,30],[800,50],[1800,130],[3600,500]] as const
const loads=[[1,3],[3,9],[7,22],[14,48],[20,60]] as const
function cost(season:number,n:number,grade:number,rank:number):Pick<Outfit,'miles'|'wood'|'stock'>{
 const [base,step]=fares[grade]!,[wood,crop]=loads[grade]!,both=grade===4
 const buy=both||(n+season)%2===0,stock=[0,0,0,0]
 if(!buy||both){
  // Two or three crops, weighted towards what that season's kitchen is full of.
  const shares=grade>1?[.45,.35,.2]:[.6,.4],load=crop+rank*Math.round(crop*.05)
  shares.forEach((part,i)=>stock[(season+i+(n>>1))%4]!+=Math.max(1,Math.round(load*part)))
 }
 return {miles:buy?base+step*rank:0,wood:!buy||both?wood+(rank>>1):0,stock}
}
function sew(raw:string,thread:Threads):Stitch[]{
 return raw.split(' ').map((token,i)=>{
  const [work,dye=i?'a':'c']=token.split(':'),[op,motif]=work!.split('.')
  return {op:op!,...(motif?{motif}:{}),thread:thread[dye as keyof Threads]}
 })
}
export type SeasonOutfit=Outfit&{season:number,grade:number,accent:number,second:number,hat:string,coat:string}
export const seasonClothes:readonly SeasonOutfit[]=lines.flatMap((list,season)=>{
 let grade=0,start=0
 return list.map(([id,name,note,dyes,hat,coat],n)=>{
  if(n-start>=gradeSizes[grade]!){start=n;grade++}
  const [color,trim,accent,second]=dyes!.split(',').map(v=>parseInt(v,16)) as [number,number,number,number]
  return {id:id!,name:name!,note:note!,color,trim,accent,second,hat:hat!,coat:coat!,season,grade,...cost(season,n,grade,n-start)}
 })
})
// Paid for in rubies alone. Season 4 is the ruby rail beside the four seasons.
export const rubyClothes:readonly SeasonOutfit[]=[
 {id:'rubyrose',name:'루비 장미 드레스',note:'걸을 때마다 장미 치마가 살랑, 루비가 빙글빙글 따라와.',color:0xd62a4c,trim:0xffe3e6,accent:0x9c1535,second:0xf0bd45,hat:'tiara gems:a pearls:t side.rose:c',coat:'gown lace:t hem.rose:c gems:b backbow:a',season:4,grade:4,miles:0,wood:0,stock:[0,0,0,0],ruby:10}
]
export const seasonOf=(month:number)=>Math.floor(((month+9)%12)/3)
export const clothingSeason=(ms:number)=>seasonOf(islandCalendar(ms)?.month??1)
export function cutting(o:SeasonOutfit):Cutting{
 const thread={c:o.color,t:o.trim,a:o.accent,b:o.second}
 return {hat:sew(o.hat,thread),coat:sew(o.coat,thread)}
}
