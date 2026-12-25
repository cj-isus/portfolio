import { t } from './locale.js';

// Immutable permalinks keep each explanation next to the relevant implementation.
export const proof = {
  receive: { label:t("Приём звука · C++"), url:'https://github.com/cj-isus/mayak-android/blob/40f80666dcbfac398d59ef7475c101bbaf455ffe/app/src/main/cpp/air/receive.cpp#L38-L65' },
  jni: { label:t("Вызовы JNI"), url:'https://github.com/cj-isus/audio_sync/blob/206480b4df213ad13dd789c5b830ec25eaf470b6/app/src/main/cpp/jni_bridge.cpp#L7-L34' },
  bridge: { label:t("Связь Go с Wails"), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/main.go#L20-L32' },
  commands: { label:t("Тесты команд"), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/tests/unit/backendState.test.ts#L64-L111' },
  assembly: { label:t("Сборка файла"), url:'https://github.com/cj-isus/mayak-android/blob/40f80666dcbfac398d59ef7475c101bbaf455ffe/app/src/main/java/app/mayak/transfer/Protocol.java#L399-L461' },
  receipt: { label:t("Тест доставки"), url:'https://github.com/cj-isus/mayak-android/blob/40f80666dcbfac398d59ef7475c101bbaf455ffe/app/src/test/java/app/mayak/transfer/ChatRecoveryTest.java#L46-L62' },
  typing: { label:t("Тест ввода"), url:'https://github.com/cj-isus/ayugram-sufler/blob/179e4f6816de1cae93f5c9cc4f63c2040c6226e4/android/test_plugin_ui.py#L413-L426' },
  undo: { label:t("Тест отмены"), url:'https://github.com/cj-isus/ayugram-sufler/blob/179e4f6816de1cae93f5c9cc4f63c2040c6226e4/android/test_plugin_ui.py#L632-L657' },
  restore: { label:t("Расстановка окон"), url:'https://github.com/cj-isus/monitor-distributor-goyda/blob/bbda69330af18f985e3918712984e417e914899b/window_manager.py#L350-L417' },
  position: { label:t("Позиция трека"), url:'https://github.com/cj-isus/audio_sync/blob/206480b4df213ad13dd789c5b830ec25eaf470b6/app/src/main/kotlin/ru/audiosynchronizer/sync/TimelineManager.kt#L90-L110' },
  state: { label:t("Статус VPN"), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/src/composables/backendState.ts#L357-L414' },
  race: { label:t("Тест статуса"), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/tests/unit/backendState.test.ts#L27-L37' },
  pages: { label:t("Тесты Playwright"), url:'https://github.com/cj-isus/snowden-system-v3/blob/378b4902cfcfa298688b73efcbb101cd9a9bfca1/windows/frontend/tests/browser/pages.spec.ts' },
  hybrid: { label:t('Тест двух каналов'), url:'https://github.com/cj-isus/mayak-android/blob/40f80666dcbfac398d59ef7475c101bbaf455ffe/app/src/test/java/app/mayak/transfer/HybridProtocolTest.java#L23-L51' },
  draft: { label:t('Защита черновика'), url:'https://github.com/cj-isus/ayugram-sufler/blob/179e4f6816de1cae93f5c9cc4f63c2040c6226e4/android/draft_actions.py#L132-L177' },
  benchmark: { label:t('Оценка цены'), url:'https://github.com/cj-isus/avitolog/blob/f15dfa15babf5bf10ba85a9736334657edf038c4/mvp/src/domain/evaluation.ts#L65-L110' },
  criteria: { label:t("Проверка условий"), url:'https://github.com/cj-isus/avitolog/blob/f15dfa15babf5bf10ba85a9736334657edf038c4/mvp/src/domain/evaluation.ts#L22-L63' },
  limit: { label:t('Тест лимита'), url:'https://github.com/cj-isus/avitolog/blob/f15dfa15babf5bf10ba85a9736334657edf038c4/mvp/tests/pipeline.test.ts#L162-L170' },
  write: { label:t('Транзакция Dexie'), url:'https://github.com/cj-isus/avitolog/blob/f15dfa15babf5bf10ba85a9736334657edf038c4/mvp/src/data/workspace-db.ts#L23-L43' },
  match: { label:t('Сопоставление окон'), url:'https://github.com/cj-isus/monitor-distributor-goyda/blob/bbda69330af18f985e3918712984e417e914899b/window_manager.py#L292-L333' },
  clock: { label:t('Сдвиг часов'), url:'https://github.com/cj-isus/audio_sync/blob/206480b4df213ad13dd789c5b830ec25eaf470b6/app/src/main/kotlin/ru/audiosynchronizer/sync/ClockSynchronizer.kt#L178-L201' },
  frames: { label:t('Аудиокадры'), url:'https://github.com/cj-isus/audio_sync/blob/206480b4df213ad13dd789c5b830ec25eaf470b6/app/src/main/cpp/audio_engine.cpp#L145-L166' },
};

export const sources = {
  windows: [proof.match, proof.restore],
  prompter: [proof.draft, proof.typing, proof.undo],
  mayak: [proof.hybrid, proof.assembly, proof.receipt, proof.receive],
  snowden: [proof.state, proof.race, proof.pages],
  avitolog: [proof.write, proof.limit, proof.criteria],
  audiosynchronizer: [proof.clock, proof.position, proof.frames],
};

export const skillProof = {
  TypeScript: proof.state, 'Vue 3':proof.state, Vitest:proof.race,
  Go:proof.bridge, Wails:proof.bridge, JNI:proof.jni, Playwright:proof.pages, Dexie:proof.write, Kotlin:proof.clock, 'C++':proof.frames,
};
