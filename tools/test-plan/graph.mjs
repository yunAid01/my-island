import {readFileSync,statSync} from 'node:fs'
import {dirname,resolve,relative,isAbsolute} from 'node:path'
import ts from 'typescript'
import {slash} from './discovery.mjs'

const exists=p=>{try{return statSync(p).isFile()}catch{return false}}
const source=p=>/\.(?:[cm]?js|tsx?|jsx)$/.test(p)
const local=s=>s.startsWith('.')||isAbsolute(s)||s.startsWith('file:')
function resolveModule(root,file,spec){
 if(!local(spec))return
 if(!spec.startsWith('.'))return null
 const base=resolve(root,dirname(file),spec)
 const choices=[base,...['.ts','.tsx','.js','.mjs','.cjs','/index.ts','/index.js','/index.mjs'].map(e=>base+e)]
 const found=choices.find(exists)
 if(!found)return null
 const name=slash(relative(root,found))
 return name.startsWith('../')||isAbsolute(name)?null:name
}
export function graphFor(root,files){
 const modules=new Map()
 function scan(file){
  if(modules.has(file))return modules.get(file)
  const node={deps:new Set(),unknown:false,fs:false}
  modules.set(file,node)
  if(!source(file)){node.unknown=true;return node}
  try{
   const ast=ts.createSourceFile(file,readFileSync(resolve(root,file),'utf8'),ts.ScriptTarget.Latest,true)
   if(ast.parseDiagnostics.length)node.unknown=true
   function specifier(value){
    if(!value||!ts.isStringLiteralLike(value)){node.unknown=true;return}
    const spec=value.text
    if(spec==='node:fs'||spec==='fs'||spec==='fs/promises'||spec==='node:fs/promises')node.fs=true
    const path=resolveModule(root,file,spec)
    if(path===null)node.unknown=true
    else if(path)node.deps.add(path)
   }
   function visit(n){
    if(ts.isImportDeclaration(n)||ts.isExportDeclaration(n)&&n.moduleSpecifier)specifier(n.moduleSpecifier)
    else if(ts.isImportEqualsDeclaration(n)&&ts.isExternalModuleReference(n.moduleReference))specifier(n.moduleReference.expression)
    else if(ts.isImportTypeNode(n)&&ts.isLiteralTypeNode(n.argument))specifier(n.argument.literal)
    else if(ts.isCallExpression(n)&&(n.expression.kind===ts.SyntaxKind.ImportKeyword||ts.isIdentifier(n.expression)&&n.expression.text==='require'))specifier(n.arguments[0])
    ts.forEachChild(n,visit)
   }
   visit(ast)
  }catch{node.unknown=true}
  return node
 }
 function closure(file){
  const deps=new Set(),stack=[file]
  let unknown=false,fs=false
  while(stack.length){
   const p=stack.pop();if(deps.has(p))continue
   deps.add(p);const n=scan(p)
   unknown ||= n.unknown;fs ||= n.fs
   stack.push(...n.deps)
  }
  return {file,deps,unknown,fs}
 }
 return files.map(closure)
}
