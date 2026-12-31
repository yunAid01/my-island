import {readFile} from 'node:fs/promises'
import {withTabIcon} from '../tab-icon.mjs'
import {partNames,stateNames} from '../../src/world/bug-box/report.js'
// One private file; server/admin/handler.js serves it at /admin.
export async function adminPage(){
 const read=name=>readFile(new URL('../../web/admin/'+name,import.meta.url),'utf8')
 const [page,style,...scripts]=await Promise.all(['admin.html','admin.css','words.js','judge.js','view.js','release.js','cockpit.js','cards.js','bugs.js','data.js','save-view.js','logs.js','backup.js','admin.js'].map(read))
 return (await withTabIcon(page)).replace('/*admin.css*/',()=>style).replace('/*admin.js*/',()=>`const bugParts=${JSON.stringify(partNames)},bugStates=${JSON.stringify(stateNames)}\n`+scripts.join(''))
}
