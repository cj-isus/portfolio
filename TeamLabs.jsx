import React, {useState} from 'react';
import { t } from './locale.js';
import {Action, LabTitle, Options, Switch, Result} from './Controls.jsx';
import {Icon} from './Icon.jsx';
import {sourcesForGrant, grantsForMember, checkTeams, compareRoster} from './workScenarios.ts';
import './team-labs.css';

export function MembersExample() {
  const [values,set] = useState([true,true,true,true]);
  const [spot,highlight] = useState(null);
  const permissions = grantsForMember(values);
  const [role,chat,edit,read] = permissions;
  const inputs = [t("Отдел сцены"),t("Добавили вручную"),t("Редакция"),t("Личное право")];
  const outputs = [t("Управлять группой"),t("Чат и файлы"),t("Править афишу"),t("Читать страницу")];
  const flip = index => set(prev=>prev.map((v,i)=>i===index?!v:v));
  const result = role ? t("Смените отдел Ники. Посмотрите, что станет с ролью и чатом.") :
    chat ? t("Роль снята. Нику добавили ещё и вручную, поэтому чат и файлы остались доступны.") :
    edit ? t("Доступ к чату закрыт. Вторая группа по-прежнему разрешает править афишу.") :
    read ? t("Осталось только личное разрешение на чтение страницы.") :
    t("Все основания сняты. Страница и чат закрыты.");
  return <div className="team-lab">
    <div className="crew-profile">
      <b aria-hidden="true">{t("НК")}</b>
      <span>{t("Ника Крылова")}<small>{role ? inputs[0] : t("Отдел света")}</small></span>
      <button type="button" onClick={()=>flip(0)}>{role?t("Сменить отдел"):t("Вернуть в отдел")}</button>
    </div>
    <div className="grant-map" onMouseLeave={()=>highlight(null)}>
      <div>{inputs.map((label,i)=><button type="button" key={label} aria-pressed={values[i]}
        onClick={()=>flip(i)} onFocus={()=>highlight(i)} onBlur={()=>highlight(null)} onMouseEnter={()=>highlight(i)}>
        <i aria-hidden="true"/>{label}
      </button>)}</div>
      <svg viewBox="0 0 120 400" preserveAspectRatio="none" aria-hidden="true">
        {sourcesForGrant.flatMap((list,to)=>list.map(from=>
          <path key={from+'-'+to} vectorEffect="non-scaling-stroke" data-on={values[from]}
            data-lit={spot===from} d={`M0 ${50+from*100} C60 ${50+from*100} 60 ${50+to*100} 120 ${50+to*100}`}/>))}
      </svg>
      <div>{outputs.map((label,i)=><span key={label} data-on={permissions[i]}>
        <Icon name={permissions[i]?'check':'lock'}/>
        <span className="visually-hidden">{permissions[i]?t('Доступно. '):t('Недоступно. ')}</span>{label}
      </span>)}</div>
    </div>
    <Result caution={!read}>{result}</Result>
  </div>;
}

export function FilterExample() {
  const initial={chosen:['sound','stage'],removed:[],pending:false};
  const [branch,select] = useState(0);
  const [offline,fail] = useState(false);
  const [selection,update] = useState(initial);
  const [editor,toggle] = useState(true);
  const labels={sound:t("Звук"),stage:t("Сцена"),light:t("Свет")};
  function check(index, broken) {
    select(index);
    update(previous=>checkTeams(index?'south':'north',previous.chosen,!broken));
  }
  return <div className="team-lab">
    <LabTitle>{t("Кто войдёт в команду?")}</LabTitle>
    <Options title={t("Площадка")} choices={[t("Север"),t("Юг")]} value={branch} set={i=>check(i,offline)}/>
    <div className="branch-demo">
      <span>{t("Отдел на площадке")}</span>
      <div className="team-values">
        {selection.chosen.map(key=><strong key={key}>{labels[key]}</strong>)}
        {selection.removed.map(key=><del key={key}>{labels[key]}</del>)}
      </div>
      <small>{t("ИЛИ")}</small>
      <Switch label={t("Редакторы всех площадок")} value={editor} set={toggle}/>
    </div>
    <Switch label={t("Сбой справочника")} value={offline} set={value=>{fail(value);check(branch,value);}}/>
    <Result caution={selection.pending}>{selection.pending
      ? t("Проверка не завершена. Выбор сохранён. Отключите сбой для повторной проверки.")
      : selection.removed.length
      ? t("На юге нет сцены. Убрали только её. Выбор редакторов остался прежним.")
      : selection.chosen.length===2 ? t("Выберите «Юг». Там работает только один из двух отделов.")
      : t("Все выбранные отделы подходят. Сброшенные условия можно вернуть кнопкой ниже.")}</Result>
    <button className="lab-reset" type="button" onClick={()=>{select(0);fail(false);toggle(true);update(initial);}}>{t('Начать заново')}</button>
  </div>;
}

export function RosterExample() {
  const names=[t("Лев"),t("Маша"),t("Антон"),t("Дина")];
  const [approved,approve] = useState([0,1,2]);
  const [swap,setSwap] = useState(false);
  const [written,write] = useState([]);
  const [step,mark] = useState('preview');
  const current=[0,1,swap?3:2];
  const {match,added,removed} = compareRoster(approved,current);
  const blocked=step==='blocked', saved=step==='saved' && compareRoster(approved,written).match;
  const reset=()=>{approve([0,1,2]);write([]);setSwap(false);mark('preview');};
  function apply(){
    if(saved) return reset();
    if(blocked) {approve(current); mark('approved'); return;}
    if(match) write([...current]);
    mark(match?'saved':'blocked');
  }
  return <div className="team-lab">
    <LabTitle>{t("Волонтёры фестиваля")}</LabTitle>
    {[approved,current].map((list,i)=><div className="crew-list" key={i}>
      <span>{i?t("Сейчас"):t("Согласовано")} · {list.length}</span>
      <div>{list.map(id=><b key={id} data-diff={(i?added:removed).includes(id)?i?'add':'remove':undefined}>{names[id]}</b>)}</div>
    </div>)}
    <Switch label={t("Заменить Антона на Дину")} value={swap} disabled={saved}
      set={v=>{setSwap(v);mark('preview');}}/>
    <Action onClick={apply}>{saved?t('Начать заново'):blocked?t("Согласовать новый список"):t("Проверить и применить")}</Action>
    <Result caution={blocked}>{blocked
      ? t("Запись остановлена. Число участников совпало, но согласовывали других людей.")
      : saved ? t("Список применён. При повторном чтении все три участника совпали с согласованным списком.")
      : step==='approved'?t("Новый состав согласован. Повторите проверку перед записью.")
      : !match ? t("Состав изменился. Попробуйте применить прежний список.")
      : t("Замените одного человека после согласования. Сравните оба списка.")}</Result>
  </div>;
}
