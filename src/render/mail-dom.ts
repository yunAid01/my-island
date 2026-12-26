export function add<K extends keyof HTMLElementTagNameMap>(root:HTMLElement,tag:K,cls='',label=''){
 const node=document.createElement(tag)
 node.className=cls
 node.textContent=label
 root.append(node)
 return node
}
export function button(root:HTMLElement,label:string,run:()=>void,cls=''){
 const btn=add(root,'button',cls,label)
 btn.type='button'
 btn.onclick=run
 return btn
}

