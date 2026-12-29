export function gameButtons(){
 const button=document.createElement('button')
 button.id='petDash';button.hidden=true
 document.getElementById('toyHammer')!.before(button)
 const scoop=document.createElement('button');scoop.id='petScoop';scoop.hidden=true
 document.getElementById('toyHammer')!.before(scoop)
 const lure=document.createElement('button');lure.id='petLure';lure.hidden=true
 document.getElementById('toyHammer')!.before(lure)
 return {button,scoop,lure}
}
