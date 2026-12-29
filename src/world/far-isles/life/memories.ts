// Places of 단국섬 where a memory waits. Finding one adds a card to the album.
export type Memory={id:string,name:string,at:readonly [number,number],title:string,text:string,thing:'cap'|'bench'|'book'|'camera'|'umbrella'|'guitar'|'ticket'|'shoes'}
export const memories:readonly Memory[]=[
 {id:'gate',name:'정문',at:[-228,366],thing:'camera',title:'첫 등교',text:'지도를 거꾸로 들고도 맞게 가고 있다고 우기던 첫날. 정문 앞에서 찍은 사진은 전부 눈을 감고 있다.'},
 {id:'fountain',name:'분수광장',at:[-178,262],thing:'umbrella',title:'갑자기 내린 비',text:'우산 하나에 셋이 들어가 분수광장을 뛰었다. 분수에 젖었는지 비에 젖었는지 아무도 몰랐다.'},
 {id:'library',name:'도서관',at:[-52,122],thing:'book',title:'시험 전날 도서관',text:'공부하러 가서 자리만 맡아 두고, 매점에서 두 시간을 이야기했다. 그날 이야기는 아직도 기억난다.'},
 {id:'stage',name:'노천마당',at:[-84,-22],thing:'guitar',title:'축제의 밤',text:'노래가 끝나도 아무도 일어나지 않았다. 앞줄에서 목이 쉬도록 따라 부른 사람은 아마 우리였을 것이다.'},
 {id:'bear',name:'곰상',at:[58,16],thing:'cap',title:'곰상 앞 약속',text:'몇 시에 어디서 볼까 하면 늘 곰상 앞이었다. 약속에 늦은 사람은 곰에게 먼저 사과했다.'},
 {id:'bench',name:'폭포공원',at:[206,70],thing:'bench',title:'공강의 낮잠',text:'물소리를 들으며 십 분만 눕기로 했다. 눈을 떴을 때는 다음 수업도 끝나 있었다.'},
 {id:'field',name:'대운동장',at:[396,46],thing:'shoes',title:'마지막 한 바퀴',text:'그만 뛰자고 하면서도 아무도 멈추지 않았다. 해가 지는 트랙에서 발소리가 하나로 맞던 저녁.'},
 {id:'hall',name:'콘서트홀',at:[134,-64],thing:'ticket',title:'졸업식 날',text:'학사모를 던지고 나서야 끝이라는 걸 알았다. 그래도 또 만나자는 말은 정말로 지켜졌다.'}
]
export const memoryMiles=40, albumMiles=400
