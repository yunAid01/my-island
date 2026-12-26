import * as T from 'three'
import {skullPower} from '../../folk-rig.ts'
import {skullAt} from '../family/hair.ts'
import type {ClubId} from '../../../world/residents/club/people.ts'

// What the club wears: their shirts' own lettering, and the famous shades.
const letters:Record<ClubId,readonly [number,string][]>={
 taeyoung:[[7,'M500 722L504 764M497 722Q540 715 528 745Q522 762 504 764M538 718L540 760M562 716L540 738L566 758M575 712L578 756M573 712Q604 706 598 726Q592 736 578 736L602 754M634 710Q608 712 611 732Q614 748 636 742'],
  [6,'M508 772L510 791L535 789L534 770M508 781L534 779M502 799L542 795M522 797L522 816M562 770L576 768M556 778L586 775M563 787a8 6 0 1 0 16 0a8 6 0 1 0 -16 0M571 793L571 802M556 805L588 801M596 766L598 808M606 770L630 767M620 769Q616 784 605 790M620 776L630 787M638 762L638 792M638 777L646 776M616 802a10 8 0 1 0 20 0a10 8 0 1 0 -20 0']],
 beomjin:[[9,'M1268 788L1272 832M1268 787Q1312 790 1302 815Q1292 832 1272 832M1316 782L1320 830M1346 780L1320 806L1350 828M1360 780L1364 828M1360 780Q1396 776 1390 796Q1384 806 1364 806L1392 826M1432 780Q1402 784 1404 806Q1408 826 1434 820'],
  [6,'M1316 846L1330 844M1306 854L1340 851M1313 864a10 6 0 1 0 20 0a10 6 0 1 0 -20 0M1323 870L1323 880M1306 884L1342 880M1350 842L1352 888M1362 850L1384 848M1374 849Q1370 864 1360 870M1374 856L1386 866M1394 842L1395 872M1395 857L1402 856M1370 880a12 9 0 1 0 24 0a12 9 0 1 0 -24 0']],
 seoyeon:[[5,'M703 1000L706 1027M702 1000Q722 1006 716 1020Q712 1027 706 1027M725 1002L727 1027M738 1000L726 1015L741 1026M746 1001L748 1026M746 1001Q760 997 758 1008Q754 1015 748 1014L761 1025M774 998Q764 1000 764 1012Q766 1026 776 1024']]
}
const middles:Record<ClubId,readonly [number,number]>={taeyoung:[571,763],beomjin:[1351,834],seoyeon:[690,1045]}
const bend=(n:number,p:number)=>Math.sign(n)*Math.abs(n)**p
// A sheet wrapped round something round: `at` gives half width and depth.
function wrap(cols:number,rows:number,put:(u:number,v:number)=>readonly [number,number,number]){
 const g=new T.PlaneGeometry(1,1,cols,rows),p=g.getAttribute('position'),uv=g.getAttribute('uv')
 for(let i=0;i<p.count;i++)p.setXYZ(i,...put(uv.getX(i)*2-1,uv.getY(i)*2-1) as [number,number,number])
 g.computeVertexNormals();return g
}
export function lettering(id:ClubId,girth:number){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const p=canvas.getContext('2d')!,[x,y]=middles[id];p.lineCap=p.lineJoin='round';p.strokeStyle='#fffefa'
 p.translate(128,128);p.scale(1.32,1.32);p.translate(-x,-y)
 for(const [w,d] of letters[id]){p.lineWidth=w;p.stroke(new Path2D(d))}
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
