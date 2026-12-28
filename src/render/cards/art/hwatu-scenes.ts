import type {Ctx} from './card-paint.ts'
export const night='#2f3f6e'
// One plant or sky motif for each month, drawn from its real growing habit.
export const scenes:((c:Ctx)=>void)[]=[
 c=>{for(const [x,y,r] of [[60,150,34],[118,118,40],[150,172,30]] as const){c.fillStyle='#24594a';for(let i=0;i<13;i++){c.save();c.translate(x,y);c.rotate(-Math.PI+i*Math.PI/12);c.fillRect(0,-1.6,r,3.6);c.restore()}}c.strokeStyle='#7c4a30';c.lineWidth=11;c.beginPath();c.moveTo(20,262);c.quadraticCurveTo(84,214,118,122);c.stroke()},
 c=>branch(c,'#6d4537',5,'#e2647c','#ffe27a'),
 c=>branch(c,'#7a5140',5,'#f7a9bd','#e76f8f'),
 c=>{for(const x of [44,86,130,168]){c.strokeStyle='#4d7f58';c.lineWidth=5;c.beginPath();c.moveTo(x,40);c.lineTo(x,82);c.stroke();for(let i=0;i<9;i++){c.fillStyle=i%2?'#8d6cc0':'#ad92d8';c.beginPath();c.ellipse(x+(i%2?7:-7)*(1-i/10),84+i*14,11-i*.8,8,0,0,7);c.fill()}}},
 c=>{c.strokeStyle='#3b7a53';c.lineWidth=8;for(const [x,k] of [[50,-18],[84,-6],[120,8],[156,22]] as const){c.beginPath();c.moveTo(100+(x-100)*.4,258);c.quadraticCurveTo(x,190,x+k,88);c.stroke()}flower(c,82,112,24,'#5d74c9','#ffd66b',3);flower(c,140,146,21,'#6f8ade','#ffd66b',3)},
 c=>{leaves(c,'#3f7c58');flower(c,100,142,47,'#d94a68','#ffd25e',8);flower(c,100,142,30,'#ef7f95','#ffd25e',7)},
 c=>{c.strokeStyle='#6b6a3e';c.lineWidth=5;for(let i=0;i<5;i++){const x=34+i*33;c.beginPath();c.moveTo(100,260);c.quadraticCurveTo(x,190,x,86+i%2*22);c.stroke();for(let j=0;j<7;j++){c.fillStyle=j%3?'#b64c7c':'#79984f';c.beginPath();c.ellipse(x+(j%2?8:-8),96+i%2*22+j*15,8,5,j,0,7);c.fill()}}},
 c=>{c.fillStyle='#4b5e58';c.beginPath();c.moveTo(0,280);c.lineTo(0,204);c.quadraticCurveTo(100,128,200,204);c.lineTo(200,280);c.fill();c.strokeStyle='#8c9a72';c.lineWidth=4;for(let i=0;i<9;i++){c.beginPath();c.moveTo(20+i*20,218);c.quadraticCurveTo(24+i*20,176,40+i*18,164);c.stroke()}},
 c=>{leaves(c,'#4b7a4d');flower(c,78,120,34,'#f0b93a','#c97a24',15);flower(c,132,170,30,'#fff1cf','#d99a2e',15)},
 c=>{c.strokeStyle='#6e4632';c.lineWidth=7;c.beginPath();c.moveTo(16,236);c.quadraticCurveTo(90,190,176,92);c.stroke();for(const [x,y,s,k] of [[60,176,27,'#d9532f'],[106,196,24,'#e98634'],[118,128,30,'#c63e2d'],[164,140,24,'#f0a63b'],[158,84,22,'#dc5b2f']] as const)maple(c,x,y,s,k)},
 c=>{c.strokeStyle='#6b523b';c.lineWidth=9;c.beginPath();c.moveTo(100,262);c.lineTo(100,112);c.stroke();for(const [x,y,s] of [[58,178,40],[144,170,38],[100,116,44]] as const){c.fillStyle='#4f7350';c.beginPath();c.moveTo(x,y+s);c.quadraticCurveTo(x-s*1.35,y,x-s*.45,y-s*.6);c.quadraticCurveTo(x,y-s*.9,x+s*.45,y-s*.6);c.quadraticCurveTo(x+s*1.35,y,x,y+s);c.fill()}for(let i=0;i<5;i++){c.fillStyle='#9777b8';c.beginPath();c.ellipse(78+i*11,72-Math.abs(i-2)*-7,6,11,0,0,7);c.fill()}},
 c=>{c.strokeStyle='#6d87a8';c.lineWidth=3;for(let i=0;i<16;i++){const x=i*31%190+8,y=44+i*47%180;c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y+25);c.stroke()}c.strokeStyle='#55734d';c.lineWidth=5;for(const x of [128,150,172]){c.beginPath();c.moveTo(188,36);c.quadraticCurveTo(x,66,x-8,190);c.stroke()}}
]
function flower(c:Ctx,x:number,y:number,r:number,petal:string,heart:string,n=5){
 c.fillStyle=petal;for(let i=0;i<n;i++){c.save();c.translate(x,y);c.rotate(i*2*Math.PI/n);c.beginPath();c.ellipse(0,-r*.58,Math.min(r*.42,3.3*r/n+4),r*.52,0,0,7);c.fill();c.restore()}
 c.fillStyle=heart;c.beginPath();c.arc(x,y,r*.25,0,7);c.fill()
}
function branch(c:Ctx,wood:string,n:number,petal:string,heart:string){
 c.strokeStyle=wood;c.lineCap='round';c.lineWidth=11;c.beginPath();c.moveTo(18,252);c.quadraticCurveTo(66,150,168,98);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(72,176);c.quadraticCurveTo(116,190,162,176);c.stroke()
 for(const [x,y,r] of [[48,186,22],[86,142,26],[132,110,24],[168,92,18],[120,184,24],[166,176,19]] as const)flower(c,x,y,r,petal,heart,n)
}
function leaves(c:Ctx,k:string){c.fillStyle=k;for(const [x,y,a] of [[44,196,-.8],[156,206,.8],[50,92,.7],[152,86,-.7],[100,224,0]] as const){c.beginPath();c.ellipse(x,y,16,40,a,0,7);c.fill()}}
function maple(c:Ctx,x:number,y:number,s:number,k:string){
 c.fillStyle=k;c.beginPath()
 for(let i=0;i<14;i++){const a=-Math.PI/2+i*Math.PI/7,r=i%2?s*.42:s*(i===6||i===8?.6:1);c[i?'lineTo':'moveTo'](x+r*Math.cos(a),y+r*Math.sin(a))}
 c.closePath();c.fill()
}
