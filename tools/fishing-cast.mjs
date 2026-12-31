// The fish is settled as the line goes out: fix the roll for that one press, so the
// check meets a rare fish (short plunge, more feints) or an everyday one.
export const castFor=(page,roll)=>page.evaluate(roll=>{
 const random=Math.random;Math.random=()=>roll
 try{document.querySelector('#fish').click()}finally{Math.random=random}
},roll)
export const rareRoll=.03,plainRoll=.9
/** Presses on the very frame the float goes under, as a slow software renderer is
 *  later than a player would be. Answers the hint that follows. */
export const landOnPlunge=page=>page.evaluate(()=>new Promise((done,fail)=>{
 const button=document.querySelector('#fish'),from=performance.now()
 ;(function look(){
  if(button.classList.contains('bite')){button.click();return done(document.querySelector('#hookHint').textContent)}
  if(performance.now()-from>18000)return fail(Error('the float never went under'))
  requestAnimationFrame(look)
 })()
}))
