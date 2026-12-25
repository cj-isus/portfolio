import React, { useState } from 'react';
import { t } from './locale.js';
import { LabTitle, Rows, Result } from './Controls.jsx';
import { Icon } from './Icon.jsx';

export const listingCase = {
  name:t("Авитолог"),
  course: t("Авитолог · Ранний прототип для покупок"),
  title: t('Сохранение объявлений из разных вкладок'),
  body: [
    t('Пользователь одновременно сохраняет два объявления. Если проверять лимит до начала записи, обе вкладки увидят свободное место.'),
    t('В расширении я объединил проверку и запись в транзакции Dexie. Вторая операция видит результат первой и не превышает лимит.'),
  ],
  note: t('Демо запускает две операции в IndexedDB вашего браузера. Для примера лимит уменьшен до одной записи.'),
  action: t('Проверить два сохранения'),
};

// Keep the read and write inside the same transaction. Both callers start
// without waiting for one another. IndexedDB serializes overlapping writes.
function save(db, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('listings', 'readwrite');
    const store = tx.objectStore('listings');
    const count = store.count();
    let saved = false;
    count.onsuccess = () => {
      if (count.result === 0) {
        store.add(id, id);
        saved = true;
      }
    };
    tx.oncomplete = () => resolve(saved);
    tx.onabort = () => reject(tx.error);
  });
}

async function runPair(first) {
  const name = 'portfolio-listings-' + crypto.randomUUID();
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('listings');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    const order = [first, 1 - first];
    const results = await Promise.all(order.map(id => save(db, id)));
    if (results.filter(Boolean).length !== 1) throw Error('Unexpected listing count');
    return order[results.indexOf(true)];
  } finally {
    db.close();
    indexedDB.deleteDatabase(name);
  }
}

export function ListingRace({presentation:Presentation}) {
  const [winner, setWinner] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function run() {
    setBusy(true);
    setFailed(false);
    try { setWinner(await runPair(winner === null ? 0 : 1 - winner)); }
    catch { setFailed(true); setWinner(null); }
    finally { setBusy(false); }
  }
  React.useEffect(()=>{ if(Presentation) run() },[]);
  if (Presentation) return <Presentation {...{winner,run,busy,failed}}/>;
  const items = [t('А · Монитор'), t('Б · Ноутбук')];
  return <>
    <LabTitle>{t('Сохранить оба объявления')}</LabTitle>
    <Rows rows={items.map((item, id) => [item, busy ? '…' : winner === null ? t('В очереди') :
      winner === id ? <span style={{color:'var(--mark)'}}>{t('Сохранено')}</span> : t('Лимит исчерпан')])}/>
    <button className="lab-action" type="button" disabled={busy} onClick={run}>
      {winner === null ? t('Запустить одновременно') : t('Поменять порядок и повторить')}<Icon name="right"/>
    </button>
    <Result caution={failed}>
      {failed ? t('Браузер не открыл IndexedDB. Исходный тест доступен по ссылке в описании.') :
        winner === null ? t('В подборке осталось одно место. Запустите сохранение из обеих вкладок.') :
        winner === 0 ? t('1 из 1 · Первой началась запись монитора. Ко второй операции место уже занято.') :
        t('1 из 1 · Теперь первым сохранился ноутбук. Лимит действует при любом порядке записи.')}
    </Result>
  </>;
}
