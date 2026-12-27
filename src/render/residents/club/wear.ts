import * as T from 'three'
import {skullPower} from '../../folk-rig.ts'
import {skullAt} from '../family/hair.ts'
import type {ClubId} from '../../../world/residents/club/people.ts'

// What the club wears: their shirts' own lettering, and the famous shades.
const letters:Partial<Record<ClubId,readonly [number,string][]>>={
 taeyoung:[[7,'M500 722L504 764M497 722Q540 715 528 745Q522 762 504 764M538 718L540 760M562 716L540 738L566 758M575 712L578 756M573 712Q604 706 598 726Q592 736 578 736L602 754M634 710Q608 712 611 732Q614 748 636 742'],
  [6,'M508 772L510 791L535 789L534 770M508 781L534 779M502 799L542 795M522 797L522 816M562 770L576 768M556 778L586 775M563 787a8 6 0 1 0 16 0a8 6 0 1 0 -16 0M571 793L571 802M556 805L588 801M596 766L598 808M606 770L630 767M620 769Q616 784 605 790M620 776L630 787M638 762L638 792M638 777L646 776M616 802a10 8 0 1 0 20 0a10 8 0 1 0 -20 0']],
 beomjin:[[9,'M1268 788L1272 832M1268 787Q1312 790 1302 815Q1292 832 1272 832M1316 782L1320 830M1346 780L1320 806L1350 828M1360 780L1364 828M1360 780Q1396 776 1390 796Q1384 806 1364 806L1392 826M1432 780Q1402 784 1404 806Q1408 826 1434 820'],
  [6,'M1316 846L1330 844M1306 854L1340 851M1313 864a10 6 0 1 0 20 0a10 6 0 1 0 -20 0M1323 870L1323 880M1306 884L1342 880M1350 842L1352 888M1362 850L1384 848M1374 849Q1370 864 1360 870M1374 856L1386 866M1394 842L1395 872M1395 857L1402 856M1370 880a12 9 0 1 0 24 0a12 9 0 1 0 -24 0']],
 seoyeon:[[2.6,'M749 706L753 718M748 706Q763 703 761 711Q759 717 753 718M766 703L769 715M775 701L767 708L777 713M781 712L778 700Q788 697 786 704L780 706L789 710M798 698Q791 697 791 704Q793 709 799 707']]
}
// Where the middle of the chest falls in the drawing, and how much to enlarge it.
const middles:Partial<Record<ClubId,readonly [number,number,number]>>={taeyoung:[571,763,1.32],beomjin:[1351,834,1.32],seoyeon:[739,726,1.7]}
const bend=(n:number,p:number)=>Math.sign(n)*Math.abs(n)**p
// A sheet wrapped round something round: `at` gives half width and depth.
function wrap(cols:number,rows:number,put:(u:number,v:number)=>readonly [number,number,number]){
 const g=new T.PlaneGeometry(1,1,cols,rows),p=g.getAttribute('position'),uv=g.getAttribute('uv')
 for(let i=0;i<p.count;i++)p.setXYZ(i,...put(uv.getX(i)*2-1,uv.getY(i)*2-1) as [number,number,number])
 g.computeVertexNormals();return g
}
export function lettering(id:ClubId,girth:number){
 const words=letters[id],middle=middles[id];if(typeof document==='undefined'||!words||!middle)return
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const p=canvas.getContext('2d')!,[x,y,big]=middle;p.lineCap=p.lineJoin='round';p.strokeStyle='#fffefa'
 p.translate(128,128);p.scale(big,big);p.translate(-x,-y)
 for(const [w,d] of words){p.lineWidth=w;p.stroke(new Path2D(d))}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const chest=wrap(14,8,(u,v)=>{const h=.655+v*.155,a=u*.83,w=(.24+.035*Math.max(0,v))*girth+.006,d=(.187+.008*Math.abs(v))*girth+.012;return [w*bend(Math.sin(a),.86),h,d*bend(Math.cos(a),.86)]})
 const m=new T.Mesh(chest,new T.MeshStandardMaterial({map,transparent:true,alphaTest:.3,roughness:.95}));m.name='club-letters';return m
}
// Pushed up on the hair, wide enough to be seen from the other end of town.
export function shades(){
 const all=new T.Group(),out=1.27,black=new T.MeshStandardMaterial({color:0x0c0c10,roughness:.16,side:T.DoubleSide}),shine=new T.MeshBasicMaterial({color:0xffffff})
 const at=(a:number,y:number,k=out):[number,number,number]=>{const [w,d]=skullAt(y*.8);return [w*k*bend(Math.sin(a),skullPower),y,d*k*bend(Math.cos(a),skullPower)]}
 const tube=(points:[number,number,number][],r:number,m:T.Material)=>{const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*5,r,8),m);all.add(t)}
 for(const s of [-1,1]){
  // Straight along the top, round below.
  const lens=wrap(18,10,(u,v)=>{const low=Math.sqrt(1-.86*u*u),y=.46+(v<1?(v-1)*.16*low:0);return at(s*.5+u*.41,y,out+.03*(1-u*u))})
  all.add(new T.Mesh(lens,black))
  for(const d of [-.17,.09])tube([-1,0,1].map(j=>at(s*.47+d+j*.07,.32+j*.085,out+.055)),.013,shine)
  tube([1,1.2,1.4,1.6].map((a,i)=>at(s*a,.43-.05*i,out-.02-.045*i)),.028,black)
 }
 tube([-.12,0,.12].map(a=>at(a,.43,out+.01)),.026,black)
 all.name='club-shades';all.traverse(o=>{o.castShadow=true});return all
}

// Eye-line fit: the drawing's two eyes are asymmetrical, but the eyewear
// frame is symmetrical and horizontally level in the moving head's space.
function fittedShades(){
 const frame=new T.Group(),black=new T.MeshStandardMaterial({color:0x0c0c10,roughness:.16,side:T.DoubleSide}),shine=new T.MeshBasicMaterial({color:0xffffff})
 frame.name='club-eye-shades'
 const front=(x:number,y:number,clearance=.052):[number,number,number]=>{
  const [w,d]=skullAt(y),u=T.MathUtils.clamp(Math.abs(x)/w,0,.999)
  return [x,y,d*Math.sqrt(1-u**(2/skullPower))**skullPower+clearance]
 }
 const tube=(points:[number,number,number][],r:number,material:T.Material)=>frame.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),points.length*5,r,8),material))
 for(const s of [-1,1]){
  const lens=new T.Mesh(wrap(20,12,(u,v)=>{
   const x=s*.305+u*.273,low=Math.sqrt(1-.80*u*u),y=.046+(v-1)*.158*low
   return front(x,y,.066+.012*(1-u*u))
  }),black)
  lens.name=s<0?'club-eye-lens-r':'club-eye-lens-l';frame.add(lens)
  // Same bright reflection on both symmetrical lenses; no crooked tilt.
  for(const d of [-.052,.025])tube([-1,0,1].map(n=>front(s*.305+d+n*.014,-.095+n*.064,.087)),.011,shine)
  const end=front(s*.578,.025,.065)
  tube([end,[s*.625,.025,.285],[s*.722,.008,.085],[s*.766,-.085,-.09]],.024,black)
 }
 tube([front(-.041,.024,.073),front(0,.038,.07),front(.041,.024,.073)],.020,black)
 frame.traverse(o=>{o.castShadow=true});return frame
}
// Keep the signature forehead pair intact. Fit a second resting position
// only when running and restore the original model exactly afterwards.
export function runningShades(head:T.Group,show:boolean){
 const glasses=head.getObjectByName('club-shades');if(!glasses)return
 const old=head.getObjectByName('club-eye-shades')
 glasses.visible=!show
 if(!show){if(old)old.visible=false;return}
 const fit=old??fittedShades();if(!old)head.add(fit);fit.visible=true
}
