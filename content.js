import { t } from './locale.js';
export const github = 'https://github.com/cj-isus';
export const article = 'https://doi.org/10.15862/05INOR126';

export const team = t('Функциональная группа аналитики и автоматизации Дирекции развития и координации сети ПАО «МТС»');

export const experience = [
  {
    label: t('Конструктор'), color: '112 230 251',
    intro: t('Как сохранить правки, если страница открыта в двух вкладках?'),
    id: 'builder', icon: 'layout', name: t('Конструктор страниц'),
    tools: ['React', 'TypeScript', 'REST API'],
    detail: t("В конструкторе на React и TypeScript я доработал автосохранение. Если другая вкладка уже записала изменения, редактор сообщает о конфликте и сохраняет локальный ввод.")
  },
  {
    label: t('Мессенджер'), color: '174 164 255',
    intro: t("Как повторить отправку без второго сообщения в чате?"),
    id: 'messenger', icon: 'chat', name: t('Мессенджер'),
    tools: ['WebSocket', 'React', 'TypeScript'],
    detail: t("В корпоративном мессенджере сделал очередь исходящих в IndexedDB. Сопоставлял события WebSocket с ответами HTTP, чтобы при повторе запроса в чате оставалось одно сообщение.")
  },
  {
    label: t('Уведомления'), color: '255 167 104',
    intro: t("Зачем одной карточке уведомления две причины?"),
    id: 'notifications', icon: 'bell', name: t('Уведомления'),
    tools: ['WebSocket', 'Notifications API'],
    detail: t("Разрабатывал редактор подписок и обработку событий. При совпадении правил сохраняю обе причины в одной карточке. Перед отправкой сервер повторно проверяет доступ.")
  },
  {
    label: t('Группы и права'), color: '95 235 167',
    intro: t("В МТС я сделал редактор правил для групп и дорабатывал проверку доступа."),
    id: 'access', icon: 'shield', name: t('Группы и права доступа'),
    tools: ['React', 'FastAPI', 'PostgreSQL'],
    detail: t("На React и TypeScript сделал отбор сотрудников по вложенным условиям. На Python и PostgreSQL дорабатывал расчёт состава. При смене отдела ручное добавление сохраняется.")
  },
  {
    label: t('Автоматизация'), color: '255 142 170',
    intro: t("В списке по-прежнему три человека. Можно ли его применять?"),
    id: 'automation', icon: 'data', name: t('Аналитика и автоматизация'),
    tools: ['Python', 'SQL', 'PostgreSQL'],
    confidential: true,
    detail: t("На Python и SQL автоматизировал пакетную настройку групп. Сверял состав перед записью и после неё, а расхождения выводил в отчёт. В примере — волонтёры фестиваля.")
  },
  {
    label: t('Телеметрия'), color: '122 169 255',
    intro: t('Обработка и вывод параметров летательных аппаратов на экран.'),
    id: 'telemetry', icon: 'signal', name: t('Визуализация телеметрии'), confidential: true,
    detail: t('Обрабатывал телеметрию летательных аппаратов и писал модули, которые выводили их параметры на экран.')
  }
];

export const skills = [
  {
    id: 'web', name: t('Веб'),
    items: [
      ['React', t('В поиске по чату React рисует только видимые строки с запасом. Выбранное сообщение сохраняется при прокрутке.'), 'builder'],
      ['Next.js', t('Веб-интерфейсы и маршрутизация страниц во внутреннем приложении.')],
      ['TypeScript', t('Описывал состояния сообщений в чате. В клиенте Snowden проверяю, что старый ответ API не перезапишет новое событие.'), 'builder'],
      ['SCSS', t('Стили компонентов веб-интерфейса.')],
      ['Git', t('История изменений, отдельные ветки и работа с командным кодом.')],
      ['Figma', t('Прототипирование экранов внутренних инструментов.')],
      ['WebSocket', t('Сообщения и уведомления приходят по WebSocket. В примере сотрудник выходит из группы, пока чат открыт.'), 'messenger'],
      ['Notifications API', t('Показывал уведомления о событиях портала в браузере с разрешения пользователя.'), 'notifications'],
      ['Redux Toolkit', t('Управление состоянием чата и списком сообщений.'), 'messenger'],
      ['React Hook Form', t('Настройка условий и каналов доставки в редакторе правил уведомлений.'), 'notifications'],
      ['IndexedDB', t('В очереди чата сохраняются текст, голосовая запись и данные вложения. После перезагрузки вкладки отправку можно продолжить.'), 'messenger'],
      ['BroadcastChannel', t('Вкладки браузера обмениваются событиями очереди сообщений и уведомлений.'), 'messenger'],
      ['MediaRecorder', t('Запись голосовых сообщений с выбранного микрофона и прослушивание перед отправкой.'), 'messenger'],
    ]
  },
  {
    id: 'data', name: t('Автоматизация'),
    items: [
      ['Python', t('Писал скрипты для обработки данных, плагин для AyuGram и проверку текстов для учебного проекта ВШЭ.'), 'automation'],
      ['SQL', t("Сравнивал участников по идентификаторам до и после записи. При замене сотрудника размер группы может остаться прежним."), 'automation'],
      ['FastAPI', t('Писал обработчики для расчёта состава групп и проверки прав на страницы и отдельные элементы.'), 'access'],
      ['PostgreSQL', t('Работал с правилами отбора и данными об участии в группах. Если сотрудник подходит под несколько правил, в составе он учитывается один раз.'), 'access'],
      ['REST API', t('Подключение данных к рабочим страницам и интеграции между сервисами.'), 'builder'],
      ['Docker', t('Контейнеры для локальной разработки и запуска зависимостей.')],
      ['Dexie', t('В «Авитологе» проверка лимита и запись идут в одной транзакции. При одном свободном месте два одновременных сохранения не могут превысить лимит.')],
      ['WXT', t('Сборка браузерного расширения «Авитолог» на React и TypeScript.')],
    ]
  },
  {
    id: 'android', name: 'Android',
    items: [
      ['Kotlin', t('Разрабатывал Android-приложение для синхронного воспроизведения звука на двух устройствах.')],
      ['Jetpack Compose', t('Интерфейсы Android-приложений.')],
      ['C++', t('В AudioSynchronizer корректирую число аудиокадров в блоке, когда часы телефонов расходятся.')],
      ['JNI', t('Связь Android-приложения на Kotlin с аудиодвижком на C++.')]
    ]
  },
  {
    id: 'windows', name: 'Windows',
    items: [
      ['Go', t('Стек Windows-клиента Snowden System V3.')],
      ['Wails', t('Связь Go и веб-интерфейса в клиенте Snowden System V3.')],
      ['Vue 3', t('В Snowden подписка обновляет статус клиента. Если после события приходит устаревший ответ на запрос, состояние на экране сохраняется.')],
      ['Playwright', t('В Snowden описаны проверки 10 экранов на 6 размерах окна. Среди них навигация с клавиатуры, доступные имена и выход за границы экрана.')],
      ['Vitest', t('Тест моделирует запоздалый ответ при запуске Snowden. Второй вызов инициализации не должен создать ещё одну подписку.')],
      ['C#', t('В Edge Switch на C# проверяю соседние мониторы, перетаскивание и Alt до отправки команды адаптеру.')]
    ]
  },
  {
    id: 'research', name: t('Исследования'),
    items: [
      [t('Аналоги и сегменты'), t('Для учебной стратегии МТС разделили клиентскую базу на восемь сегментов и описали условия перехода между ними.')],
      [t('Гипотезы спроса'), t('Сравнил девять концепций книжного сервиса. В проекте для МТС спланировал проверку гипотезы о первом использовании услуги.')],
      [t('Веб-прототипы'), t('Собирал прототипы для проверки сценариев, например сравнения полной стоимости покупки по объявлениям.')]
    ]
  }
];

export const workById = id => experience.find(entry => entry.id === id);
export const skillItems = skills.flatMap((category, group) =>
  category.items.map(([name, note, work], skill) => ({ name, note, work, group, skill })));
const skillCases = {
  WebSocket:['messenger','chat'], 'Notifications API':['notifications','delivery'],
  Python:['automation','batch'], SQL:['automation','batch'],
  FastAPI:['access','filters'], PostgreSQL:['access','members'], 'REST API':['builder','draft'],
  'Redux Toolkit':['messenger','send'], 'React Hook Form':['notifications','subscriptions'],
  IndexedDB:['messenger','send'], BroadcastChannel:['messenger','send'], MediaRecorder:['messenger','voice'],
};
export const relatedWork = name => {
  if (name === 'TypeScript') return [
    {...workById('access'), label:t('События API'), example:'events'},
    {...workById('messenger'), label:t('Поиск · 1 000 строк'), example:'search'},
  ];
  if (name === 'React') return [
    {...workById('messenger'), label:t('1 000 строк'), example:'search'},
    {...workById('builder'), label:t('Две вкладки'), example:'draft'},
    {...workById('access'), label:t('Две группы'), example:'groups'},
  ];
  const example = skillCases[name];
  if (example) return [{...workById(example[0]), example:example[1]}];
  return experience.filter(project => project.tools?.includes(name));
};
