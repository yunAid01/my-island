const mark='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#fff" stroke="#5b6b80" d="M1.500 2.500h13v11h-13z"/><path stroke="#5b6b80" d="M1.500 6h13M1.500 9.500h13M6 2.500v11M10.500 2.500v11"/></svg>')
/** The browser tab changes with the page: its name, its picture, and back. */
export function tabDisguise(name:string){
 const title=document.title,icons=[...document.querySelectorAll<HTMLLinkElement>('link[rel~=icon]')],sheet=document.createElement('link')
 for(const icon of icons)icon.remove()
 sheet.rel='icon';sheet.href=mark;document.head.append(sheet);document.title=name
 return ()=>{sheet.remove();document.head.append(...icons);document.title=title}
}
