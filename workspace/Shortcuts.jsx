import React from 'react';
import {tr as l} from '../Kit.jsx';
import {Menu} from './Platform.jsx';
import {mayReadChat} from './membership.ts';

export function Shortcuts({work,go,change,data,patch,feed,openEvent}){
 const jump=view=>()=>go(work,view);
 const shared=feed.find(item=>item.event?.notice?.matches?.length>1);
 const blocked=data.chat.current==='team'&&!mayReadChat(data.roster,data.chat.as);
 // A shortcut may revisit the same URL after a local panel (or the chat list) took its place.
 const showChat=(view,fields={})=>()=>{
   patch(({chat})=>({chat:{...chat,...fields,panelRequest:(chat.panelRequest||0)+1}}));
   go('messenger',view);
 };
 const items={
  messenger:blocked?[
   ['chat',l('Личный чат с Антоном','Direct chat with Anton'),showChat('send',{current:'person0'})],
   ['shield',l('Проверить права на страницу','Check page permissions'),()=>{
      patch({access:{...data.access,person:data.chat.as}});go('access','groups')
   }],
   ['users',l('Открыть состав группы','View group members'),()=>go('access','members')]
  ]:[
   ['search',l('Поиск с фильтрами','Search and filter'),showChat('search')],
   ['mic',l('Записать или послушать голосовое','Record or play a voice message'),showChat('voice')],
   ['info',l('Файлы и участники чата','Chat files and members'),showChat('info')],
   ['wifi',l('Проверить повторную отправку','Try sending again after a lost reply'),showChat('send',{interrupt:data.chat.as})],
   ['users',l('Открыть состав группы','View group members'),()=>go('access','members')]
  ],
  notifications:[
   shared&&['layers',l('Две подписки на одно событие','Two subscriptions, one event'),()=>openEvent(shared.id)],
   ['plus',l('Создать правило','Create a rule'),jump('rule')],
   ['bell',l('Сценарии страницы','Page scenarios'),jump('scenarios')],
   ['clock',l('Тихие часы и дайджест','Quiet hours and digest'),jump('watch')],
   ['mail',l('Проверка каналов доставки','Check delivery channels'),jump('delivery')]
  ],
  access:[
   ['users',l('Список групп','Group directory'),jump('registry')],
   ['filter',l('Условия автосостава','Membership conditions'),jump('filters')],
   data.community.draft&&['checkCircle',l('Проверка состава и ролей','Review membership and roles'),
    ()=>change({work,shot:1,detail:'members',workView:undefined,explain:false})],
   ['shield',l('Откуда взялись права','Permission sources'),jump('permissions')],
   ['table',l('Доступ через две группы','Access through two groups'),jump('groups')],
   ['layers',l('Права на несколько страниц','Bulk page permissions'),jump('events')]
  ],
  builder:[
   ['plus',l('Добавить элемент','Add an element'),jump('library')],
   ['table',l('Отслеживание ячеек','Track cell changes'),jump('tracking')],
   ['bell',l('Отправка уведомления','Notification action'),jump('actions')],
   ['eye',l('Проверить черновик','Preview draft'),jump('preview')],
   ['file',l('Опубликованная версия','Published version'),jump('publish')],
   ['clock',l('Восстановление из истории','Restore a version'),jump('versions')]
  ]
 }[work];
 if(!items)return null;
 const title=l('Сценарии','Scenarios');
 return <Menu label={title} icon="layers" items={items} className="ws-action bare ws-jump"><span>{title}</span></Menu>
}
