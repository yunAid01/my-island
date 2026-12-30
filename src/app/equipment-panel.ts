export function equipmentPanel(host:HTMLElement,attach:()=>void,openBook:()=>void){
 attach()
 const story=document.createElement('button')
 story.id='openTales'
 story.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true" fill="#fff5ce" stroke="#6b4638" stroke-width="1.6" stroke-linejoin="round"><path d="M2 8Q9 5 16 9Q23 5 30 8V27Q23 24 16 28Q9 24 2 27Z" fill="#e7b66a"/><path d="M4 5Q10 3 16 7Q22 3 28 5V23Q22 21 16 25Q10 21 4 23ZM16 7V25"/><path d="M10 9L11 12L14 13L11 14L10 18L9 14L6 13L9 12Z" fill="#fdb846"/><path d="M19 11H25M19 15H24M19 19H22"/></svg>등불 축제<span>이야기 수첩</span>'
 story.onclick=()=>{host.closest('dialog')?.close();openBook()}
 host.append(story)
}
