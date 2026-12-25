import React,{useEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { voice } from './Conversations.jsx';
import sample from '../assets/message-demo.wav';

// Reuse the envelope of the existing synthetic speech clip.
const peaks = [9,13,29,51,56,45,73,81,50,27,50,60,19,81,81,50,91,86,60,80,79,37,28,69,71,51,58,62,64,39,71,66,55,61,83,80,57,66,89,70,73,70,60,80,86,37,27,42,73,70,67,69,65,21,19,54,51,36,74,55,49,88,86,28,61,73,73,50,45,84,82,81,80,69,61,63,38,62,37,78,94,44,54,57,64,60,46,28,12,12,11,5,5,5,5,5,5,5,5,5];
export const speechSample={sample:true,duration:6.28};
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0');
let active=null;
export function CapturedVoice({file}){
 const ref=useRef(null),url=useRef(null);
 const [position,seek]=useState(0),[speed,rate]=useState(1),[playing,show]=useState(false),[error,fail]=useState(false);
 const [length,duration]=useState(file.duration||0);
 const total=length||position||1;
 useEffect(()=>{
  const el=ref.current;
  return ()=>{
    if(active===el)active=null;
    el.pause();el.removeAttribute('src');el.load();
    if(url.current){URL.revokeObjectURL(url.current);url.current=null}
  };
 },[file]);
 function source(){
  const el=ref.current;
  if(!el.getAttribute('src'))el.src=file.sample?sample:url.current=URL.createObjectURL(file);
  el.playbackRate=speed;
  return el
 }
 function play(){
  const el=source();
  if(!el.paused){el.pause();return}
  if(active&&active!==el)active.pause();
  active=el;fail(false);
  el.play().catch(e=>{if(e.name!=='AbortError')fail(true)})
 }
 const label=playing?l('Пауза','Pause'):error?l('Повторить воспроизведение','Retry playback'):l('Воспроизвести голосовое сообщение','Play voice message');
 const current=clock(position),end=clock(length);
 return <div className="cm-player">
   <audio ref={ref} aria-label={voice} preload="none" onTimeUpdate={e=>seek(e.currentTarget.currentTime||0)}
    onPause={()=>show(false)} onPlay={()=>show(true)} onEnded={e=>{e.currentTarget.currentTime=0;show(false);seek(0)}}
    onDurationChange={e=>{if(Number.isFinite(e.currentTarget.duration))duration(e.currentTarget.duration)}}/>
   <button type="button" className="cm-audio-play" aria-label={label} title={label} onClick={play}>
     {playing?<i/>:<Icon name={error?'refresh':'play'}/>}
   </button>
   <div className="cm-audio">
     <div className={'cm-wave'+(file.sample?' sample':'')} style={{'--progress':100*position/total+'%'}}>
      {file.sample&&peaks.map((k,i)=><i key={i} style={{height:k+'%'}} data-played={i/peaks.length<position/total}/>)}
      <input type="range" min={0} step={0.01} max={total} value={Math.min(position,total)}
       aria-label={l('Позиция голосового сообщения','Position')} aria-valuetext={current+' / '+end}
       onChange={e=>{const el=source();const pos=+e.target.value;el.currentTime=pos;seek(pos)}}/>
     </div>
     <small>{current}{length>0?' / '+end:''}</small>
   </div>
   <button type="button" className="cm-speed" aria-label={l('Изменить скорость воспроизведения','Change speed')} onClick={()=>{
     const v=speed===2?1:speed+.5;rate(v);ref.current.playbackRate=v
   }}>{speed}×</button>
 </div>
}
