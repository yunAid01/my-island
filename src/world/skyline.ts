import type {Region} from './terrain.ts'

// World metres. These offshore monuments are viewed from the north shore.
export const skylineSites:Record<Exclude<Region,'home'>,{x:number,z:number,name:string}>={
 lava:{x:-23,z:-84,name:'불사조 제단'},
 sky:{x:0,z:-84,name:'천상의 하프'},
 ice:{x:20,z:-84,name:'서리 왕관성'},
 amazon:{x:-20,z:-84,name:'비취 폭포 신전'},
 deep:{x:12,z:-84,name:'거대 진주조개'},
 desert:{x:0,z:-84,name:'태양의 문'},
 squirrel:{x:-22,z:-84,name:'도토리 시계탑'},
 moon:{x:0,z:-84,name:'초승달 천문대'}
}
