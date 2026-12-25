import React from 'react';
import { english } from './locale.js';

export function Language() {
  const changeLanguage = () => {
    const next = new URL(location.href);
    if (english) next.searchParams.delete('lang');
    else next.searchParams.set('lang', 'en');
    location.replace(next.href);
  };
  const hint = english ? 'Переключить на русский' : 'Switch to English';
  return <button type="button" className="lang-toggle" onClick={changeLanguage}
    lang={english ? 'ru' : 'en'} aria-label={hint} title={hint}><span aria-hidden>{english?'EN':'RU'} / </span>{english ? 'RU' : 'EN'}</button>;
}
