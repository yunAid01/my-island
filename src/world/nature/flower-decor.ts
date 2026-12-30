import {flowerKinds} from './flower-kinds.js'
// Flower pieces from the florist. They are village ornaments like the others:
// same bag, same limit, same [kind,x,z,turn] on the wire.
export type FlowerKind=typeof flowerKinds[number]
const shelf:Record<FlowerKind,readonly [name:string,price:number,radius:number]>={
 // Radius 0: beds and the arch are walked through.
 tulipbed:['튤립 꽃밭',45,0],rosearch:['장미 아치',150,0],sunflowers:['해바라기 울타리',60,.6],lavender:['라벤더 이랑',55,0],
 hydrangea:['수국 화분',50,.6],flowercart:['꽃수레',180,.8],flowerheart:['하트 꽃밭',120,0],blossom:['벚꽃 나무',160,.45],
 flowertower:['꽃탑',140,.72],flowerswing:['꽃그네',220,.8],daisywheel:['꽃 자전거',130,.72],flowerbear:['토피어리 곰',200,.7]
}
export const flowerShelf=flowerKinds.map(kind=>({kind,name:shelf[kind][0],price:shelf[kind][1]}))
export const isFlower=(kind:string):kind is FlowerKind=>Object.hasOwn(shelf,kind)
export const flowerRadius=(kind:FlowerKind)=>shelf[kind][2]
