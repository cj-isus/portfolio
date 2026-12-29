import React from 'react';
import { publication } from './content.js';
import { t } from './locale.js';
import { Icon } from './Icon.jsx';
import './publication.css';

function PaperMark() {
  return <svg className="paper-mark" viewBox="0 0 48 56" fill="none" aria-hidden="true">
    <rect x="5" y="6" width="34" height="46" rx="4" fill="#4b3023" stroke="#c4845c" transform="rotate(-9 22 29)"/>
    <g className="paper-sheet">
      <path d="M14 3h20l10 10v31a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Z" fill="#ffd8b9"/>
      <path d="M34 3v7a3 3 0 0 0 3 3h7" fill="#e58753"/>
      <path d="M16 13h10M16 18h17M16 39h22" stroke="#985032" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M16 30h4l3-6 4 10 4-8 3 4h4" stroke="#6a3822" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  </svg>;
}

export function Publication({ extended = false }) {
  const { url, title, topic, pdf, year, authors } = publication;
  return <div className={'paper-card '+(extended ? 'paper-study' : 'paper-intro')}>
    <a className="paper-link" href={url} target="_blank" rel="noopener noreferrer" title={title}>
      {!extended && <PaperMark/>}
      <span className="paper-copy">
        <span className="paper-meta">{extended ? t('Статья в журнале ВАК') : t('Статья ВАК')}<span>{year}</span></span>
        {extended && <strong className="paper-title">{title}</strong>}
        <strong className="paper-topic">{topic}</strong>
        {extended && <span className="paper-authors">{authors}</span>}
      </span>
      <Icon name="up"/>
    </a>
    {extended && <a className="paper-pdf" href={pdf} target="_blank" rel="noopener noreferrer"
      aria-label={t('Полный текст статьи на русском языке (PDF)')}>PDF <Icon name="up"/></a>}
  </div>;
}
