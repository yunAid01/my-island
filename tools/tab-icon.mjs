import {readFile} from 'node:fs/promises'
// 박꾸익's face from references/characters/kkuik-sheet.webp, redrawn for a 16 px tab.
// It travels inside each page: /admin only allows data: pictures.
export async function withTabIcon(page){
 const icon=await readFile(new URL('../web/icon.svg',import.meta.url))
 return page.replace('href="icon.svg"',()=>'href="data:image/svg+xml;base64,'+icon.toString('base64')+'"')
}
