import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {dirname,isAbsolute,relative,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import ts from 'typescript'

const root=fileURLToPath(new URL('../src/world/',import.meta.url))
const globals=new Set(['document','window','localStorage','sessionStorage','navigator','XMLHttpRequest','fetch','HTMLElement','HTMLCanvasElement','WebGLRenderingContext'])
function* sources(path){
 for(const entry of readdirSync(path,{withFileTypes:true})){
  const file=resolve(path,entry.name)
  if(entry.isDirectory())yield* sources(file)
  else if(/\.(ts|js|mjs|cjs)$/.test(entry.name))yield file
 }
}
function inside(path){
 const rel=relative(root,path)
 return !isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)
}
test('world game rules do not import render, server, third-party or browser dependencies',()=>{
 const violations=[]
 for(const file of sources(root)){
  const text=readFileSync(file,'utf8'),name=relative(root,file)
  for(const item of ts.preProcessFile(text,true,true).importedFiles){
   const spec=item.fileName
   if(!spec.startsWith('.')||!inside(resolve(dirname(file),spec)))violations.push(name+' imports '+spec)
  }
  const source=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true)
  function visit(node){
   if(ts.isIdentifier(node)&&globals.has(node.text)){
    const where=source.getLineAndCharacterOfPosition(node.getStart(source))
    violations.push(name+':'+(where.line+1)+' references '+node.text)
   }
   if(ts.isCallExpression(node)&&(node.expression.kind===ts.SyntaxKind.ImportKeyword||ts.isIdentifier(node.expression)&&node.expression.text==='require')){
    const spec=node.arguments[0]
    if(!spec||!ts.isStringLiteralLike(spec)||!spec.text.startsWith('.')||!inside(resolve(dirname(file),spec.text)))violations.push(name+' has non-world or dynamic import')
   }
   ts.forEachChild(node,visit)
  }
  visit(source)
 }
 assert.deepEqual(violations,[],'Keep game rules independent of rendering, I/O and browser state')
})
