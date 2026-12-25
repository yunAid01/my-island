// Long pages are read by scrolling: titles stand in order and each entry rises
// into place as it comes into view. Nothing is folded away behind a toggle.
const css=`
.rise{opacity:0;transform:translateY(22px) scale(.985)}
.rise.risen{opacity:1;transform:none;transition:opacity .34s ease-out,transform .42s cubic-bezier(.2,1.25,.4,1)}
@media(prefers-reduced-motion:reduce){.rise,.rise.risen{opacity:1;transform:none;transition:none}}
@media print{.rise{opacity:1;transform:none}}
`
let styled=false
export function riseOnScroll(root:HTMLElement,items:Iterable<Element>){
 if(typeof IntersectionObserver==='undefined')return ()=>{}
 if(!styled){styled=true;const s=document.createElement('style');s.textContent=css;document.head.append(s)}
 const eye=new IntersectionObserver(list=>{
  let n=0
  for(const e of list)if(e.isIntersecting){
   const item=e.target as HTMLElement
   item.style.transitionDelay=Math.min(n++,5)*45+'ms';item.classList.add('risen');eye.unobserve(item)
  }
 },{root,rootMargin:'0px 0px -5% 0px'})
 for(const item of items){item.classList.add('rise');eye.observe(item)}
 return ()=>eye.disconnect()
}
