import type * as T from 'three'
import {speechPlacement,type SpeechPlacement} from '../../speech-placement.ts'
type Talk={head:T.Object3D,root:T.Object3D,name:string,text:string}
let current:Talk|undefined,balloon:(SpeechPlacement&{title:HTMLElement,line:HTMLElement})|undefined
const place=speechPlacement()
export function overhearClub(talk?:Talk){current=talk}
export function drawClubSpeech(camera?:T.Camera,occupied:DOMRect[]=[]){
 if(!camera||!current||!current.root.visible||typeof document==='undefined'||document.querySelector('dialog[open]')){
  if(balloon)balloon.node.hidden=true;return
 }
 if(!balloon){
  const node=document.createElement('div'),title=document.createElement('strong'),line=document.createElement('span')
  node.className='speech resident-speech';node.hidden=true;node.setAttribute('aria-hidden','true');node.dataset.residentChatter='dkrc'
  node.append(title,line);document.getElementById('game')?.append(node);balloon={node,title,line,tail:'',transform:''}
 }
 if(balloon.title.textContent!==current.name)balloon.title.textContent=current.name
 if(balloon.line.textContent!==current.text)balloon.line.textContent=current.text
 place(balloon,current.head,camera,occupied)
}
