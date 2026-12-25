import React from 'react';
import { tr as l } from './Kit.jsx';
import { compareLaptops } from './buyer.ts';
import { english } from './locale.js';
import './project-previews.css';

const ink='#14181d', white='#f9fbfe';
function Label({x=144,y,size=17,weight=550,color=white,align='middle',children,...props}){
 return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={align} {...props}>{children}</text>
}
function Tick({x,y}){
 return <path transform={'translate('+x+' '+y+')'} stroke={ink} strokeWidth="2.7" fill="none" d="m-6 0 4 4 8-9"/>
}
function Pane({x=12,y=12,width=264,height=204,r=19,fill=ink}){
 return <rect x={x} y={y} width={width} height={height} rx={r} fill={fill} stroke="currentColor" strokeOpacity=".36" strokeWidth="1.25"/>
}

// The same six positions and duplicate chunks as the two-channel transfer example.
function Mayak(){
 const rows=[['QR',[1,2,4,6]],[l('Звук','Audio'),[2,3,5,6]]];
 return <>
  <Pane x={5} y={20} width={278} height={188}/>
  {rows.map(([name,blocks],r)=><g key={r} transform={'translate(0 '+(43+44*r)+')'}>
    <Label x={21} y={22} align="start" size={16}>{name}</Label>
    {Array.from({length:6},(_,i)=><g key={i} transform={'translate('+(74+i*33)+' 0)'}>
      <rect width="29" height="32" rx="6" fill={blocks.includes(i+1)?(r?'#92dfc6':'currentColor'):'#242e36'} stroke="currentColor" strokeOpacity=".25"/>
      <Label x={14.5} y={22} color={blocks.includes(i+1)?ink:'#849eaf'} size={17}>{blocks.includes(i+1)?i+1:'–'}</Label>
    </g>)}
  </g>)}
  <path stroke="currentColor" strokeOpacity=".22" d="M22 138H266"/>
  <g className="pp-change">
    <circle cx="37" cy="170" r="15" fill="#92dfc6"/><Tick x={37} y={170}/>
    <Label x={64} y={176} align="start" size={18}>{l('Файл собран','File complete')}</Label>
    <Label x={264} y={176} align="end" size={16} color="currentColor">6 / 6</Label>
  </g>
 </>
}
function Prompter(){
 return <>
  <path d="M18 28H195Q212 28 212 45V58Q212 76 195 76H17L4 81Q9 72 6 59V44Q6 28 18 28" fill="#363043" stroke="#76668a"/>
  <Label x={20} y={58} size={17} align="start">{l('Когда созвонимся?','When can we talk?')}</Label>
  <g className="pp-change">
   <rect x="36" y="92" width="247" height="105" rx="18" fill="#201d28" stroke="currentColor" strokeWidth="1.8"/>
   <path fill="currentColor" d="M64 106Q64 120 77 120Q64 121 64 134Q63 121 50 120Q63 119 64 106"/>
   <Label x={86} y={126} align="start" size={16} color="currentColor">{l('Вариант ответа','Suggested reply')}</Label>
   <path d="M52 142h214" stroke="currentColor" opacity=".22"/>
   <Label x={53} y={175} align="start" size={18}>{l('Давай в 15:30','How about 3:30?')}</Label>
   <path stroke="currentColor" strokeWidth="2" d="M258 158v21"/>
  </g>
 </>
}
function Monitor({x,y,children}){
 return <g transform={'translate('+x+' '+y+')'}>
  <path d="M67 89v23m-24 0h48" stroke="currentColor" strokeWidth="5"/>
  <Pane x={0} y={0} width={132} height={95} r={10}/>
  {children}
 </g>
}
function Edge(){
 return <>
  <Monitor x={5} y={31}>
    <rect x="7" y="7" width="118" height="81" rx="5" fill="#303138"/>
    <Label x={64} y={56} color="#ccd0d5" size={24}>{l('ПК 1','PC 1')}</Label>
    <path d="M125 23v48" stroke="currentColor" strokeWidth={4}/>
    <path className="pp-touch" d="m108 37 15 11-15 11" fill="none" stroke="currentColor" strokeWidth="3.5"/>
  </Monitor>
  <Monitor x={151} y={31}>
    <rect x="7" y="7" width="118" height="81" rx="5" fill="currentColor"/>
    <Label x={65} y={56} size={24} color={ink}>{l('ПК 2','PC 2')}</Label>
  </Monitor>
  <g className="pp-cursor">
   <path d="M237 87l9 32 7-10 10-1z" stroke={ink} strokeWidth="2.7" fill={white}/>
  </g>
  <Label y={194} size={18} color="currentColor">{l('Двойное касание края','Double-tap the edge')}</Label>
 </>
}
function Windows(){
 return <>
  <g transform="translate(0 11)">
    <Monitor x={4} y={28}>
      <rect x="6" y="6" width="120" height="83" rx="6" fill="#9ebbf8"/>
      <path d="m41 32-10 9 10 9m18-18 10 9-10 9m-6-21-7 24" transform="translate(16 -3)" fill="none" stroke={ink} strokeWidth="3.5"/>
      <Label x={66} y={71} size={16} color={ink}>VS Code</Label>
    </Monitor>
    <Monitor x={152} y={28}>
     {[l('Документы','Docs'),l('Браузер','Browser')].map((title,i)=><g key={i} className={'pp-window pp-window-'+i}>
       <rect x="6" y={6+i*44} width="120" height="39" rx="5" fill={i?'#fbba8d':'#9edbce'}/>
       <Label x={66} y={31+i*44} color={ink} size={16}>{title}</Label>
     </g>)}
    </Monitor>
  </g>
  <path d="M52 180h17v15H52zM52 185h17m-11 0v10" fill="none" stroke="currentColor" strokeWidth="1.7"/>
  <Label x={156} y={194} size={17} color="currentColor">{l('Профиль «Работа»','Work layout')}</Label>
 </>
}
function Audio(){
 const wave=[6,25,16,44,55,26,13,35,43,21,30,18,8];
 return <>
  {[26,156].map((x,i)=><g transform={'translate('+x+' 7)'} key={x}>
    <Pane x={0} y={0} width={106} height={211} r={19}/>
    <path d="M43 12h20" stroke="#50545b" strokeWidth="5"/>
    <Label x={53} y={46} size={16} color="currentColor">{l('Трек 01','Track 01')}</Label>
    {wave.map((h,n)=><rect key={n} x={14+n*6.2} y={89-h/2} width="4" height={h} rx="2" fill={n<7?'currentColor':'#525056'} className="pp-wave" style={{'--delay':(n%4)*70+'ms'}}/>)}
    <Label x={53} y={142} size={22}>01:24</Label>
    <circle cx="53" cy="174" r="17" fill="currentColor"/>
    <path d="M49 168v12m8-12v12" stroke={ink} strokeWidth="3.8"/>
  </g>)}
  <path d="m133 115 5 5 16-16" fill="none" stroke="#f8f3ec" strokeWidth="3"/>
 </>
}
function Avitolog(){
 const {total,finalB}=compareLaptops(2,40000,'confirmed');
 const money=n=>english?'₽'+n.toLocaleString('en-US'):n.toLocaleString('ru-RU')+' ₽';
 return <>
  <Pane x={7} y={17} width={274} height={194}/>
  <g transform="translate(22 37)">
   <rect x="7" width="57" height="39" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/>
   <path d="M12 5h47v28H12z" fill="#455632"/>
   <path d="M1 43h69l-4 5H5z" fill="currentColor"/>
  </g>
  <Label x={104} y={55} align="start" size={18}>{l('Ноутбук B','Laptop B')}</Label>
  <Label x={104} y={78} align="start" color="#c6cec3" size={15}>{l('16 ГБ с доставкой','16 GB, delivery incl.')}</Label>
  <path stroke="currentColor" strokeOpacity=".22" d="M26 101h236"/>
  <Label x={25} y={134} align="start" size={16} color="#c7c9c4">{l('До торга','Listed')}</Label>
  <Label x={260} y={134} align="end" size={19} color="#c7c9c4">{money(total)}</Label>
  <g className="pp-change">
    <Label x={25} y={182} align="start" color="currentColor" size={17}>{l('Согласовано','Agreed')}</Label>
    <Label x={260} y={183} align="end" size={25} color="currentColor">{money(finalB)}</Label>
  </g>
 </>
}
function Snowden(){
 return <>
  <Pane x={7} y={17} width={274} height={194}/>
  <g className="pp-vpn">
   <path d="m44 35 17 6v12q0 17-17 24-17-7-17-24V41z" stroke="currentColor" fill="#263e4d" strokeWidth="2"/>
   <path d="m36 54 6 6 11-13" stroke="currentColor" strokeWidth="3" fill="none"/>
  </g>
  <Label x={76} y={63} size={23} align="start">VPN</Label>
  <g className="pp-change">
   <rect x="215" y="43" width="46" height="25" rx="12.5" fill="currentColor"/>
   <circle cx="248" cy="55.5" r="9" fill={ink}/>
  </g>
  <path stroke="currentColor" strokeOpacity=".22" d="M26 90h236"/>
  <rect x="18" y="101" width="252" height="61" rx="12" fill="currentColor" opacity=".11"/>
  <circle cx="41" cy="131" r="9" fill="currentColor"/><Tick x={41} y={131}/>
  <Label x={63} y={125} size={18} align="start">{l('Профиль 1','Profile 1')}</Label>
  <Label x={63} y={148} size={16} color="currentColor" align="start">{l('Подключено','Connected')}</Label>
  <path d="m241 119 3.9 7.8 8.6 1.3-6.2 6 1.4 8.6-7.7-4-7.7 4 1.4-8.6-6.2-6 8.6-1.3z" fill="#ffd577"/>
  <circle cx="41" cy="184" r="8" stroke="#92a0ab" strokeWidth="1.7"/>
  <Label x={63} y={190} size={17} align="start" color="#bdc9d4">{l('Профиль 2','Profile 2')}</Label>
 </>
}
const previews={mayak:Mayak,prompter:Prompter,'edge-switch':Edge,windows:Windows,audiosynchronizer:Audio,avitolog:Avitolog,snowden:Snowden};

export function ProjectPreview({id}){
 const Face=previews[id];
 return <span className="card-preview" aria-hidden="true">
   <svg viewBox="0 0 288 228" fill="none" focusable="false" strokeLinejoin="round" strokeLinecap="round"><Face/></svg>
 </span>
}
