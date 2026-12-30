import {audioLevel,setAudioLevel} from './audio-volume.ts'
import {hammerSetting} from '../pets/toy-hammer.ts'
import {menuSound,setMenuSound} from './ui-feel.ts'
import {musicOn,setMusic} from '../music/music-setting.ts'
import {menuPhoto} from '../icons/menu-photo.ts'

// The same sheet opens at home, in town and in the park. Only the
// permission to play pranks belongs to a character, not the device.
export function islandSettings(names:Record<string,string>,active:()=>number){
 const dialog=document.createElement('dialog')
 dialog.id='graphicsPanel'
 dialog.setAttribute('aria-labelledby','settingsTitle')
 dialog.innerHTML=`<style>${style}</style>
  <div class="islandPageTitle"><h2 id="settingsTitle">${menuPhoto('graphicsQuality')}설정</h2>
  <button type="button" aria-label="닫기">×</button></div>
  <div class="choices">
   <button id="menuMusic">섬 음악</button>
   <button id="menuSound">메뉴 소리</button>
   <div class="volumeSliders" role="group" aria-label="소리 크기">
    ${[['master','전체 소리'],['music','배경 음악'],['sea','바다·환경음'],['effects','효과음·열차']].map(([id,title])=>'<label><span>'+title+'</span><input type="range" min="0" max="100" step="1" id="volume-'+id+'" aria-label="'+title+'"><output for="volume-'+id+'">100%</output></label>').join('')}
   </div>
   <button id="mapSetting">작은 지도</button>
   <button id="pinTray">메뉴 고정</button>
   <label>화질<select aria-label="화질" id="qualityMode" aria-describedby="qualityStatus">${Object.entries(names).map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('')}</select></label>
  </div><p id="qualityStatus"></p>`
 document.body.append(dialog)
 dialog.querySelector('button')!.onclick=()=>dialog.close()
 const row=(id:string,read:()=>boolean,set:(v:boolean)=>void)=>{
  const b=dialog.querySelector<HTMLButtonElement>('#'+id)!
  const sync=()=>b.setAttribute('aria-pressed',String(read()))
  b.onclick=()=>{set(!read());sync()}
  return sync
 }
 const sound=row('menuSound',menuSound,setMenuSound)
 const music=row('menuMusic',musicOn,setMusic)
 const sliders=(['master','music','sea','effects'] as const).map(channel=>{
  const input=dialog.querySelector<HTMLInputElement>('#volume-'+channel)!
  const value=input.nextElementSibling!
  const sync=()=>{input.value=String(audioLevel(channel));value.textContent=input.value+'%'}
  input.oninput=()=>{setAudioLevel(channel,Number(input.value));value.textContent=input.value+'%'}
  return sync
 })
 const map=()=>document.querySelector<HTMLButtonElement>('#pocketMap [data-open]')
 const chart=row('mapSetting',()=>!map()?.hidden,on=>{const b=map();if(b)b.hidden=!on})
 return {dialog,show(){
  sound();music();chart();sliders.forEach(sync=>sync())
  dialog.querySelector('#hammerSetting')?.remove()
  dialog.querySelector('#qualityMode')!.closest('label')!.before(hammerSetting(active()))
  dialog.showModal()
 }}
}

const style=`
#graphicsPanel{width:min(376px,94vw);padding:15px 24px 20px;max-height:92dvh;overscroll-behavior:contain}
.islandPageTitle,.islandPageTitle h2{display:flex;align-items:center;gap:9px;margin:0;font-size:21px}
.islandPageTitle{justify-content:space-between;padding:0 1px 10px}
.islandPageTitle svg{width:38px}
dialog .islandPageTitle button{min-width:44px;min-height:44px;font-size:24px;line-height:1;padding:0;background:#f1e6c9;color:#655037;box-shadow:none;border-radius:50%}
#graphicsPanel .choices :is(button,label){display:flex;align-items:center;justify-content:space-between;width:100%;font-weight:800;height:51px;padding:0 10px;box-shadow:none;background:none;border-radius:0;border-top:2px dotted #e9d9b6;letter-spacing:-.04em}
#graphicsPanel .choices :is(button:hover,button:focus-visible,label:focus-within){background:#ffedaf;border-radius:12px;scale:1}
#graphicsPanel .choices button:after{content:'꺼짐';color:#846549;min-width:58px;text-align:center;padding-block:3px}
#graphicsPanel .choices button[aria-pressed=true]:after{content:'켜짐';color:#116958;background:var(--brush)}
#graphicsPanel .choices #hammerSetting:after{content:'거절'}
#graphicsPanel .choices #hammerSetting[aria-pressed=true]:after{content:'허용'}
#graphicsPanel .choices select{min-height:44px;min-width:86px;background:transparent;font:inherit;color:#116958;box-shadow:none;text-align:right}
#graphicsPanel .volumeSliders label{display:grid;grid-template-columns:1fr 1.15fr 42px;gap:8px;min-height:50px}
#graphicsPanel .volumeSliders input{width:100%;min-width:0;accent-color:#287e66;touch-action:pan-y;min-height:32px}
#graphicsPanel .volumeSliders output{font-size:12px;text-align:right;color:#116958}
#graphicsPanel p{font-size:13px;text-align:center;margin:6px 0 0;color:#735938;word-break:keep-all}
`
