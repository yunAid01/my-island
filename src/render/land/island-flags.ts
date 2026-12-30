import {ids,names,type Region} from '../../world/land/terrain.ts'
import {drawCrest} from './island-crest.ts'

export const flagSize=[600,680] as const
// One family of flags. The cut is always the same: a cream hem with gold
// stitches, the islander in a round cream badge and the name on a ribbon.
// Only the cloth changes: two dyes and a woven pattern taken from the island.
type Cloth={dye:string,deep:string,light:string,ink:string}
export const cloths:Record<Region,Cloth>={
 home:{dye:'#4b9a68',deep:'#2f7a58',light:'#8cc67a',ink:'#285f4b'},
 lava:{dye:'#cf4a35',deep:'#8e2c3a',light:'#f08a45',ink:'#7d2632'},
 sky:{dye:'#69b9e6',deep:'#3f8fcb',light:'#c4e8fa',ink:'#2d689d'},
 ice:{dye:'#5fc3d6',deep:'#2f7fae',light:'#c9f3f6',ink:'#22608c'},
 amazon:{dye:'#2f8a5b',deep:'#17604c',light:'#8fc24f',ink:'#17553f'},
 deep:{dye:'#4d58b0',deep:'#2b3383',light:'#4fc0c8',ink:'#30357c'},
 desert:{dye:'#eda944',deep:'#c96a37',light:'#fbd985',ink:'#934a25'},
 squirrel:{dye:'#c4693a',deep:'#8b3f2b',light:'#eeae58',ink:'#7a3a26'},
 moon:{dye:'#6d59b8',deep:'#3d3285',light:'#c3a9ee',ink:'#45388c'}
}
const cream='#fff7e2',gold='#f3bd52'
type Pen=CanvasRenderingContext2D
function weave(c:Pen,id:Region,{deep,light}:Cloth){
 const fill=(d:string,color:string)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const spot=(x:number,y:number,r:number,color:string)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const at=(x:number,y:number,turn:number,size:number,draw:()=>void)=>{c.save();c.translate(x,y);c.rotate(turn);c.scale(size,size);draw();c.restore()}
 const waves=(y:number,h:number,n:number,color:string)=>{const w=600/n;let d='M0 '+y;for(let i=0;i<n;i++)d+=` q${w/4} ${-h} ${w/2} 0 t${w/2} 0`;fill(d+'V680H0Z',color)}
 const leaf=(color:string)=>{fill('M0-60 Q46-18 0 60 Q-46-18 0-60Z',color);c.strokeStyle=cream+'66';c.lineWidth=4;c.stroke(new Path2D('M0-38V52'))}
 const star=(color:string)=>fill('M0-40 Q6-6 40 0 Q6 6 0 40 Q-6 6-40 0 Q-6-6 0-40Z',color)
 switch(id){
  case 'home':
   for(const [x,y,a,s] of [[84,96,-.7,.9],[516,96,.7,.9],[70,330,-.3,.7],[530,330,.3,.7]] as const)at(x,y,a,s,()=>leaf(light))
   waves(540,34,2,light);waves(588,26,3,deep);break
  case 'lava':
   for(const [x,y,s] of [[86,120,1],[514,112,1.1],[64,290,.7],[540,300,.8]] as const)at(x,y,0,s,()=>{fill('M0-58 Q52 0 28 40 Q0 66-28 40 Q-50 8-18-14 Q-2-28 0-58Z',light);fill('M2-4 Q24 24 4 42 Q-20 30 2-4Z',gold)})
   fill('M0 560 L120 470 L200 530 L300 440 L410 540 L500 474 L600 560 V680H0Z',deep);waves(628,14,4,light);break
  case 'sky':
   for(const [x,y,s] of [[92,112,1],[508,96,1.05],[62,350,.8],[540,372,.85]] as const)at(x,y,0,s,()=>{for(const [a,b,r] of [[-34,6,24],[0,-10,34],[36,6,24]] as const)spot(a,b,r,light);fill('M-58 6H60V28H-58Z',light)})
   for(let i=0;i<7;i++)spot(i*100,600+(i%2)*14,74,i%2?light:deep);break
  case 'ice':
   for(const [x,y,s] of [[88,110,1],[512,110,1],[60,340,.75],[540,340,.75]] as const)at(x,y,0,s,()=>{c.strokeStyle=light;c.lineWidth=9;c.lineCap='round';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.stroke(new Path2D('M0 0V-48M-15-42L0-27L15-42'))}})
   fill('M0 590 L70 500 L130 580 L210 480 L290 590 L370 490 L450 585 L530 495 L600 580 V680H0Z',light);fill('M0 640 L100 560 L200 630 L300 556 L400 632 L500 562 L600 636 V680H0Z',deep);break
  case 'amazon':
   for(const [x,y,a,s] of [[70,86,2.4,1.4],[150,60,2.9,1.1],[530,86,-2.4,1.4],[450,60,-2.9,1.1],[56,330,1.7,1],[544,330,-1.7,1]] as const)at(x,y,a,s,()=>leaf(s>1.2?light:deep))
   for(let i=0;i<9;i++)at(i*75,610,(i%3-1)*.4,1.5,()=>leaf(i%2?light:deep));break
  case 'deep':
   for(const [x,y,r] of [[88,120,34],[136,70,16],[60,200,14],[512,96,26],[540,170,40],[470,56,13],[62,360,22],[542,372,18]] as const){spot(x,y,r,light);spot(x-r*.3,y-r*.3,r*.25,cream)}
   waves(520,30,3,light);waves(566,30,2,deep);waves(622,20,4,light);break
  case 'desert':
   for(let i=0;i<9;i++)at(92,108,i*Math.PI/4.5,1,()=>fill('M-8-50 L0-78 L8-50Z',deep));spot(92,108,40,deep)
   at(510,104,0,1,()=>star(light));at(546,300,0,.6,()=>star(light));at(58,320,0,.6,()=>star(light))
   fill('M0 520 Q170 430 330 540 T600 500 V680H0Z',light);fill('M0 610 Q190 520 370 610 T600 580 V680H0Z',deep);break
  case 'squirrel':
   for(const [x,y,a,s] of [[88,104,-.5,1],[512,104,.5,1],[60,330,-.2,.8],[540,330,.2,.8]] as const)at(x,y,a,s,()=>{fill('M-32-6 Q-30 40 0 60 Q30 40 32-6Z',light);fill('M-40-4 Q-38-42 0-44 Q38-42 40-4Z',deep);fill('M-5-42 L4-66 L14-62 L8-42Z',deep)})
   for(let i=0;i<9;i++)at(i*75,606,(i%2?.6:-.6),1.4,()=>leaf(i%3?deep:light));break
  case 'moon':
   for(const [x,y,s] of [[88,190,.9],[150,70,.5],[446,64,.55],[540,230,1],[62,360,.6],[536,388,.5]] as const)at(x,y,0,s,()=>star(s>.7?gold:light))
   spot(508,112,46,gold);spot(490,100,40,cloths.moon.dye)
   spot(130,740,190,light);spot(420,760,230,deep);spot(110,610,22,deep);spot(182,640,14,deep);break
 }
}
/** The whole flag on a 600 by 680 cloth, the same way up for either pole side. */
export function drawFlag(c:Pen,id:Region){
 const cloth=cloths[id],{dye,ink}=cloth
 c.save();c.lineJoin=c.lineCap='round'
 c.fillStyle=dye;c.fillRect(0,0,600,680);weave(c,id,cloth)
 c.fillStyle=cream;c.beginPath();c.arc(300,284,214,0,Math.PI*2);c.fill()
 c.strokeStyle=ink;c.lineWidth=9;c.stroke()
 c.strokeStyle=gold;c.lineWidth=6;c.setLineDash([15,13]);c.beginPath();c.arc(300,284,196,0,Math.PI*2);c.stroke();c.setLineDash([])
 c.save();c.translate(300,300);c.scale(.8,.8);c.translate(-300,-292);drawCrest(c,id);c.restore()
 // The ribbon folds back behind itself at both ends.
 c.fillStyle=ink;c.fill(new Path2D('M62 540 H150 V626 H62 L92 583Z M538 540 H450 V626 H538 L508 583Z'))
 c.fillStyle=cream;c.fill(new Path2D('M104 520 Q300 500 496 520 V608 Q300 588 104 608Z'));c.strokeStyle=ink;c.lineWidth=7;c.stroke(new Path2D('M104 520 Q300 500 496 520 V608 Q300 588 104 608Z'))
 c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center';c.font='800 58px Jua,"Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 c.fillText(names[ids.indexOf(id)]!,300,558,350)
 c.strokeStyle=cream;c.lineWidth=44;c.strokeRect(0,0,600,680);c.strokeStyle=gold;c.lineWidth=5;c.setLineDash([16,12]);c.strokeRect(12,12,576,656)
 c.restore()
}
