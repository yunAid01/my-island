import type {ClubId} from '../../../world/residents/club/people.ts'
import type {Mood,Pen,Sheet} from '../family/ink.ts'

// Each in the pixels of the drawing: 태영 and 범진 share one, 서연 has her own.
const skin='#ffe7b8',tone=0xffe7b8
export const clubSheets:Record<ClubId,Sheet>={
 taeyoung:{cx:592,cy:392,k:.97,turn:.11,head:[.96,1.12],skin,tone},
 beomjin:{cx:1375,cy:424,k:1.02,turn:.07,head:[.92,1.16],skin,tone},
 seoyeon:{cx:463,cy:545,k:.98,turn:.18,head:[.97,1.12],skin:'#ffedcf',tone:0xffedcf}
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
 // Hearts on her cheeks, two lashes an eye and a wide open smile.
 seoyeon(p,mood){
  p.stroke('M262 497Q298 468 330 474Q352 478 370 490M512 463Q556 420 628 421',10)
  if(mood==='shut')p.stroke('M240 588Q316 622 384 572M510 546Q586 566 644 512',13)
  else{
   p.stroke('M235 575Q262 542 310 528Q350 524 388 538M506 522Q545 490 590 484Q620 481 644 483',11)
   p.stroke('M252 527L262 552M286 513L292 540M248 541L300 527M580 458L588 488M614 452L618 482M555 475L628 466',8)
   p.spot(322,580,48,34,-.17,'#0b0a0c');p.spot(577,528,50,41,-.12,'#0b0a0c')
   p.stroke('M308 577Q325 563 356 563M562 539Q585 524 616 525',9,white)
   p.stroke('M270 616L300 611M284 632L344 622M608 556L642 547M566 585Q610 586 642 572',8)
  }
  p.stroke('M453 627Q446 641 463 650',9)
  p.fill('M288 697Q250 690 248 668Q252 652 268 655Q280 658 284 662Q292 642 308 643Q322 650 314 672Q306 692 288 697Z','#ff9c9f');p.fill('M638 648Q604 632 604 612Q608 598 622 600Q636 602 640 608Q648 592 664 593Q680 600 670 622Q658 642 638 648Z','#ff9c9f')
  const d=mood==='talk'?'M432 687Q478 672 525 674Q534 738 516 764Q488 782 458 768Q434 738 432 687Z':'M432 687Q478 672 525 674Q530 716 515 735Q490 750 462 742Q436 724 432 687Z'
  p.fill(d,'#ff9c9f');p.stroke(d+'M422 688L434 686',10);if(mood!=='talk')p.stroke('M474 763L508 755',9)
 }
}
