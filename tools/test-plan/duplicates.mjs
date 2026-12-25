import ts from 'typescript'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {discoverTests} from './discovery.mjs'

/** Candidate audit only: same callbacks can depend on different fixtures or imports. */
export function duplicateCases(root){
 const groups=new Map(),printer=ts.createPrinter({removeComments:true})
 const files=discoverTests(root)
 for(const file of files){
  const sf=ts.createSourceFile(file,readFileSync(resolve(root,file),'utf8'),ts.ScriptTarget.Latest,true)
  function walk(node){
   if(ts.isCallExpression(node)&&ts.isIdentifier(node.expression)&&['test','it'].includes(node.expression.text)&&node.arguments.length>=2&&ts.isStringLiteralLike(node.arguments[0])){
    const name=node.arguments[0].text,fn=node.arguments.at(-1)
    if(ts.isArrowFunction(fn)||ts.isFunctionExpression(fn)){
     const opts=node.arguments.slice(1,-1).map(x=>printer.printNode(ts.EmitHint.Unspecified,x,sf)).join(' ')
     const hash=createHash('sha256').update(opts+'\n'+printer.printNode(ts.EmitHint.Unspecified,fn,sf)).digest('hex')
     const arr=groups.get(hash)??[]
     arr.push({file,name,line:sf.getLineAndCharacterOfPosition(node.getStart(sf)).line+1});groups.set(hash,arr)
    }
   }
   ts.forEachChild(node,walk)
  }
  walk(sf)
 }
 return {files:files.length,staticCases:[...groups.values()].reduce((n,a)=>n+a.length,0),groups:[...groups.values()].filter(a=>a.length>1)}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=duplicateCases(fileURLToPath(new URL('../../',import.meta.url)))
 console.log('Static callback audit: '+result.staticCases+' cases / '+result.files+' files; '+result.groups.length+' matching callback groups.')
 for(const group of result.groups)console.log(group.map(c=>c.file+':'+c.line+' '+c.name).join(' | '))
 console.log('Review fixture and contract coverage manually. Parameterized/generated cases and semantic equivalence are not inferred; no tests are deleted.')
}
