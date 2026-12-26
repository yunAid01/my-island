import type {ClubId} from '../../../world/residents/club/people.ts'
import type {Mood,Pen,Sheet} from '../family/ink.ts'

// Each in the pixels of the drawing: 태영 and 범진 share one, 서연 has her own.
const skin='#ffe7b8',tone=0xffe7b8
export const clubSheets:Record<ClubId,Sheet>={
 taeyoung:{cx:592,cy:392,k:.97,turn:.11,head:[.96,1.12],skin,tone},
 beomjin:{cx:1375,cy:424,k:1.02,turn:.07,head:[.92,1.16],skin,tone},
 seoyeon:{cx:726,cy:478,k:1.12,turn:.2,head:[1,1.1],skin:'#ffeac4',tone:0xffeac4}
}
const white='#fffefa'
export const clubFaces:Record<ClubId,(p:Pen,mood:Mood)=>void>={
 // Always pleasantly half asleep.
 taeyoung(p,mood){
  p.spot(408,381,43,15,-.15,'#0b0a0c');p.spot(653,344,43,15,-.15,'#0b0a0c')
  if(mood==='shut')p.stroke('M362 462Q414 470 462 434M600 424Q656 442 716 424',13)
  else{p.stroke('M362 456L456 426M366 466L462 434M372 472L450 446',10);p.stroke('M606 402L708 410M600 414L716 420M600 428L710 434',10)}
  p.stroke('M502 478Q528 512 560 468',9)
  p.spot(392,489,23,10,-.12,'#ff7587');p.spot(702,460,27,11,-.14,'#ff7587')
  if(mood==='talk'){const d='M480 552Q545 560 622 526Q612 598 552 598Q492 596 480 552Z';p.fill(d,'#c4505a');p.stroke(d,10)}
  else p.stroke('M468 555Q500 577 545 543Q592 560 630 526',10)
 },
 // The chairman smiles with one side of his mouth.
 beomjin(p,mood){
  p.fill('M1172 394Q1214 398 1244 438Q1206 430 1176 408Z');p.fill('M1402 384Q1360 392 1342 430Q1384 422 1404 398Z')
  p.stroke('M1174 398L1240 434M1348 426L1398 392',11)
  if(mood==='shut')p.stroke('M1164 470Q1200 496 1236 484M1364 470Q1398 474 1426 446',11)
  else{
   p.stroke('M1162 456Q1205 454 1234 480M1362 473Q1385 446 1424 436',10)
   p.spot(1215,489,18,17,0,'#0b0a0c');p.spot(1406,461,17,20,0,'#0b0a0c');p.spot(1215,487,6,8,0,white);p.spot(1406,460,6,9,0,white)
  }
  p.stroke('M1291 550Q1300 520 1328 542',9)
  p.spot(1178,524,19,9,-.1,'#f7bde2');p.spot(1491,495,17,9,-.1,'#f7bde2')
  const d=mood==='talk'?'M1318 590Q1396 588 1446 520Q1462 640 1384 642Q1330 636 1318 590Z':'M1324 599Q1392 584 1443 524Q1448 600 1386 611Q1348 616 1324 599Z'
  p.fill(d,'#f9bdd8');p.stroke(d,10);p.stroke('M1298 600L1330 600',10)
 },
 // Round shining eyes, fanned lashes and the widest smile in the club.
 seoyeon(p,mood){
  p.stroke('M560 430Q592 414 642 411M716 401Q752 382 814 370',8)
  if(mood==='shut')p.stroke('M584 486Q620 512 656 484M744 452Q784 474 826 440',10)
  else{
   p.stroke('M604 449Q620 446 640 447M746 424Q762 404 794 410',7)
   p.stroke('M566 489L588 489M571 472L590 482M581 459L596 472M596 449L606 464M786 402L787 418M800 402L799 418M819 405L812 424M824 432Q832 440 837 431',7)
   p.spot(620,492,38,34,-.15,'#0b0a0c');p.spot(783,453,42,36,-.1,'#0b0a0c')
   p.spot(622,488,12,9,-.2,white);p.spot(786,455,12,11,-.4,white)
  }
  p.stroke('M704 508Q700 520 700 528Q706 532 714 527',8)
  p.spot(604,538,24,13,-.12,'#ffa793');p.spot(838,491,30,15,-.1,'#ffa793')
  p.spot(718,541,20,7,-.15,'#ffa793');p.spot(742,621,25,9,-.12,'#ffa793')
  const low=mood==='talk'?16:0,d=`M662 563Q728 548 788 531Q800 552 ${786+low/4} ${588+low}Q770 ${612+low} 722 ${616+low}Q676 ${612+low} 662 563Z`
  p.fill(d,'#ffb3d1');p.fill('M664 562Q728 548 787 533L789 543Q728 560 668 573Z',white);p.stroke('M668 573Q728 560 789 544',6);p.stroke(d,9)
 }
}
