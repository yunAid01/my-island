type Choice={key:string,text:string,note:string,run?:()=>void,main?:boolean}
const css=`
#treeTalk{width:min(480px,94vw);margin:auto auto max(4dvh,env(safe-area-inset-bottom));padding:22px 34px 26px;overflow:visible}
#treeTalk p{margin:12px 0 14px;font-size:17px;font-weight:800;line-height:1.55;word-break:keep-all}
#treeTalk .tree-options{display:grid;gap:8px}
#treeTalk .tree-options button{display:flex;align-items:baseline;justify-content:space-between;gap:12px;min-height:48px;padding:11px 18px;border-radius:24px;background:#ffdf93;color:#5b3a2b;font-weight:800;text-align:left}
#treeTalk .tree-options button.main{background:#167463;color:#fff}
#treeTalk .tree-options button:disabled{background:#e8dcc0;color:#8a7560}
#treeTalk .tree-options small{font-weight:700;opacity:.86;text-align:right}
`
// One small talk box beside a fruit tree: pick only the fruit, or fell the tree.
export function treeChoice(reset:()=>void){
 const dialog=document.createElement('dialog')
 dialog.id='treeTalk';dialog.setAttribute('aria-labelledby','treeName')
 dialog.innerHTML='<style>'+css+'</style><div><b id="treeName"></b></div><p></p><div class="tree-options"></div>'
 document.body.append(dialog)
 const list=dialog.querySelector<HTMLElement>('.tree-options')!
 const close=()=>{dialog.close();reset()}
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('cancel',reset)
 return {
  open:()=>dialog.open,
  show(name:string,text:string,choices:Choice[]){
   if(dialog.open)return
   reset()
   dialog.querySelector('#treeName')!.textContent=name
   dialog.querySelector('p')!.textContent=text
   list.replaceChildren(...[...choices,{key:'leave',text:'그냥 둘래',note:'',run:()=>{}} as Choice].map(({key,text,note,run,main})=>{
    const b=document.createElement('button'),small=document.createElement('small')
    b.type='button';b.dataset.tree=key
    b.append(text);small.textContent=note;if(note)b.append(small)
    if(main)b.className='main'
    b.disabled=!run;b.onclick=()=>{close();run?.()}
    return b
   }))
   dialog.showModal()
  }
 }
}
