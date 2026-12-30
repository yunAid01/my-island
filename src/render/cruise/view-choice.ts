import {touch} from '../hud/key-label.ts'

/** The button aboard that swaps between looking at the island and seeing the
 *  ship from outside. The choice is kept for the next ride. */
export function viewChoice(){
 let outside=false,button:HTMLButtonElement|undefined
 const paint=()=>{if(button)button.textContent=(touch?'':'V · ')+(outside?'우리 섬 바라보기':'배 밖에서 보기')}
 function make(){
  const b=document.createElement('button');b.type='button';b.id='cruiseView';b.setAttribute('aria-keyshortcuts','V')
  b.onclick=()=>{outside=!outside;paint()}
  document.querySelector('.fieldActions')?.append(b);button=b;paint();return b
 }
 return {outside:()=>outside,
  show(aboard:boolean){
   if(!aboard&&!button)return
   const b=button??make();if(b.hidden===aboard)b.hidden=!aboard
  }
 }
}
