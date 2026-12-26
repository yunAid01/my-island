import type {ClubId} from '../../../world/residents/club/people.ts'
import type {Mood,Pen,Sheet} from '../family/ink.ts'

// Each in the pixels of the drawing: 태영 and 범진 share one, 서연 has her own.
const skin='#ffe7b8',tone=0xffe7b8
export const clubSheets:Record<ClubId,Sheet>={
 taeyoung:{cx:592,cy:392,k:.97,turn:.11,head:[.96,1.12],skin,tone},
 beomjin:{cx:1375,cy:424,k:1.02,turn:.07,head:[.92,1.16],skin,tone},
 seoyeon:{cx:676,cy:601,k:.76,turn:0,head:[.96,1.14],skin:'#ffdeb6',tone:0xffdeb6}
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
 // Hearts for a gleam, long lashes, and lips pushed out for a whistle.
 seoyeon(p,mood){
  p.stroke('M465 543Q500 536 566 536M763 530Q830 525 906 529',10)
  p.stroke('M474 588Q520 579 571 581M455 584L458 596M478 588L480 598',7);p.stroke('M732 569Q780 560 838 562L837 578M858 558L856 576M877 556L874 576',7)
  if(mood==='shut')p.stroke('M446 640Q520 664 584 634M708 636Q790 662 904 622',12)
  else{
   p.fill('M437 594L452 604Q500 602 540 594Q575 592 592 606Q580 612 560 608Q500 610 462 620Q446 616 437 594Z');p.fill('M702 601Q720 582 780 574Q850 582 913 573Q908 592 892 594Q830 596 790 592Q740 598 712 608Z')
   p.spot(536,640,45,42,-.3,'#0b0a0c');p.spot(775,634,46,46,0,'#0b0a0c')
   for(const [x,y] of [[553,628],[790,617]] as const)p.fill(`M${x} ${y+12}Q${x-17} ${y} ${x-14} ${y-7}Q${x-8} ${y-15} ${x-1} ${y-5}Q${x+8} ${y-16} ${x+15} ${y-9}Q${x+18} ${y} ${x} ${y+12}Z`,white)
   p.stroke('M465 688L482 674Q510 680 540 680M491 680L492 688',7);p.stroke('M776 680Q820 674 858 656M836 668L846 678M858 658L869 674',7)
  }
  p.stroke('M634 690L615 712L635 722',8);p.spot(498,716,22,14,-.1,'#ff966f');p.spot(851,695,23,13,0,'#ff966f')
  if(mood==='talk'){p.spot(636,797,17,24,0,'#c4505a',8)}else p.stroke('M643 774Q628 774 629 786Q630 796 644 796Q628 798 630 812Q632 824 650 822',7)
 }
}
