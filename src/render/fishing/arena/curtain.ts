// The splash of colour between the island and the tug-of-war. It covers the
// screen for a blink, so the change of place reads as one quick cut.
const css=`
.fish-curtain{position:absolute;inset:0;z-index:21;overflow:hidden;pointer-events:none}
.fish-curtain i{position:absolute;inset:-12% -40%;transform:skewX(-14deg);animation:fishSweep .5s cubic-bezier(.6,0,.8,.4) .1s both}
.fish-curtain i:nth-child(1){background:#fffbea;animation-delay:.2s}
.fish-curtain i:nth-child(2){background:#2f9db4;animation-delay:.1s}
.fish-curtain.back i{animation-name:fishReturn}
.fish-curtain b{position:absolute;left:0;right:0;top:44%;text-align:center;font-weight:900;font-size:clamp(58px,12vw,118px);line-height:1;color:#fff;-webkit-text-stroke:14px #17606e;paint-order:stroke fill;animation:fishWord .85s ease-out both}
.fish-curtain b.won,.fish-curtain b.lost{top:17%;font-size:clamp(46px,8vw,84px);animation:fishVerdict 1.7s ease-out .15s both}
.fish-curtain b.won{color:#fff4b8;-webkit-text-stroke-color:#b4700f}
.fish-curtain b.lost{-webkit-text-stroke-color:#57606b}
@keyframes fishSweep{to{transform:translateX(-150%) skewX(-14deg)}}
@keyframes fishReturn{to{transform:translateX(150%) skewX(-14deg)}}
@keyframes fishWord{0%{transform:scale(.3) rotate(-8deg);opacity:0}22%{transform:scale(1.18) rotate(-4deg);opacity:1}40%,75%{transform:scale(1) rotate(-4deg);opacity:1}to{transform:scale(1.5) rotate(-4deg);opacity:0}}
@keyframes fishVerdict{0%{transform:scale(.4);opacity:0}16%{transform:scale(1.15);opacity:1}28%,82%{transform:scale(1);opacity:1}to{transform:translateY(-18px);opacity:0}}
@media(prefers-reduced-motion:reduce){.fish-curtain i{display:none}.fish-curtain b{animation-name:fishStill!important}@keyframes fishStill{0%,85%{opacity:1}to{opacity:0}}}
`
export function curtain(host:HTMLElement){
 const style=document.createElement('style'),root=document.createElement('div')
 style.textContent=css;root.className='fish-curtain';root.setAttribute('role','status')
 host.append(style,root)
 let clear=0
 function play(cover:boolean,back:boolean,word='',tone=''){
  root.classList.toggle('back',back)
  root.innerHTML=(cover?'<i></i><i></i>':'')+(word?`<b class="${tone}">${word}</b>`:'')
  clearTimeout(clear);clear=window.setTimeout(()=>root.replaceChildren(),2000)
 }
 return {
  strike:()=>play(true,false,'왔다!'),
  verdict:(won:boolean,cover:boolean)=>play(cover,true,won?'잡았다!':'놓쳤다!',won?'won':'lost'),
  leave:()=>play(true,true)
 }
}
