const fabrics=[
 ['산딸기',0xe85e4e],['숲빛',0x339977],['바다',0x4576ad],['꿀단지',0xf0ab41],['라일락',0xb38ac8],
 ['딸기우유',0xf66b9d],['새싹',0x93ca3c]
] as const
const treasures=[
 ['비우기',0xfdf8ea],['노을등',0xeaa64a],['튤립',0xf18798],['범선',0x5599a9]
] as const
export const roomOptions={
 wall:[['크림',0xffefc8],['물안개',0xbde0dd],['복숭아',0xfbc5bd],['밤하늘',0x485677],['벚꽃',0xffdfef],['연두',0xe1f7ae]],
 floor:[['꿀참나무',0xd7925c,0xe4a56b],['자작나무',0xe9c997,0xf6ddae],['호두나무',0x85503a,0x955d46],['물푸레',0x879596,0x9db1ac]],
 quilt:fabrics,rug:fabrics,bedside:treasures,cabinet:treasures
} as const
export type RoomDecor=Record<keyof typeof roomOptions,number>
export const roomParts=Object.keys(roomOptions) as (keyof RoomDecor)[]
export const roomKey=(seat:number,house:number,room=0)=>'kkuik.room.v1.home.'+seat+'.'+house+(room?'.room.'+room:'')
export const deskItems=['편지지','컴퓨터','꽃병']
export const roomThemes=[
 {name:'자작나무 숲',wall:5,floor:1,quilt:6,rug:1},
 {name:'딸기 케이크',wall:4,floor:0,quilt:5,rug:5},
 {name:'바다 별장',wall:1,floor:3,quilt:2,rug:2},
 {name:'달빛 정원',wall:3,floor:2,quilt:4,rug:4},
 {name:'꿀빛 오두막',wall:0,floor:0,quilt:3,rug:3}
]
export function roomTheme<T extends RoomDecor>(decor:T,index:number):T{
 const theme=roomThemes[index]
 if(!theme)return decor
 const {wall,floor,quilt,rug}=theme
 return {...decor,wall,floor,quilt,rug}
}
export function roomDefaults(house:number,guest=false):RoomDecor{
 if(guest===true&&(house===0||house===1))return {wall:4+house,floor:1,quilt:5+house,rug:5+house,bedside:2,cabinet:1}
 const cloth=house===1||house===2?house:0
 return {wall:0,floor:0,quilt:cloth,rug:cloth,bedside:0,cabinet:0}
}
export function roomDecor(raw:string|null,house:number,guest=false,room=0):RoomDecor{
 const base=roomDefaults(house,guest)
 const decor=room?roomTheme(base,[0,0,4,3][room]??0):base
 if(!raw)return decor
 try{
  const saved=JSON.parse(raw)
  if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const key of roomParts){
   const i=saved[key]
   if(Object.hasOwn(saved,key)&&Number.isInteger(i)&&i>=0&&i<roomOptions[key].length)decor[key]=i
  }
 }catch{ /* Start with the original room if a local save is damaged. */ }
 return decor
}
