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
    detail: t('Вместе с командой разрабатывал на React и TypeScript редактор страниц с таблицами, фильтрами и графиками. При одновременной правке в двух вкладках проверка версии защищает свежий черновик.')
  },
  {
    label: t('Мессенджер'), color: '174 164 255',
    intro: t('Как доставить сообщение один раз, если связь оборвалась?'),
    id: 'messenger', icon: 'chat', name: t('Мессенджер'),
    tools: ['WebSocket', 'React', 'TypeScript'],
    detail: t('Разрабатывал корпоративный мессенджер. Работал над голосовыми сообщениями и статусами прочтения по WebSocket. Если связь пропадает, очередь в IndexedDB сохраняет неотправленные сообщения.')
  },
  {
    label: t('Уведомления'), color: '255 167 104',
    intro: t('Две подписки на одно событие. Сколько писем придёт?'),
    id: 'notifications', icon: 'bell', name: t('Уведомления'),
    tools: ['WebSocket', 'Notifications API'],
    detail: t('Настраивал подписки на события заявок и групп, доставку через WebSocket и Notifications API. Если совпали две подписки, система объединяет каналы и отправляет одно письмо.')
  },
  {
    label: t('Группы и права'), color: '95 235 167',
    intro: t('Две группы, одна заявка. Кто может изменить её статус?'),
    id: 'access', icon: 'shield', name: t('Группы и права доступа'),
    tools: ['React', 'FastAPI', 'PostgreSQL'],
    detail: t('На React и FastAPI дорабатывал отбор сотрудников по отделу и должности, а также настройку прав. Система учитывает группы и личные разрешения вплоть до столбца таблицы.')
  },
  {
    label: t('Автоматизация'), color: '255 142 170',
    intro: t('Обработка данных для подразделений МТС на Python и SQL.'),
    id: 'automation', icon: 'data', name: t('Аналитика и автоматизация'),
    tools: ['Python', 'SQL', 'PostgreSQL'],
    confidential: true,
    detail: t('Разбирал с подразделениями МТС, какие данные нужны сотрудникам. Готовил выборки на SQL и автоматизировал повторяющуюся обработку на Python.')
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
      ['SQL', t('Готовил выборки данных для аналитики и автоматизации.'), 'automation'],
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
  FastAPI:['access','groups'], PostgreSQL:['access','members'], 'REST API':['builder','draft'],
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
