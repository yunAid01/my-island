import {readFile} from 'node:fs/promises'
// The private game, already compressed when the browser can take it.
export async function gameFile(req,res){
 let code
 if(/\bbr\b/.test(req.headers?.['accept-encoding']??'')){
  code=await readFile(process.cwd()+'/private/game.br').catch(()=>undefined)
  if(code)res.setHeader('Content-Encoding','br')
 }
 code??=await readFile(process.cwd()+'/private/game.txt')
 res.setHeader('Content-Type','text/plain; charset=utf-8')
 res.setHeader('Vary','Accept-Encoding')
 return code
}
