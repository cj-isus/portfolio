import copy from './english.js';

export const english = typeof location !== 'undefined' && new URLSearchParams(location.search).get('lang') === 'en';
if (typeof document !== 'undefined') document.documentElement.lang = english ? 'en' : 'ru';

export function t(source) {
  if (!english) return source;
  const key = source.trim();
  return Object.hasOwn(copy, key) ? source.replace(key, () => copy[key]) : source;
}
