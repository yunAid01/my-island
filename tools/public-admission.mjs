import {readFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'

// The web host serves this directory publicly; no copied bundle/assets may hide here.
// Reject stale output rather than deleting unknown files or silently publishing them.
export async function verifyPublicAdmission(directory,bundle,parts=[]){
 const entries=await readdir(directory,{withFileTypes:true})
 if(entries.length!==1||entries[0].name!=='index.html'||!entries[0].isFile())
  throw new Error('Public output must contain only the regular admission index.html. Inspect unexpected files before rebuilding.')
 const page=await readFile(join(directory,'index.html'))
 if(!page.includes('id="pass"')||!page.includes("fetch('/api/game'")||page.includes(bundle)||
  // A bundle sent in parts must not leak through any single part either.
  parts.some(part=>page.includes(part)))
  throw new Error('Public admission page is missing its protected entry path or contains the private bundle.')
}