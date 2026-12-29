// Fictional molten-channel species. Stable names are appended after every previous catch ID.
export const lavaFish=[
 {name:'마그마 불씨복',period:'day',size:22,kind:'puffer',color:0x7c3934,fin:0xfa7136,pearl:0xffd16a,motif:2,variant:0},
 {name:'용암 솔기돔',period:'day',size:36,kind:'bream',color:0x944427,fin:0xef6933,pearl:0xffbb57,motif:3,variant:2},
 {name:'화산 주홍해마',period:'day',size:14,kind:'horse',color:0xdf6032,fin:0xffae41,pearl:0xffeea6,motif:4,variant:1},
 {name:'마그마 등불아귀',period:'night',size:54,kind:'angler',color:0x43283b,fin:0xf14524,pearl:0xffdf8a,motif:0,variant:5},
 {name:'용암 흑요리본장어',period:'night',size:92,kind:'eel',color:0x342c44,fin:0xf95e2c,pearl:0xffbb4c,motif:5,variant:3},
 {name:'홍련 불꽃가오리',period:'rare',size:138,kind:'ray',color:0x7b203a,fin:0xff8139,pearl:0xffdf6e,motif:3,variant:6},
 {name:'마그마 태양왕잉어',period:'rare',size:116,kind:'carp',color:0xce5127,fin:0xff9743,pearl:0xffea8b,motif:4,variant:4}
].map(f=>({...f,region:'lava' as const,physicalHabitat:'lava' as const,water:'lava' as const,rod:'lava' as const,habitat:'lava' as const,label:'용암 물길',hours:(f.period==='day'?[6,18]:f.period==='night'?[18,6]:[0,24]) as [number,number],weather:'any' as const}))
export const lavaFishSpec=(name:string)=>lavaFish.find(f=>f.name===name)
