import React from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action, Field, Tabs } from './Common.jsx';
import { Glyph, Flags, Segments, Setting, TextField } from './Platform.jsx';
import { types, symbols, inkOptions, toneOptions, targets, periods, titles, events, actions, fieldsForLayout, ruleTemplate, ruleTitle, ruleAdd, allRules } from './Elements.jsx';
const panelTitle=l('Свойства','Properties'),insPage=l('Страница','Page'),insElement=l('Элемент','Element');
const optionTitle=l('Цвет фона','Background color');
function Colors({label,value,options,edit}){
 return <div className="pb-colors">
   <span>{label}</span>
   <div role="group" aria-label={label}>{options.map(color=><button type="button" key={color} style={{background:color}} aria-pressed={value===color}
     aria-label={label+' '+color} title={color} onClick={()=>edit(color)}/>)}</div>
 </div>
}
function NumberBox({label,value,edit,min=0,max=60,prefix,unit}){
 return <label className="pb-number">
  {prefix&&<b aria-hidden="true">{prefix}</b>}
  <input type="number" aria-label={label} title={label} value={value} min={min} max={max} inputMode="numeric"
    onFocus={e=>e.target.select()} onChange={e=>edit(Math.max(min,Math.min(max,Number(e.target.value))))}/>
  {unit&&<small>{unit}</small>}
 </label>
}
function PageOptions({doc,modify}){
 const row=[l('По левому краю','Left'),l('По центру','Center'),l('По правому краю','Right')];
 const col=[l('Сверху','Top'),l('По центру','Middle'),l('Снизу','Bottom')];
 return <>
  <details open className="pb-properties"><summary>{l('Размер страницы','Page size')}</summary>
   <Setting label={l('Сжимать по содержимому','Fit to content')} value={doc.fit} onChange={fit=>modify({fit})}/>
   <p>{doc.fit?l('Страница растёт вместе с элементами.','The page grows to fit its content.'):l('Размер задаётся в параметрах страницы.','Set the size in page settings.')}</p>
  </details>
  <details open className="pb-properties"><summary>{fieldsForLayout}</summary>
   <TextField label={l('Название страницы','Page name')} value={doc.title} onChange={title=>modify({title})} maxLength={70}/>
   <Setting label={l('Бейджи элементов','Element badges')} value={doc.labels} onChange={labels=>modify({labels})}/>
   <div className="pb-option">
    <b>{l('Направления','Flow')}</b>
    <div className="ui-segments" role="group" aria-label={l('Направления','Flow')}>{[
      ['column','arrowDown',l('Вертикально','Vertical')],['row','right',l('Горизонтально','Horizontal')],['wrap','reply',l('С переносом','Wrap')]
     ].map(([id,icon,label])=><Glyph key={id} icon={icon} label={label} aria-pressed={id===doc.flow} onClick={()=>modify({flow:id})}/>)}</div>
   </div>
   <div className="pb-option"><b>{l('Размеры','Dimensions')}</b>
    <div className="pb-pair"><NumberBox label={l('Ширина страницы','Page width')} prefix="W" value={doc.wide} min={35} max={100} unit="%" edit={wide=>modify({wide})}/>
     {doc.fit?<button type="button" className="pb-number" onClick={()=>modify({fit:false,height:480})}><b>H</b>Auto</button>:
      <NumberBox label={l('Высота страницы','Page height')} prefix="H" value={doc.height||480} min={160} max={1250} edit={height=>modify({height})}/>}
    </div>
   </div>
   <div className="pb-pair">
    <div className="pb-option"><b>{l('Выравнивание','Alignment')}</b>
     <div className="pb-align">{Array.from({length:9},(_,i)=>
       <button type="button" key={i} title={row[i%3]+' · '+col[Math.floor(i/3)]} aria-label={row[i%3]+' · '+col[Math.floor(i/3)]}
        aria-pressed={doc.align===i} onClick={()=>modify({align:i})}><i/></button>)}</div>
    </div>
    <div className="pb-option"><b>{l('Отступ','Gap')}</b><NumberBox label={l('Отступ','Gap')} prefix="↕" value={doc.gap} edit={gap=>modify({gap})}/></div>
   </div>
   <div className="pb-option"><b>Padding</b><div className="pb-pair">
    <NumberBox label={l('Поля по горизонтали','Horizontal padding')} prefix="↔" value={doc.x} edit={x=>modify({x})}/>
    <NumberBox label={l('Поля по вертикали','Vertical padding')} prefix="↕" value={doc.y} edit={y=>modify({y})}/>
   </div></div>
   <label className="ws-checkbox"><input type="checkbox" checked={doc.clip} onChange={e=>modify({clip:e.target.checked})}/>{l('Фиксировать содержимое','Clip content')}</label>
  </details>
  <details open className="pb-properties"><summary>Frame</summary>
   <Colors label={optionTitle} value={doc.color} options={toneOptions} edit={color=>modify({color})}/>
   <Setting label={l('Обводка','Stroke')} value={doc.line} onChange={line=>modify({line})}/>
  </details>
 </>
}
function BlockOptions({b,edit,remove,clone,move,first,last}){
 const tab=b.type==='table',tag=b.type==='tag',txt=b.type==='text',title=tab?l('Название таблицы','Table title'):txt?l('Текст','Text'):l('Название элемента','Element name');
 return <>
  <div className="pb-selection">
   <span><Icon name={symbols[b.type]}/>{types[b.type]}</span>
   <div className="ws-inline"><Glyph label={l('Дублировать элемент','Duplicate element')} icon="copy" onClick={clone}/>
    <Glyph label={l('Удалить элемент','Delete element')} icon="trash" onClick={remove}/></div>
  </div>
  <details className="pb-properties" open><summary>{l('Основное','General')}</summary>
   <TextField area={txt} rows={2} label={title} value={b.title} maxLength={txt?400:70} onChange={title=>edit({title})}/>
   {(tag||tab)&&<Field label={l('Фильтр по времени','Time filter')} value={b.filter} options={periods.map((t,i)=>[i,t])} onChange={v=>edit({filter:Number(v)})}/>}
   {tab&&<Flags label={l('Поля таблицы','Table fields')} options={titles.map((t,i)=>[i,t])} selected={b.columns}
    onChange={columns=>columns.length&&edit({columns:[...columns].sort()})}/>}
   {b.type==='link'&&<Field label={l('Куда ведёт ссылка','Destination')} options={Object.entries(targets)} value={b.link} onChange={link=>edit({link})}/>}
   <Setting label={l('Показывать элемент','Show element')} value={!b.hidden} onChange={v=>edit({hidden:!v})}/>
   <div className="pb-pair">
    <Action icon="arrowUp" disabled={first} onClick={()=>move(-1)}>{l('Выше','Up')}</Action>
    <Action icon="arrowDown" disabled={last} onClick={()=>move(1)}>{l('Ниже','Down')}</Action>
   </div>
  </details>
  <details className="pb-properties" open><summary>{l('Оформление','Appearance')}</summary>
   <div className="pb-pair">
    <div className="pb-option"><b>{l('Ширина','Width')}</b><NumberBox min={20} max={100} prefix="W" unit="%" label={l('Ширина элемента','Element width')} value={b.width} edit={width=>edit({width})}/></div>
    <div className="pb-option"><b>{l('Скругление','Radius')}</b><NumberBox label={l('Скругление','Radius')} unit="px" max={32} value={b.round} edit={round=>edit({round})}/></div>
    <div className="pb-option"><b>Padding</b><NumberBox label="Padding" value={b.pad} max={44} edit={pad=>edit({pad})}/></div>
    <div className="pb-option"><b>{l('Шрифт','Font')}</b><NumberBox min={12} max={36} unit="px" label={l('Шрифт','Font')} value={b.size} edit={size=>edit({size})}/></div>
   </div>
   <Segments label={l('Выравнивание','Alignment')} value={b.align} onChange={align=>edit({align})} items={[[ 'left',l('Слева','Left')],['center',l('Центр','Center')],['right',l('Справа','Right')]]}/>
   <Setting label={l('Полужирный','Bold')} value={b.bold} onChange={bold=>edit({bold})}/>
   <Colors label={l('Цвет текста','Text color')} options={inkOptions} value={b.color} edit={color=>edit({color})}/>
   <Colors label={optionTitle} options={toneOptions} value={b.fill} edit={fill=>edit({fill})}/>
  </details>
 </>
}
function RuleOptions({doc,selected,openRule,addRule}){
 const list=doc.rules.filter(r=>!selected||r.source===selected.id);
 return <>
  <div className="pb-selection"><b>{allRules} · {doc.rules.length}</b>
   <Glyph icon="maximize" label={allRules} onClick={()=>openRule()}/></div>
  <div className="pb-options">
    <b>{selected?selected.title:doc.title}</b>
    {list.map(r=><button type="button" key={r.id} className="pb-rule-small" onClick={()=>openRule(r.id)}>
      <Icon name="branch"/><span>{r.name}<small className="ui-subtle">{events[r.trigger]} · {actions[r.action]}{r.steps?.length>1?' +'+(r.steps.length-1):''}</small></span></button>)}
    <Action variant="soft" icon="plus" onClick={()=>addRule(ruleTemplate(doc,'new',selected?.id))}>{ruleAdd}</Action>
    <h3 className="ui-h">{l('Шаблоны','Templates')}</h3>
    {['details','update','notify'].map(t=>{
     const v=ruleTemplate(doc,t,selected?.id);
     return v&&<button type="button" key={t} className="pb-rule-small" onClick={()=>addRule(v)}><Icon name="plus"/>{v.name}</button>
    })}
  </div>
 </>
}
export function Inspector({tab,selectTab,hide,select,doc,modify,selected,openRule,addRule,...props}){
 return <aside className="pb-aside" aria-label={panelTitle}>
  <header><div className="ui-pilltabs"><Tabs label={panelTitle} active={tab} onSelect={selectTab} items={[[ 'page',insPage],['block',insElement],['rules',ruleTitle]]}/></div>
   <Glyph icon="chev" label={l('Скрыть настройки конструктора','Hide properties')} onClick={hide}/></header>
  <div className="pb-props" key={tab+selected?.id}>
   {tab==='page'?<PageOptions doc={doc} modify={modify}/>:tab==='rules'?<RuleOptions {...{doc,selected,openRule,addRule}}/>:
    selected?<BlockOptions b={selected} {...props}/>:<p className="ui-subtle">{l('Выберите элемент на странице.','Select an element on the page.')}</p>}
   {tab!=='rules'&&<details className="pb-properties" open><summary>{l('Слои','Layers')}</summary>
    {doc.blocks.map(b=><div key={b.id} className="pb-layer">
     <button type="button" onClick={()=>select(b.id)} aria-pressed={b===selected}><Icon name={symbols[b.type]}/><span>{b.title||types[b.type]}</span></button>
     <Glyph icon={b.hidden?'slash':'eye'} aria-pressed={!b.hidden} label={(b.hidden?l('Показать','Show'):l('Скрыть','Hide'))+' · '+b.title}
       onClick={()=>modify({blocks:doc.blocks.map(v=>v===b?{...v,hidden:!v.hidden}:v)})}/>
    </div>)}
   </details>}
  </div>
 </aside>
}
