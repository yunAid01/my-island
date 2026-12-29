import type * as T from 'three'

// Shader patches that read nothing of the one material they sit on: everything
// they use is in the program or shared by all. Only such materials may be drawn
// through one common material. A patch marks itself here when it is made.
const shared=new WeakSet<object>()
export const shareShader=(m:T.Material)=>{shared.add(m.onBeforeCompile)}
export const sharesShader=(m:T.Material)=>!Object.hasOwn(m,'onBeforeCompile')||shared.has(m.onBeforeCompile)
