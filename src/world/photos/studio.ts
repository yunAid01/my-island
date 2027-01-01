// The photo studio on culture street: where it stands and how its room is set.
export const studioSite={x:93.4,z:96.4,w:4.3,d:3.5,name:'꾸익 사진관',enter:'꾸익 사진관 들어가기'}
export const studioRoom={name:'꾸익 사진관',keeper:'찰칵이',x:16,z:6.6,stands:[
 {id:'keeper',label:'찰칵이에게 사진첩 부탁하기',x:0,z:-2.9,w:1.5,d:.85},
 {id:'wall',label:'벽에 걸린 사진 보기',x:-12.4,z:-6,w:2.75,d:.12},
 {id:'wall',label:'벽에 걸린 사진 보기',x:-6.2,z:-6,w:2.75,d:.12},
 {id:'wall',label:'벽에 걸린 사진 보기',x:0,z:-6,w:2.75,d:.12},
 {id:'wall',label:'벽에 걸린 사진 보기',x:6.2,z:-6,w:2.75,d:.12},
 {id:'wall',label:'벽에 걸린 사진 보기',x:12.4,z:-6,w:2.75,d:.12},
 {id:'desk',label:'꾸미기 책상에서 사진 꾸미기',x:-14.3,z:-1.2,w:.75,d:1.2},
 {id:'desk',label:'꾸미기 책상에서 사진 꾸미기',x:-14.3,z:2.3,w:.75,d:1.2},
 {id:'desk',label:'꾸미기 책상에서 사진 꾸미기',x:-10.9,z:-1.2,w:.75,d:1.2},
 {id:'desk',label:'꾸미기 책상에서 사진 꾸미기',x:-10.9,z:2.3,w:.75,d:1.2},
 {id:'set',label:'촬영 세트 구경하기',x:14.15,z:-1.5,w:1.15,d:1.75},
 {id:'set',label:'별밤 촬영 세트 구경하기',x:14.15,z:2.9,w:1.15,d:1.75},
 {id:'camera',x:11.1,z:-1.3,w:.42,d:.42},{id:'camera',x:11.1,z:3.1,w:.42,d:.42},
 {id:'softbox',x:12.3,z:.65,w:.3,d:.3},
 {id:'bench',x:-12.4,z:-3.6,w:1.15,d:.3},{id:'bench',x:12.4,z:-3.6,w:1.15,d:.3},
 {id:'sofa',x:-5.4,z:-.2,w:1.35,d:.5},{id:'table',x:-5.4,z:1.45,w:.75,d:.45},{id:'sofa',x:5.4,z:-.2,w:1.35,d:.5},{id:'table',x:5.4,z:1.45,w:.75,d:.45},
 {id:'film',x:-15.4,z:4.85,w:.4,d:1.3},{id:'clothes',x:14.6,z:5.55,w:.5,d:.85}
]} as const
export const studioTalk=['어서 와! 오늘은 어떤 사진을 꾸며 볼까?','눈 감은 사진도 괜찮아. 졸린 복슬이 스티커가 있거든!','벽에 걸면 같은 월드 친구들도 볼 수 있어.'] as const
export const setTalk='놀이 메뉴의 카메라를 들고 나가 봐. 섬 어디든 세워 두고 찍을 수 있어!'
export const spotSize={w:1.3,h:.88}
export const nameSize={w:2.66,h:.8}
type Spot={x:number,y:number}
/** One person's part of the wall: their name and the frames in the order they fill, the row at eye level first. */
export type Display={seat:number,name:Spot,spots:readonly Spot[]}
const rows=[2.55,1.55,3.55] as const
/** How far a person's frames reach to either side of their middle. */
export const reachOf=(people:number)=>people===2?6.9:2.84
// Ten frames: two rows of four and one on either side of the name.
const bay=(seat:number,x:number):Display=>({seat,name:{x,y:rows[2]},spots:[...[rows[0],rows[1]].flatMap(y=>[-.73,.73,-2.19,2.19].map(a=>({x:x+a,y}))),{x:x-2.19,y:rows[2]},{x:x+2.19,y:rows[2]}]})
// Two people have half the wall each: twenty-five frames, the name at the head of the top row.
const half=(seat:number,x:number):Display=>{
 const at=(i:number)=>x+(i-4)*1.56,inward=seat?[0,1,2,3,4,5,6,7,8]:[8,7,6,5,4,3,2,1,0]
 return {seat,name:{x:at(.5),y:rows[2]},spots:[...[rows[0],rows[1]].flatMap(y=>inward.map(i=>({x:at(i),y}))),...[2,3,4,5,6,7,8].map(i=>({x:at(i),y:rows[2]}))]}
}
// Middles of everybody's part, from left to right along a wall that is 32 m long.
const apart=(people:number)=>people>4?6.2:people>3?6.6:8
const middle=(seat:number,people:number)=>people===2?(seat?7.9:-7.9):(seat-(people-1)/2)*apart(people)
export const displays=(people:number):Display[]=>Array.from({length:Math.min(5,people)},(_,seat)=>(people===2?half:bay)(seat,middle(seat,people)))
/** Whose photos somebody standing at x is looking at. */
export const displayAt=(x:number,people:number)=>displays(people).reduce((best,d)=>Math.abs(middle(d.seat,people)-x)<Math.abs(middle(best,people)-x)?d.seat:best,0)
/** Where the wall ends stay free, as the middle of the space on the right; the left is the same. */
export const freeEnd=(people:number)=>{const edge=middle(people-1,people)+reachOf(people);return 15.8-edge>2.6?(15.8+edge)/2:undefined}
