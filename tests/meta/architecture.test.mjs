import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {dirname,isAbsolute,relative,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import ts from 'typescript'

const root=fileURLToPath(new URL('../../src/world/',import.meta.url))
const globals=new Set(['document','window','localStorage','sessionStorage','navigator','XMLHttpRequest','fetch','HTMLElement','HTMLCanvasElement','WebGLRenderingContext','globalThis'])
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
// Ignore labels and statically named members; only value/type references to the
// forbidden identifiers are relevant. Shorthand properties are real reads.
// Direct globalThis is forbidden in world rules: this also catches element
// access and destructuring without an expanding list of syntactic loopholes.
function isMemberName(node){
 const parent=node.parent
 if(!parent)return false
 if(ts.isPropertyAccessExpression(parent)&&parent.name===node)return true
 if(ts.isQualifiedName(parent)&&parent.right===node)return true
 if((ts.isPropertyAssignment(parent)||ts.isPropertySignature(parent)||ts.isPropertyDeclaration(parent)
  ||ts.isMethodDeclaration(parent)||ts.isMethodSignature(parent)
  ||ts.isGetAccessorDeclaration(parent)||ts.isSetAccessorDeclaration(parent)
  ||ts.isEnumMember(parent))&&parent.name===node)return true
 if(ts.isBindingElement(parent)&&parent.propertyName===node)return true
 if((ts.isLabeledStatement(parent)||ts.isBreakOrContinueStatement(parent))&&parent.label===node)return true
 return false
}
function globalReferences(source){
 const found=[]
 function visit(node){
  if(ts.isIdentifier(node)&&globals.has(node.text)&&!isMemberName(node)){
   const where=source.getLineAndCharacterOfPosition(node.getStart(source))
   found.push({line:where.line+1,name:node.text})
  }
  ts.forEachChild(node,visit)
 }
 visit(source)
 return found
}
test('architecture check allows named members but rejects real globals and globalThis indirection',()=>{
 const check=code=>globalReferences(ts.createSourceFile('sample.ts',code,ts.ScriptTarget.Latest,true)).map(x=>x.name)
 assert.deepEqual(check('obj.window; ({document: 1}); interface Port { fetch(): void }; const {document: local}=obj;'),[])
 for(const code of ['window;','({window});','fetch("/url");','globalThis.window;',"globalThis['fetch'];",'const {fetch: alias}=globalThis;','globalThis[dynamicKey];'])
  assert.ok(check(code).length>0,code)
 assert.deepEqual(check('const obj={globalThis: 1}; obj.globalThis'),[])
})
test('world game rules do not import render, server, third-party or browser dependencies',()=>{
 const violations=[]
 for(const file of sources(root)){
  const text=readFileSync(file,'utf8'),name=relative(root,file)
  for(const item of ts.preProcessFile(text,true,true).importedFiles){
   const spec=item.fileName
   if(!spec.startsWith('.')||!inside(resolve(dirname(file),spec)))violations.push(name+' imports '+spec)
  }
  const source=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true)
  for(const ref of globalReferences(source))violations.push(name+':'+ref.line+' references '+ref.name)
  function visit(node){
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

test('refactored domain modules stay readable and original coordinators cannot regrow',()=>{
 const project=fileURLToPath(new URL('../../',import.meta.url))
 const budgets={'src/main.ts':710,'src/render/theme-park/theme-park.ts':620,'src/render/workshop/workshop.ts':610,
  'src/render/isle-map.ts':12,'src/render/player-clothes.ts':12}
 const size=file=>readFileSync(file,'utf8').trimEnd().split(/\r?\n/).length
 for(const [file,maximum] of Object.entries(budgets))assert.ok(size(resolve(project,file))<=maximum,file+' exceeded its refactor budget; split responsibilities')
 for(const domain of ['src/app','src/render/isle-map','src/render/voyage-vistas','src/render/player-clothes','src/render/theme-park','src/render/workshop']){
  for(const file of sources(resolve(project,domain)))if(!(relative(project,file) in budgets))assert.ok(size(file)<=350,relative(project,file)+' exceeds modular source budget')
 }
})

test('new files go into a domain folder, not loose into src/render or src/world',()=>{
 const loose=area=>readdirSync(new URL('../../src/'+area+'/',import.meta.url),{withFileTypes:true}).filter(e=>e.isFile()&&/\.(ts|js)$/.test(e.name)&&!e.name.endsWith('.d.ts')).map(e=>e.name)
 assert.ok(loose('render').length<=4,'src/render: '+loose('render').join(' '))
 assert.ok(loose('world').length<=5,'src/world: '+loose('world').join(' '))
})
