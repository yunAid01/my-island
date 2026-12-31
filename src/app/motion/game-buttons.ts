import {touch} from '../../render/hud/key-label.ts'
export const snatchLabel=(label:string)=>(touch?'':'X · ')+label
export function gameButtons(){
 const button=document.createElement('button')
 button.id='petDash';button.hidden=true
 document.getElementById('toyHammer')!.before(button)
 const scoop=document.createElement('button');scoop.id='petScoop';scoop.hidden=true
 document.getElementById('toyHammer')!.before(scoop)
 const lure=document.createElement('button');lure.id='petLure';lure.hidden=true
 document.getElementById('toyHammer')!.before(lure)
 /** X takes the pet, or takes it back: whichever button is up. */
 function key(e:KeyboardEvent){
  if(e.code!=='KeyX'||e.ctrlKey||e.metaKey||e.altKey)return false
  const up=[button,scoop].find(b=>!b.hidden)
  if(!up)return false
  e.preventDefault()
  if(!e.repeat)up.click()
  return true
 }
 return {button,scoop,lure,key}
}
