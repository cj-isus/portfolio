import { t } from './locale.js';

// Immutable permalinks keep each explanation next to the relevant implementation.
export const proof = {
  state: { label:t('Код Snowden'), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/src/composables/backendState.ts#L357-L414' },
  race: { label:t('Тест на порядок ответов'), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/tests/unit/backendState.test.ts#L27-L37' },
  pages: { label:t('Экраны в Playwright'), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/tests/browser/pages.spec.ts' },
  hybrid: { label:t('Тест двух каналов'), url:'https://github.com/cj-isus/mayak-android/blob/40f80666dcbfac398d59ef7475c101bbaf455ffe/app/src/test/java/app/mayak/transfer/HybridProtocolTest.java#L23-L51' },
  draft: { label:t('Защита черновика'), url:'https://github.com/cj-isus/ayugram-sufler/blob/179e4f6816de1cae93f5c9cc4f63c2040c6226e4/android/draft_actions.py#L132-L177' },
  limit: { label:t('Тест лимита'), url:'https://github.com/cj-isus/avitolog/blob/f15dfa15babf5bf10ba85a9736334657edf038c4/mvp/tests/pipeline.test.ts#L162-L170' },
  write: { label:t('Транзакция Dexie'), url:'https://github.com/cj-isus/avitolog/blob/f15dfa15babf5bf10ba85a9736334657edf038c4/mvp/src/data/workspace-db.ts#L23-L43' },
  match: { label:t('Сопоставление окон'), url:'https://github.com/cj-isus/monitor-distributor-goyda/blob/bbda69330af18f985e3918712984e417e914899b/window_manager.py#L292-L333' },
  clock: { label:t('Сдвиг часов'), url:'https://github.com/cj-isus/audio_sync/blob/206480b4df213ad13dd789c5b830ec25eaf470b6/app/src/main/kotlin/ru/audiosynchronizer/sync/ClockSynchronizer.kt#L178-L201' },
  frames: { label:t('Аудиокадры'), url:'https://github.com/cj-isus/audio_sync/blob/206480b4df213ad13dd789c5b830ec25eaf470b6/app/src/main/cpp/audio_engine.cpp#L145-L166' },
};

export const sources = {
  windows: [proof.match],
  prompter: [proof.draft],
  mayak: [proof.hybrid],
  snowden: [proof.state, proof.race, proof.pages],
  avitolog: [proof.write, proof.limit],
  audiosynchronizer: [proof.clock, proof.frames],
};

export const skillProof = {
  TypeScript: proof.state, 'Vue 3':proof.state, Vitest:proof.race,
  Playwright:proof.pages, Dexie:proof.write, Kotlin:proof.clock, 'C++':proof.frames,
};
