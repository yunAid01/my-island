import {add} from '../mail/mail-dom.ts'

export type Cell={text:string,cls?:string,part?:number,formula?:string,run?:(at:DOMRect)=>void}
export type Page={title:string,widths:readonly number[],rows:number,cell:(r:number,c:number)=>Cell|undefined}
const letter=(c:number)=>String.fromCharCode(65+c)
/** Empty columns, enough to reach the edge of a wide screen. */
export const spare=Array<number>(14).fill(76)
const blank:Cell={text:''}

// One table, filled from whichever page is showing. Only cells that changed are
// touched, so a page can be asked again twice a second.
export function grid(root:HTMLElement,picked:(name:string,cell:Cell)=>void){
 const table=add(root,'table'),heads:HTMLElement[]=[],sides:HTMLElement[]=[],cells:HTMLTableCellElement[][]=[]
 table.setAttribute('role','grid')
 let page:Page|undefined,row=0,col=0
 const at=(r=row,c=col)=>page?.cell(r,c)??blank
 function build(){
  table.replaceChildren();heads.length=sides.length=cells.length=0
  const group=add(table,'colgroup'),top=add(add(table,'thead'),'tr')
  add(group,'col').style.width='46px';add(top,'th')
  for(const [c,w] of page!.widths.entries()){add(group,'col').style.width=w+'px';heads.push(add(top,'th','',letter(c)))}
  const body=add(table,'tbody')
  for(let r=0;r<page!.rows;r++){
   const line=add(body,'tr');sides.push(add(line,'th','',String(r+1)))
   cells.push(page!.widths.map((_,c)=>{const td=add(line,'td');td.tabIndex=-1;td.dataset.at=r+'/'+c;return td}))
  }
 }
 function paint(){
  if(!page)return
  if(cells.length!==page.rows||heads.length!==page.widths.length)build()
  cells.forEach((line,r)=>line.forEach((td,c)=>{
   const v=at(r,c),here=r===row&&c===col,cls=(v.cls??'')+(here?' pick':'')
   if(td.textContent!==v.text)td.textContent=v.text
   if(td.className!==cls)td.className=cls
   if(v.part!==undefined)td.style.setProperty('--part',v.part+'%')
  }))
  heads.forEach((h,c)=>h.classList.toggle('on',c===col))
  sides.forEach((h,r)=>h.classList.toggle('on',r===row))
 }
 function select(r:number,c:number){
  if(!page)return
  row=Math.max(0,Math.min(page.rows-1,r));col=Math.max(0,Math.min(page.widths.length-1,c))
  paint();const td=cells[row]![col]!
  td.focus({preventScroll:true});td.scrollIntoView({block:'nearest',inline:'nearest'})
  picked(letter(col)+(row+1),at())
 }
 const run=()=>at().run?.(cells[row]![col]!.getBoundingClientRect())
 table.onclick=e=>{
  const spot=(e.target as HTMLElement).closest('td')?.dataset.at?.split('/').map(Number)
  if(spot){select(spot[0]!,spot[1]!);run()}
 }
 table.onkeydown=e=>{
  const move=({ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],Tab:[0,e.shiftKey?-1:1]} as Record<string,[number,number]>)[e.key]
  if(move){e.preventDefault();select(row+move[0],col+move[1])}
  else if(e.key==='Enter'){e.preventDefault();if(!e.repeat)run()}
 }
 return {
  show(next:Page){page=next;row=col=0;build();select(0,0);root.scrollTo(0,0)},
  paint,select,name:()=>letter(col)+(row+1),current:at,
  box:(r:number,c:number)=>cells[r]?.[c]?.getBoundingClientRect(),
  mark:(r:number,c:number,on:boolean)=>cells[r]?.[c]?.classList.toggle('memo',on)
 }
}
