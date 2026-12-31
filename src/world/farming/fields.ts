// 꾸익 농장: every laid-out bed stands in one place, just below the orchard.
// Numbers are save keys and never change: 0-11 are the first village beds
// (`plots`), 12-35 are the meadow's (`meadow.beds`). In the four worlds the server
// holds all of them and they are everybody's; elsewhere only the first four are.
const middle=18.65
export const farmFields=[{name:'서쪽 밭',x:-28.2,z:middle,half:6.4},{name:'동쪽 밭',x:-15.7,z:middle,half:5.3}] as const
export const farmPitch={col:2.5,row:2.85} as const
const rowZ=(row:number)=>middle-4.35+row*farmPitch.row
/** West: five beds in a row. East: four, the front row shared. */
export const mineAt=(col:number,row:number)=>[farmFields[0].x+(col-2)*farmPitch.col,rowZ(row)] as const
export const eastAt=(col:number,row:number)=>[farmFields[1].x+(col-1.5)*farmPitch.col,rowZ(row)] as const
export const bedsPerField=4
export const plotCenters=[
 ...[0,1,2,3].map(col=>eastAt(col,0)),
 ...Array.from({length:8},(_,i)=>mineAt(i%2,Math.floor(i/2)))
]
/** The ground the farm takes up, fences and verge included. */
export const onFarm=(x:number,z:number,margin=0)=>x>-35.4-margin&&x<-9.7+margin&&z>12-margin&&z<25.4+margin
// Where beds stood until they moved to the farm. Flowers, insects and other
// seeded things were laid out round them and keep their places.
export const formerFields=[{x:-16,z:13},{x:25,z:14.5},{x:-35,z:19}] as const
export const onFormerMeadow=(x:number,z:number)=>Math.abs(Math.abs(x)-11)<7.3&&Math.abs(z-42.65)<6.9
/** What grew wild where the farm is now grows on the old meadow instead. */
export const offFarm=(x:number,z:number)=>onFarm(x,z)?{x:-11+(x+22.5)*.45,z:42.65+(z-18.7)*.5}:{x,z}
