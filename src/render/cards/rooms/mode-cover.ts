import type {OnlineMode} from '../../../world/cards/rooms/private-game.ts'
import {cardPicture,cell,type Deck} from '../art/card-atlas.ts'

// A little fan of the real cards of each game for its tile in the lobby.
const fans:Record<OnlineMode,readonly [Deck,...string[]]>={
 one:['boksul','D7','H7','J14'],hula:['boksul','S5','S6','S7'],doubt:['boksul','','H11','S12'],poker:['boksul','D1','S13','C12'],blackjack:['boksul','H1','S11'],
 joker:['boksul','','','J0'],matgo:['hwatu','0','8','28'],gostop:['hwatu','40','44','4'],gems:['gem2','43','71','86']}
export function modeCover(mode:OnlineMode){
 const [deck,...faces]=fans[mode],c=document.createElement('canvas'),k=.62,w=cell.w*k,h=cell.h*k;c.width=260;c.height=190;c.setAttribute('aria-hidden','true')
 void Promise.all(faces.map(f=>cardPicture(deck,f||undefined))).then(cards=>{
  const x=c.getContext('2d')!
  cards.forEach((card,i)=>{
   const u=i-(cards.length-1)/2;x.save();x.translate(130+u*52,102+Math.abs(u)*7);x.rotate(u*.17)
   x.shadowColor='#3b201055';x.shadowBlur=7;x.shadowOffsetY=3;x.fillStyle='#fff8e8';x.beginPath();x.roundRect(-w/2,-h/2,w,h,9);x.fill();x.shadowColor='transparent';x.clip();x.drawImage(card,-w/2,-h/2,w,h);x.restore()
  })
 })
 return c
}
