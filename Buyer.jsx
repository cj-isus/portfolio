import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
import { tr as l } from './Kit.jsx';
import { Options } from './Controls.jsx';
import { budgets, compareLaptops } from './buyer.ts';
import { english } from './locale.js';
import './buyer.css';

const money = n => english ? '₽' + n.toLocaleString('en-US') : n.toLocaleString('ru-RU') + ' ₽';
const replies = [
  ['confirmed',l('Подтвердил цену','Confirmed the price')],
  ['unconfirmed',l('Не подтвердил итог','Did not confirm')],
  ['firm',l('Отказался от торга','Firm price')],
  ['conflict',l('Назвал другую память','Contradictory specs')],
  ['unknown',l('Не знает цену доставки','Shipping cost unknown')],
  ['silent',l('Не ответил','No reply')],
];

export function Buyer(){
  const [budget,limit] = useState(40000);
  const [stage,step] = useState(2);
  const [reply,answer] = useState('confirmed');
  const q = compareLaptops(stage,budget,reply);
  const {bid,quote,counter,shipping,agreed,clarified,finalB,conflict,winner} = q;
  const memory = n => n+l(' ГБ',' GB');
  const over = price => price>budget?l('Сверх бюджета','Over budget'):l('Подходит','Fits');
  const rowB = !clarified ? l('Нет цены доставки','Shipping unknown')
    : conflict?l('В ответе 8 ГБ','Seller says 8 GB')
    : shipping===null ? reply==='silent'?l('Нет ответа','No reply'):l('Ждём стоимость','Cost pending')
    : agreed ? l('Согласовано','Confirmed')
    : bid!==null&&reply==='unconfirmed'&&!(quote>budget) ? l('Ждём ответа','Pending')
    : bid!==null&&reply==='firm'?l('Без торга','Price firm'):over(quote??finalB);
  const rows = [
    ['A',35000,clarified?memory(8):'?',clarified?l('Мало памяти','Too little RAM'):l('Уточнить ОЗУ','Ask about RAM')],
    ['B',finalB??42000,conflict?'16 / 8':memory(16),rowB],
    ['C',41000,memory(16),over(41000)],
  ];
  const chat=[];
  const say = (who,text) => chat.push([who,text]);
  if(!clarified){
    say(0,l('У A уточню объём памяти, у B — цену доставки. Продавец C указал фиксированную цену.','I’ll ask A about RAM and B about shipping. Seller C has a fixed price.'));
  }else if(conflict||shipping===null||bid===null){
    say(0,l('Сколько стоит доставка ноутбука B?','How much is shipping for laptop B?'));
    if(reply!=='silent')say(1,conflict?l('Доставка 1 000 ₽. Здесь 8 ГБ памяти.','Shipping is ₽1,000. It has 8 GB of RAM.'):
      shipping===null?l('Пока не знаю, сколько возьмут за доставку.','I don’t know what shipping will cost yet.'):
      l('1 000 ₽. Других доплат нет.','₽1,000. No other charges.'));
  }else{
    say(0,l('Предлагаю ','I can offer ')+money(bid)+l(' за ноутбук и 1 000 ₽ за доставку.',' for the laptop, plus ₽1,000 for shipping.'));
    if(reply==='firm')say(1,l('Цена окончательная. Ниже не продам.','The price is firm.'));
    else if(counter!=null){
      say(1,l('Могу за 38 500 ₽ плюс доставка.','I could do ₽38,500 plus shipping.'));
      if(quote<=budget)say(0,l('Подтвердите итог с доставкой — ','Please confirm the total with shipping of ')+money(quote)+'.');
    }
    if(agreed)say(1,l('Подтверждаю, всего ','Confirmed. The total is ')+money(quote)+'.');
  }
  const decision = winner ? l('Подходит ','Best fit · ')+winner+' · '+money(winner==='B'?finalB:41000)
    : !clarified?l('У двух объявлений не хватает данных.','Two listings are missing details.')
    : conflict?l('В карточке 16 ГБ, в ответе 8 ГБ. Нужна проверка.','The listing says 16 GB, the reply says 8 GB. Check the specs first.')
    : shipping===null?l('Итог для B неизвестен. Считать доставку бесплатной нельзя.','No total for B yet. We can’t assume shipping is free.')
    : stage===1?l('После уточнений ни один вариант не укладывается в бюджет.','After checking the details, all options fall short.')
    : reply==='firm'?l('Продавец не уступил. С доставкой выходит 43 000 ₽.','The seller held firm. The total is ₽43,000 with shipping.')
    : quote>budget ? money(quote)+l(' — выше бюджета на ',' exceeds the budget by ')+money(quote-budget)+'.'
    : l('Условия не подтверждены. Выбор пока открыт.','Terms are unconfirmed. Keep looking.');
  return <div className="buyer" data-winner={winner||'none'} data-stage={stage}>
    <div className="buyer-top">
      <div><h4>{l('Выбор ноутбука','Laptop search')}</h4><small>{l('От 16 ГБ оперативной памяти','At least 16 GB of RAM')}</small></div>
      <label>{l('Бюджет','Budget')}
        <select value={budget} onChange={e=>limit(+e.target.value)}>
          {budgets.map(n=><option key={n} value={n}>{money(n)}</option>)}
        </select>
      </label>
    </div>
    <Options title={l('Этап подбора','Buying stage')} value={stage} set={step}
      choices={[l('Объявления','Listings'),l('Уточнения','Questions'),l('Торг','Negotiate')]}/>
    <table aria-label={l('Три предложения','Three listings')}>
      <thead><tr><th>{l('Лот','Lot')}</th><th>{l('ОЗУ','RAM')}</th><th>{clarified?l('Итого','Total'):l('Цена','Price')}</th><th>{l('Оценка','Verdict')}</th></tr></thead>
      <tbody>{rows.map(([id,price,ram,status])=><tr key={id} data-chosen={winner===id}>
        <th scope="row">{id}</th><td>{ram}</td>
        <td>{id==='B'&&shipping===null&&clarified?'—':money(price)}</td><td>{status}</td>
      </tr>)}</tbody>
    </table>
    <div className="buyer-thread">
      <div className="buyer-who">
        <b>{l('Продавец B','Seller B')}</b>
        {stage===2&&<select aria-label={l('Ответ продавца B','Seller B response')} value={reply} onChange={e=>answer(e.target.value)}>
          {replies.map(([id,option])=><option key={id} value={id}>{option}</option>)}
        </select>}
      </div>
      <div key={stage+'-'+budget+'-'+reply} className="buyer-lines">
        {chat.map(([who,text],i)=><p key={i} data-seller={!!who}><span className="visually-hidden">{who?l('Продавец. ','Seller. '):l('Помощник. ','Assistant. ')}</span>{text}</p>)}
      </div>
    </div>
    <div className="buyer-conclusion" role="status" data-good={!!winner}><Icon name={winner?'checkCircle':'info'}/>{decision}</div>
    <small className="buyer-foot">{l('Учебный пример. Ответы продавцов заданы заранее.','Simulated listings and seller responses.')}</small>
  </div>
}
