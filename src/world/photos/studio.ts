// The photo studio on culture street: where it stands and how its room is set.
export const studioSite={x:93.4,z:96.4,w:4.3,d:3.5,name:'꾸익 사진관',enter:'꾸익 사진관 들어가기'}
export const studioRoom={name:'꾸익 사진관',keeper:'찰칵이',x:7,z:5.2,stands:[
 {id:'keeper',label:'찰칵이에게 사진첩 부탁하기',x:0,z:-4.15,w:1.5,d:1.05},
 {id:'desk',label:'꾸미기 책상에서 사진 꾸미기',x:-5.35,z:-.55,w:.75,d:1.2},
 {id:'desk',label:'꾸미기 책상에서 사진 꾸미기',x:-5.35,z:2.55,w:.75,d:1.2},
 {id:'wall',label:'벽에 걸린 사진 보기',x:-4.35,z:-4.85,w:2.1,d:.35},
 {id:'wall',label:'벽에 걸린 사진 보기',x:4.35,z:-4.85,w:2.1,d:.35},
 {id:'set',label:'촬영 세트 구경하기',x:5.15,z:.55,w:1.15,d:1.75},
 {id:'camera',x:2.25,z:.7,w:.42,d:.42},
 {id:'softbox',x:3.35,z:-1.75,w:.3,d:.3}
]} as const
export const studioTalk=['어서 와! 오늘은 어떤 사진을 꾸며 볼까?','눈 감은 사진도 괜찮아. 졸린 복슬이 스티커가 있거든!','벽에 걸면 같은 월드 친구들도 볼 수 있어.'] as const
export const setTalk='놀이 메뉴의 카메라를 들고 나가 봐. 섬 어디든 세워 두고 찍을 수 있어!'
// Where the hung photos sit on the back wall: x, y of each middle, newest first,
// the row at eye level before the one above it.
export const wallSpots=[-1,1].flatMap(s=>[0,1].flatMap(row=>[0,1,2].map(i=>({x:s*(2.75+i*1.55),y:2.5-row*.96})))).sort((a,b)=>a.y-b.y||Math.abs(a.x)-Math.abs(b.x))
export const spotSize={w:1.36,h:.88}
