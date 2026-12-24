// The machine-readable summary event avoids parsing Node's human spec output.
export default async function* summary(source){
 for await(const {type,data} of source){
  if(type==='test:fail'){
   yield `FAIL ${data.file??''}:${data.line??''} ${data.name}\n`
  }
  if(type==='test:summary'&&!data.file){
   const c=data.counts
   yield `tests=${c.tests} pass=${c.passed} fail=${c.failed} skip=${c.skipped} cancelled=${c.cancelled} todo=${c.todo} success=${data.success}\n`
  }
 }
}