# Implementation report

Дата проверки: 2 декабря 2026. Среда: Node 24.14.0, npm 11.9.0, Windows. Браузерные замеры M2 сняты в установленном Microsoft Edge через Playwright 1.65.2. Проверки M3 и M4 выполнены там же: Playwright использует канал Microsoft Edge, часовой пояс браузера `America/Los_Angeles`, production preview `http://127.0.0.1:4174`. Дополнительно форма просмотрена в preview production-сборки на реальных сутках 2 декабря 2026. Публикация не выполнялась.

## Статус

| Майлстоун | Статус | Результат |
|---|---|---|
| M1. Основа проекта | Done | Воспроизводимая сборка, локальные материалы, 12 компонентов shadcn и запускаемая оболочка |
| M2. Интерфейс по макетам | Done | Полная адаптивная страница в начальном состоянии, privacy dialog и проверка ширин |
| M3. Форма и WhatsApp | Done | Валидация, расписание Europe/Dublin, сообщение по шаблону, переход и handoff без отправки оператору |
| M4. PWA и работа без сети | Done | Manifest, service worker, offline-оболочка, установка и явное обновление |
| M5. Приёмка и передача | Done | Checklist документа 08 пройден, сборка разделена без предупреждения о размере, обновление PWA проверено двумя production-сборками |

Блокеров, которые останавливают передачу, нет. Публикация не выполнялась. Сообщение оператору не отправлялось.

## M1. Основа проекта

`SHA256SUMS.txt` сверен со всеми 50 перечисленными файлами. `spec/assets-manifest.json` сверен по наличию и SHA-256 для всех 18 файлов. Расхождений нет.

Корневой `package.json` скопирован из `spec/package.json` без изменений версий. TypeScript strict и алиас `@/*` → `./src/*` сохранены: TypeScript 7.0.2 не принимает прежнюю пару `baseUrl` и неотносительный `src/*`. Vite по-прежнему сопоставляет `@` с каталогом `src`. `vite-plugin-pwa` установлен, но в `vite.config.ts` подключены только `react()` и `tailwindcss()`.

Прямые зависимости после M1 не менялись. `npm install` и переустановка в M2 не выполнялись.

## M2. Интерфейс по макетам

Собраны header, hero с поставленным фото, карточка формы, три шага, контакты, график и footer. Тексты взяты из `src/data/content.en-IE.json`, контакты и услуги из `src/data/business.json`, иконки — именованные Lucide со stroke 1.8. Логотип — `grove-logo-800.png` на тёмной plate. Новые изображения не создавались.

Начальное состояние: выбран Mini Valet; дата, время, имя, телефон и примечание пустые. Время недоступно, пока дата не выбрана: на ширине от 640px виден текст «Choose a date first», ниже 640px видимый текст «Time», а «Choose a date first» остаётся для screen reader. Календарь открывается и сохраняет выбранный день, после чего время становится доступным и предлагает начала визита по часам работы: шаг 30 минут, для сегодня не раньше текущего ирландского времени плюс 60 минут. Воскресенье, понедельник и даты вне горизонта 90 дней в календаре недоступны. Смена даты очищает время. Кнопка «Continue in WhatsApp» не проверяет поля и не открывает WhatsApp. Ссылка Install app не показывается.

Якоря: логотип и skip-link ведут к `#main-content`, skip-link переводит фокус на main. Header CTA ведёт к `#booking` и фокусирует первый radio, не меняя Mini Valet. Телефон — `tel:`, email — `mailto:`, Facebook и Directions открываются в новой вкладке с `noopener noreferrer` и скрытым «opens in a new tab». Неизвестный pathname показывает компактный Not found внутри header и footer.

Скриншоты начального состояния:

- [1440px](verification/m2/grove-1440.png)
- [834px](verification/m2/grove-834.png)
- [390px](verification/m2/grove-390.png)

## Проверки M2

| Проверка | Результат |
|---|---|
| `npm run typecheck` | pass |
| `npm run build` | pass; `dist/index.html` 1.76 kB, CSS 51.15 kB, JS 476.58 kB |
| Линтер `src` | ошибок нет |
| Console при открытии `/` и при проверенных действиях | ошибок нет |
| Внешние запросы при открытии `/` | нет |
| 1440, горизонтальный scroll | нет, `scrollWidth` 1440 |
| 1440, header | 104px; logo plate 200×72 в x=80 |
| 1440, hero photo | x=80, y=510, 696×391.5 — совпадает с `reference-layouts.json` |
| 1440, форма | x=840, y=152, ширина 520 — совпадает; высота 918 при эталоне 890 |
| 1440, Find us | y=1268 при эталоне 1267; высота 464 при эталоне 472 |
| 834, горизонтальный scroll | нет |
| 834, hero photo | x=77, 680×382.5 — совпадает; y=340 при эталоне 364 |
| 834, форма | x=157, ширина 520 — совпадает; y=746.5 при эталоне 770.5; высота 918 при эталоне 890 |
| 390, горизонтальный scroll | нет |
| 390, header | 88px; меню и Header CTA скрыты |
| 390, h1 | две строки: «That fresh-car» / «feeling.» |
| 390, hero photo | x=20, y=336, 350×196.9 — совпадает с эталоном 196.875 |
| 390, форма | x=20, y=556.9, ширина 350 — совпадает; высота 962 при эталоне 934 |
| 390, дата и время | видимые «Date» и «Time»; время disabled |
| 320, горизонтальный scroll | нет; header 88px; h1 из двух строк |
| 320, календарь | popover внутри viewport, `overflowX` 0 |
| 1024, горизонтальный scroll | нет |
| 1024, композиция | header 104px; h1 52/58, три строки, высота 174; фото шириной 360; форма x=464, ширина 520 |
| Skip-link | виден при фокусе, кольцо 2px `#C74412` с offset 3; Enter переводит фокус на `#main-content` |
| Header CTA | фокус на `service-car-wash`, выбранным остаётся `service-mini-valet`, hash `#booking` |
| Фокус date trigger | `focus-visible`; тень `0 0 0 3px #fff, 0 0 0 5px #C74412` |
| Privacy dialog | заголовок и все 5 абзацев; первый фокус на «Close privacy notice»; Escape закрывает |
| Возврат фокуса privacy | с формы возвращается на «How we use your details»; из footer — на «Privacy notice» |
| Календарь | открывается, подпись месяца «December 2026», Escape закрывает |
| После выбора даты | время доступно; в списке слоты HH:mm выбранного дня; выбор слота показывает его в поле; смена даты очищает время |
| Фокус notes | видны подсказка и счётчик `0/300` |
| `/not-a-page` | заголовок Not found, header и footer есть, формы нет |
| `npm run test:e2e` | не запускался: сценариев M3–M5 нет |

Начальные поля на всех проверенных ширинах пустые, выбран Mini Valet.

## Отличия от координат эталонных изображений

Высота карточки услуги получается 72px: padding 14+14, строки 22 и 20 и рамка 2px превышают минимальные 64px. Документ 02 прямо разрешает карточке расти. Три такие карточки дают основную разницу высоты формы: 918px вместо 890px на 1440 и 834, 962px вместо 934px на 390.

Блок «How it works» на 1440 имеет высоту 134px при эталоне 160px. Это padding 32+32, заголовок 28/34 в две строки и рамки раздела. Дополнительный зазор сверх этих чисел не добавлялся.

На 834 фото начинается на y=340 вместо 364. Разница 24px совпадает с одной строкой основного текста 16/24: при max-width 600px текст на этой ширине помещается в одну строку. На 1440 тот же текст при 18/28 занимает две строки и фото стоит на эталонном y=510.

## Не входит в M2

Расчёт доступных дат и времени, валидация, текст сообщения, переход в WhatsApp, handoff и копирование, manifest, service worker, offline и установка на момент сдачи M2 ещё не входили в готовность. Эти пункты формы закрыты в M3 ниже. Исходный комплект `assets/`, `design/` и `spec/` не изменялся. В `docs/02_DESIGN.md` добавлен только раздел согласованных уточнений M2. Зависимости и рабочая пара TypeScript/алиас не менялись.

## Уточнения M2, зафиксированные перед M3

В `docs/02_DESIGN.md` записано:

- высота карточки услуги 72px при заданных padding и типографике допустима; 64px остаётся минимумом;
- на 834px естественный перенос текста допускает смещение фото вверх на 24px.

Скриншоты `verification/m2` сохранены как дополнительный принятый визуальный эталон начального состояния. Остальной дизайн не менялся.

## M3. Форма и WhatsApp

React Hook Form работает в режиме `onSubmit` / `reValidateMode=onChange`, `shouldFocusError`. Zod-схема с `{ mode: 'sync' }` проверяет весь объект на текущих ирландских сутках, а не на моменте загрузки. Ошибки до первого submit не показываются. После него summary и ошибки полей берутся буквально из `content.en-IE.json`.

Дата и время считаются по `Europe/Dublin`: горизонт 90 дней, воскресенье и понедельник закрыты, шаг 30 минут, последний старт за 30 минут до закрытия, для сегодня не раньше текущего ирландского времени плюс 60 минут с округлением вверх. Смена даты очищает время. Каждую минуту, при возврате вкладки и перед продолжением устаревшие дата или время снимаются. Имя, телефон и примечание при этом не очищаются.

Сообщение собирается из `spec/whatsapp-template.txt` без повторной подстановки значений пользователя. Пустые notes становятся `Not provided`. URL: `https://wa.me/353860743323?text=` и один `encodeURIComponent`. `window.open` вызывается синхронно в обработчике нажатия. Возврат `null` не считается ошибкой. Поля после перехода остаются. Панель говорит «Finish in WhatsApp» / «Your message is ready» и не использует Sent, Booked, Confirmed или Request received. Редактирование любого поля или «Edit request» закрывает панель. Copy повторяет проверку и при отказе Clipboard API показывает полное сообщение для ручного копирования. Без сети WhatsApp не открывается, введённые поля сохраняются. Заявки не пишутся в storage, cookie, URL страницы или console. Backend, автоматическая отправка и PWA не добавлялись.

Реальному оператору сообщение не отправлялось: тесты перехватывают переход. В первом прогоне проверки повторной ссылки popup успел запросить `wa.me` до того, как перехват покрыл новую вкладку, и браузер получил редирект на `api.whatsapp.com/send/`. Это не нажатие Send в чате. Повторный прогон перехватывает запрос на уровне контекста браузера и наружу не выходит.

## Проверки M3

| Проверка | Результат |
|---|---|
| `npm run typecheck` | pass |
| `npm test` | pass, 22 теста: расписание, границы lead/DST/90 дней, Unicode, телефон, control chars, emoji, шаблон и один encode |
| `npm run build` | pass; `dist/index.html` 1.76 kB, CSS 51.50 kB, JS 618.41 kB. Vite предупреждает, что chunk больше 500 kB |
| `npm run test:e2e` | pass, 12 тестов, Microsoft Edge, timezone America/Los_Angeles |
| Невалидный submit | WhatsApp не открывается, summary и точные ошибки, фокус на дате |
| Валидная фикстура | один URL `wa.me/353860743323`, декодированный текст равен `acceptance-fixtures.json` |
| Unicode, `&`, `+`, `?`, перевод строки, `<script>` | остаются внутри одного параметра `text`, скрипт не исполняется |
| Смена даты | время сбрасывается, контакты остаются |
| Устаревшие 60 минут и новые ирландские сутки | старое время или вчерашняя дата не уходят в WhatsApp |
| Handoff | поля сохраняются; Edit request закрывает панель и фокусирует выбранную услугу; следующий URL использует новое имя |
| Copy | в Clipboard API уходит текст с LF; отказ и отсутствие API показывают выделяемое сообщение |
| Offline | CTA заблокирована текстом reconnect, имя не очищается, перехода нет |
| Storage и URL страницы | localStorage, sessionStorage, cookie и query пустые |
| Preview 2 декабря 2026 | сегодня среда доступна, вс/пн и прошедшие дни закрыты, четверг 10:00 даёт ту же фикстуру и панель «Finish in WhatsApp» |

Линтер по изменённым файлам формы ошибок не показал.

## M4. PWA и работа без сети

VitePWA подключён третьим плагином после `react()` и `tailwindcss()`. Режим `generateSW`, `registerType: 'prompt'`, `injectRegister: null`, `devOptions.enabled: false`. Manifest читается из `spec/manifest.webmanifest`: `id`, `start_url` и `scope` равны `/`, `display: standalone`, `orientation: any`, `lang: en-IE`, цвета `#161719`. Регистрация идёт через `virtual:pwa-register/react` только в production-сборке.

Иконки, maskable, Apple Touch Icon и favicon не перерисовывались. В `index.html` остаются ссылки на `apple-touch-icon-180.png`, `favicon-32.png`, `favicon-16.png` и `favicon.ico`. Manifest ссылается на `icon-192.png`, `icon-512.png` и `icon-maskable-512.png`.

Workbox кеширует только оболочку и локальные файлы: `cleanupOutdatedCaches`, указанные glob-шаблоны и игнор master/design/docs, лимит 2 MiB, `navigateFallback: '/index.html'`, denylist `/assets/` и `/api/`, `runtimeCaching: []`, `offlineGoogleAnalytics: false`, `skipWaiting: false`, `clientsClaim: false`. Очереди заявок, background sync, push и запись полей формы не добавлялись. Поля по-прежнему живут только в памяти открытой вкладки.

`includeManifestIcons: false`, потому что те же три иконки уже попадают в precache через glob. Иначе плагин добавлял их повторно без ведущего `/`. `manifestTransforms` добавляет ведущий `/` к путям glob, чтобы ключ precache совпадал с `navigateFallback: '/index.html'`. Плагин после этого преобразования всё ещё дописывает второй `manifest.webmanifest` без слэша. При установке оба адреса разрешаются в один и тот же URL, в Cache Storage остаётся одна запись. Мастера в precache нет.

Offline-баннер M3 не переносился: он по-прежнему над заголовком формы. Поля остаются доступными. Кнопка продолжения и повторная ссылка handoff в offline заблокированы, копирование остаётся доступным. `onSubmit` возвращается, если `navigator.onLine === false`. Возврат сети ничего не открывает и не отправляет.

«Install app» в footer появляется только при сохранённом `beforeinstallprompt` или в Safari на iPhone, iPad и iPadOS. В standalone ссылка скрыта. Отказ системного prompt не считается ошибкой. Для iOS открывается диалог шириной до 440px с `installTitle`, `installBody` и жирным `iosInstructions`; кнопка `installButton` не показывается. Проверка обновления: один `registration.update()` при возврате вкладки, не чаще раза в час. Карточка обновления стоит в потоке страницы перед footer и содержит `updateTitle`, `updateBody`, Reload и Later высотой 44px. Later только скрывает текущее предложение. Reload посылает `SKIP_WAITING` и перезагружает вкладку после активации нового worker. Автоматической перезагрузки нет. Текст предупреждает, что несохранённая форма будет потеряна.

## Проверки M4

| Проверка | Результат |
|---|---|
| `npm run typecheck` | pass |
| `npm test` | pass, 26 тестов: прежние 22 и 4 проверки интервала обновления, standalone, iOS Safari и показа установки |
| `npm run build` | pass; `dist/index.html` 1.81 kB, CSS 51.77 kB, JS 626.95 kB, manifest 0.55 kB, workbox-window 5.65 kB. Precache: 20 записей списка, 2768.38 KiB. Генерируются `dist/sw.js` и `dist/workbox-2fbc6a65.js`. Предупреждение chunk > 500 kB осталось, код не делился |
| `npm run test:e2e` | pass, 22 теста, Microsoft Edge, timezone America/Los_Angeles, preview production-сборки. Прежние 12 проверок M3 входят в этот прогон и проходят |
| Manifest и иконки | JSON manifest совпадает со спецификацией; Content-Type preview содержит `application/manifest+json`; SHA-256 и размеры PNG совпадают с `spec/assets-manifest.json` |
| Service worker | В `sw.js` есть `SKIP_WAITING` и нет `clientsClaim`, `wa.me`, WhatsApp, background sync и master-файлов. В precache есть `/index.html`, hero webp, Inter woff2 и иконки. Телефон и адрес приходят из этой оболочки |
| Offline reload | После первого online-посещения и готовности precache повторная загрузка без сети показывает страницу: фото hero с ненулевой шириной, шрифт Inter со статусом loaded, телефон и адрес. Поля можно менять. Первое посещение сразу без сети оболочку не показывает |
| Сеть вернулась | Введённые значения остаются. WhatsApp не открывается: перехватов `wa.me` и `api.whatsapp.com` нет |
| Черновик и storage | Подготовленная заявка остаётся в памяти вкладки при offline и после reconnect. Имя и notes не найдены в localStorage, sessionStorage, cookie, URL, Cache Storage и IndexedDB |
| Установка | На Edge без prompt ссылки нет. Синтетический prompt: отказ и принятие скрывают ссылку, диалог iOS не открывается, ошибки в console нет. iPhone и iPadOS Safari показывают точный текст инструкции. Standalone скрывает ссылку даже при наличии prompt |
| Later и Reload | До часа видимость вкладки не показывает обновление. Через час появляется карточка. Later оставляет «Draft before update» и не перезагружает страницу. Reload меняет worker только после нажатия и очищает поле, потому что форма не хранится. Online и visibility сами по себе страницу не перезагружают и WhatsApp не открывают |

Все внешние переходы браузерных тестов по-прежнему обрываются на `wa.me` и `api.whatsapp.com` до запроса. `window.open` в тестах возвращает `null` и только записывает URL.

## Что проверено реально

- Команды typecheck, unit, production build и полный Playwright-прогон против локального `vite preview` production-сборки.
- Байты и размеры поставленных иконок, которые preview отдаёт по их URL.
- Content-Type manifest на этом preview.
- Поведение страницы в установленном Microsoft Edge под управлением Playwright: offline reload оболочки, редактирование полей, отсутствие перехода в WhatsApp, отсутствие данных формы в storage и кешах, Later и Reload на локально изменённом `dist/sw.js`.

## Что эмулировано

- Отсутствие сети: `context.setOffline`, не физическое отключение.
- Установка Chromium: синтетический `beforeinstallprompt`, а не диалог операционной системы.
- iOS Safari и iPadOS: подмена user agent, `maxTouchPoints` и `platform`. Реальный Safari не запускался.
- Standalone: подмена `matchMedia('(display-mode: standalone)')` и `navigator.standalone`.
- Час до проверки обновления и lead-тест M3: часы Playwright. Если к моменту lead-проверки часы уже прошли `2026-12-08T09:00:01Z`, тест фиксирует это время через `setFixedTime`, не отматывая их назад.
- Новый worker: к `dist/sw.js` на время теста дописывается комментарий, затем файл восстанавливается. Это не выкладка новой версии на хост.

Запись M4 выше сохранена как история этапа. Автоматический тест Later/Reload по-прежнему на время прогона дописывает комментарий в `dist/sw.js` и восстанавливает файл. Отдельная проверка M5 сделана без этой правки: двумя обычными production-сборками. После финального `npm run build` и полного e2e хеш `dist/sw.js` не изменился, пробной пометки в нём нет.

## M5. Приёмка и передача

Дата: 2 декабря 2026. Среда финального прогона: Node 24.14.0, npm 11.9.0, Windows. Браузер: установленный Microsoft Edge через Playwright 1.65.2, часовой пояс `America/Los_Angeles`, preview `http://127.0.0.1:4174`. Публикация не выполнялась. Сообщение оператору не отправлялось.

Финальные команды, по порядку:

| Команда | Результат |
|---|---|
| `npm ci` | pass, 465 пакетов по lockfile |
| `npm run typecheck` | pass |
| `npm test` | pass, 28 тестов |
| `npm run build` | pass, предупреждения о размере chunk нет |
| `npm run test:e2e` | pass, 26 тестов |

`package.json` совпадает с `spec/package.json`. Прямых `@latest`, `^` и `~` нет. В дереве одна копия `react@19.3.1` и одна `react-dom@19.3.1`, остальные ссылки помечены npm как deduped.

### Сборка JS

До M5 один минифицированный chunk был 626.95 kB, плюс `workbox-window` 5.65 kB. Vite предупреждал, что chunk больше 500 kB. Лимит предупреждения не увеличивался.

Состав до разделения, по rendered length до минификации: `react-dom` около 536 kB исходного production-кода, `zod` 146 kB, код приложения 110 kB, `react-hook-form` 97 kB, `react-day-picker` 90 kB, `tailwind-merge` 60 kB, `date-fns` 47 kB. Неиспользуемые иконки Lucide в итоговый код не попадают: путь неиспользуемой иконки в bundle отсутствует, путь `Phone` есть. Неиспользуемые пакеты Radix, например accordion и menubar, в rendered modules нет. `zod` тянет `toJSONSchema`, потому что этот метод вшит в classic-схемы; убирать его означало бы менять библиотеку. `cn()` по спецификации остаётся на `tailwind-merge`. Календарь и формат даты остаются на `react-day-picker` и `date-fns`.

Загрузка разделена на статические chunks. `index.html` заранее делает modulepreload для runtime, React и календаря, поэтому первый показ по-прежнему ждёт те же части, а не подгружает календарь по клику. Все эти файлы входят в precache, поэтому после первого online-посещения offline reload по-прежнему получает оболочку, шрифт, фото и скрипты.

Итоговые размеры финальной сборки:

| Файл | Размер | gzip |
|---|---:|---:|
| `dist/index.html` | 2.05 kB | 0.81 kB |
| `dist/assets/index-BLun_XY-.css` | 52.29 kB | 9.97 kB |
| `dist/assets/rolldown-runtime-BLXQ4ufn.js` | 0.77 kB | 0.44 kB |
| `dist/assets/workbox-window.prod.es5-Bd17z0YL.js` | 5.65 kB | 2.20 kB |
| `dist/assets/calendar-BTH-bVw0.js` | 67.69 kB | 19.81 kB |
| `dist/assets/react-D0RUMPTR.js` | 218.23 kB | 68.15 kB |
| `dist/assets/index-DK0U8t-1.js` | 339.86 kB | 105.24 kB |
| `dist/manifest.webmanifest` | 0.55 kB | |

Сумма JS около 632.2 kB. Крупнейший chunk 339.86 kB. Precache: 23 записи, 2768.74 KiB. Предупреждения о размере нет.

### Обновление PWA двумя сборками

Сначала собрана обычная production-сборка A. Затем в `index.html` на время эксперимента добавлен HTML-комментарий, выполнена вторая обычная `npm run build`, сборка B сохранена отдельно. Комментарий из исходника удалён до браузерной проверки. `sw.js` вручную не редактировался. Хеши `sw.js` у A и B различаются, потому что изменилась ревизия precache у `index.html`.

На `http://127.0.0.1:4184` страница сначала открывалась из сборки A. После установки worker сервер переключён на файлы сборки B. До часа возврат вкладки карточку обновления не показывает. Через час появляются «A new version is available.» и предупреждение, что reload очистит форму. Later оставляет введённое имя и не перезагружает страницу. Reload в другой вкладке того же сценария загружает HTML сборки B и очищает поле, потому что черновик живёт только в памяти. После эксперимента пробного комментария в исходниках и в окончательном `dist` нет. Окончательный `dist` создан ещё раз командой `npm run build` в финальном прогоне.

### Checklist документа 08

Статус относится к финальному прогону M5. «Pass» означает, что проверка выполнена и результат совпал с ожиданием. Эмуляция не записана как проверка физического устройства.

#### Сборка

| Пункт | Статус | Подтверждение |
|---|---|---|
| Node/npm соответствуют `.nvmrc` и `packageManager` | Pass | Node 24.14.0, npm 11.9.0 |
| Lockfile и чистый `npm ci` | Pass | `npm ci` завершился, lockfile на месте |
| typecheck, unit, build, e2e | Pass | 28 unit и 26 e2e, сборка без ошибки |
| Нет недекларированных runtime-зависимостей, `@latest`, лишней темы и второй копии React | Pass | `package.json` равен `spec/package.json`; `npm ls react react-dom` показывает одну пару 19.3.1 |
| Двенадцать файлов shadcn из указанного commit, импорты адаптированы, MIT notice сохранён | Pass | В `src/components/ui` двенадцать файлов: button, card, input, textarea, label, radio-group, calendar, popover, select, dialog, separator, alert. Импорт `cn` ведёт в `@/lib/utils`, внутренние пути — в `@/components/ui`. `THIRD_PARTY_NOTICES/shadcn-ui-LICENSE` на месте. Повторная загрузка commit с GitHub в этом сеансе не выполнялась: состав и лицензия сверены с уже принятым комплектом M1 |
| Console без ошибок и без значений полей | Pass | В `src` нет вызовов `console.*`. Прогон ширин записал пустой список console error. Поля в console не печатаются |

#### Дизайн

| Пункт | Статус | Подтверждение |
|---|---|---|
| Logo, photo, PWA и OG совпадают с manifest, новые картинки не созданы | Pass | `tests/assets.test.ts`: SHA-256 всех 18 файлов manifest совпадает в `assets/` и, для production-файлов, в `public/`. PNG-размеры совпадают. Master-файлов в `public` нет |
| Primary `#C74412`, белый текст CTA, зелёный только в brand assets | Pass | Вычисленный фон CTA `rgb(199, 68, 18)`, текст `rgb(255, 255, 255)`. В `src` нет зелёных цветовых классов. Лайм остаётся внутри поставленного PNG логотипа |
| Inter локально, Arial как временный fallback | Pass | `@font-face` указывает на `/assets/fonts/inter-latin-wght-normal.woff2`. Стек: Inter, Arial, sans-serif. При открытии единственный хост `127.0.0.1:4174`. Offline-тест M4/M5 видит Inter со статусом loaded |
| Сравнение 1440, 834 и 390 с эталонами при загруженном шрифте и 100% zoom | Pass | Координаты совпали с принятыми замерами M2. Скриншоты: [1440](verification/m5/grove-1440.png), [834](verification/m5/grove-834.png), [390](verification/m5/grove-390.png). Высота формы 918/918/962 px — принятое отличие карточек услуг 72 px. На 834 фото на y=340 — принятый перенос текста |
| Ширины 320, 360, 640, 768, 1024, 1280, 1920 | Pass | На всех десяти ширинах, включая 390 и 834, `scrollWidth` равен ширине окна. Календарь на 320, 360, 390, 768, 1024 и 1440 остаётся внутри viewport. Privacy dialog открыт на 1440: у него есть заголовок, фокус не уходит наружу, Escape его закрывает. Ширина панели ограничена `max-width` и `calc(100vw - 32px)` |
| Header, logo plate, форма | Pass | От 1024 px header 104, plate 200×72. Ниже 1024 header 88, plate 170×60. На 1440 форма x=840, y=152, ширина 520 |
| Колонки и 1024 | Pass | От 1024 две колонки. Ниже — одна. На 1024 заголовок 52/58, фото шириной 360, форма x=464 и шириной 520, правый край формы внутри окна |
| Mobile: скрыты nav и header CTA, скрыты hero benefits, h1 из двух строк | Pass | Ниже 1024 меню и «Request a wash» в header имеют `display: none`. Benefits скрыты. Видимые строки h1: «That fresh-car» и «feeling.» |
| Состояния карточек услуг | Pass | Выбранная карточка имеет рамку `rgb(199, 68, 18)`. Стрелки меняют выбор. Ошибка формы ставит `aria-invalid` |
| Высоты date/time, CTA и телефон | Pass | Date и time не ниже 48 px, CTA не ниже 52 px. На 1024 телефон-иконка не меньше 44×44 |
| Ошибки, handoff и offline увеличивают высоту, а не накрывают поля | Pass | Summary и ошибки полей идут в потоке документа. Offline-баннер стоит над заголовком формы. Handoff заменяет нижнюю часть карточки и оставляет поля заполненными. Это проверено сценариями booking и PWA |
| Footer: актуальный год и подпись о фото | Pass | Текст года берётся из `Europe/Dublin` и на дату проверки даёт «© 2026 Grove Car Wash & Valet.». Подпись «Car photograph is illustrative and does not show our premises.» видна |

Ниже 320 px, то есть на layout viewport 195 px после zoom 200% для окна 390 px, логотип может сжаться, а подпись основной кнопки может перенестись. На утверждённых ширинах от 320 px эти правила не действуют, замеры M2 сохраняются.

#### Доступность

| Пункт | Статус | Подтверждение |
|---|---|---|
| Tab/Shift+Tab, стрелки radio, Enter/Space | Pass | Первый Tab попадает на skip-link, Enter переносит фокус на main. С выбранной услуги Shift+Tab возвращает на дату, затем на radio; следующий Tab идёт на дату, имя, телефон и notes и пропускает disabled time. Стрелки с удержанием 50 мс меняют услугу. Space выбирает сфокусированную услугу. Enter открывает календарь и privacy |
| Skip-link и единственный h1 | Pass | На всех проверенных ширинах один `h1`. Skip-link виден при фокусе за счёт `focus:not-sr-only` |
| Labels даты, времени, имени, телефона и notes | Pass | У даты и времени есть `aria-labelledby`. Имя, телефон и notes находятся по доступному имени из визуально скрытого `label for` |
| Ошибки связаны с полем, summary озвучивается, фокус на первой ошибке | Pass | Пустой submit показывает «Please check the highlighted fields.», фокус на дате, у даты `aria-invalid=true` и текст «Choose a preferred date.» |
| Dialog: title, description, trap, Escape, возврат фокуса | Pass | Privacy показывает заголовок «How we use your details». Восемь Tab оставляют фокус внутри dialog. Escape возвращает фокус на кнопку, которая его открыла |
| Календарь закрывается Escape и выбором, фокус возвращается на date | Pass | Escape после открытия возвращает фокус на `#preferred-date`. Выбор дня проверяется сценарием формы |
| Zoom 200% и увеличенный шрифт, reduced motion | Pass | Zoom 200% проверен как layout viewport: 1440→720, 834→417, 390→195. Поля и кнопка на месте, высота не меньше 44 px, горизонтального scroll нет. Это не запуск физического телефона. Корневой `font-size` зафиксирован на 16px, поэтому системный размер шрифта браузера не раздувает rem-отступы и не прячет поля; сам текст интерфейса задан в px. `prefers-reduced-motion: reduce` даёт `scroll-behavior: auto` и нулевую длительность transition |
| Contrast | Pass | Белый текст на primary и текст `#161719` на белом не ниже 4.5:1. Рамка поля `#858b94` на белом не ниже 3:1. Кольцо фокуса использует тот же `#C74412` |

#### Время

Production передаёт текущее время. Тесты передают `now` аргументом и не меняют часовой пояс ОС. Год 2026 в интерфейсе не зашит: год footer считается по Ирландии.

| Тест | Статус | Подтверждение |
|---|---|---|
| Старт: Mini Valet, пустые date/time, time disabled | Pass | e2e `starts with Mini Valet` |
| Tue 8 Dec 2026, 09:00:00 Ireland, первый старт 10:00 | Pass | unit `starts today an hour after an exact minute` |
| 09:00:01, первый старт 10:30 | Pass | unit `rounds a partial minute` |
| 16:30, сегодня нет старта | Pass | unit `disables today when the lead is past the last start` |
| Wed 9 Dec, 09:00–17:00 шаг 30 | Pass | unit `lists the full working day` |
| Fri 11 Dec, 09:00–18:00 шаг 30 | Pass | тот же unit |
| Sat 12 Dec, 09:00–16:30 шаг 30 | Pass | тот же unit |
| Sun 13 Dec и Mon 14 Dec disabled | Pass | тот же unit и `inspectRequestDate` = closed |
| today+90 доступен, если рабочий день; +91 нет | Pass | unit `includes the 90th calendar day` |
| Браузер America/Los_Angeles, расчёт Europe/Dublin | Pass | unit сравнивает Dublin 09:00 и Los Angeles 01:00; e2e фикстура проходит в timezone Playwright `America/Los_Angeles` |
| 27 и 30 Mar 2027, DST | Pass | unit `keeps 09:00 Ireland time on both sides of daylight saving` |
| 23 и 26 Oct 2027, DST | Pass | тот же unit |
| Смена даты очищает time и сохраняет контакты | Pass | e2e `changing the date clears the time` |
| Возврат вкладки после lead | Pass | e2e `rejects a time that has fallen inside the 60 minute lead` |
| Новые ирландские сутки | Pass | e2e `drops yesterday after the Ireland date changes` |

#### Валидация и текст

| Пункт | Статус | Подтверждение |
|---|---|---|
| Unicode-имена 2–80 code points | Pass | unit принимает `Áine O’Neill` и `Иван Петров` |
| Короткое имя, телефон короче 7 или длиннее 15 цифр, буквы в телефоне, notes 301 | Pass | unit даёт тексты из `content.en-IE.json`; e2e невалидный submit не открывает WhatsApp |
| `+353 (86) 074-3323` валиден и сохраняется в сообщении | Pass | unit и фикстура e2e |
| Emoji — один code point, surrogate не режется | Pass | unit notes |
| `&`, `+`, `?`, переносы и Unicode не ломают query | Pass | e2e `keeps unicode and symbols inside one encoded text parameter` |
| Control characters отклоняются, LF разрешён, CRLF нормализован | Pass | unit `rejects control characters` |
| `<script>` остаётся текстом | Pass | тот же unit и e2e |
| Нет цен, длительности, рейтинга, отзывов и свободных слотов | Pass | Этих блоков нет в контенте и в проверенных экранах |

#### WhatsApp

| Пункт | Статус | Подтверждение |
|---|---|---|
| Invalid не открывает внешнее окно | Pass | e2e invalid submit, URL страницы без `wa.me` |
| Valid открывает один `wa.me` с номером 353860743323 | Pass | e2e фикстура, переход перехвачен до сети |
| Текст совпадает с шаблоном | Pass | unit и `acceptance-fixtures.json` |
| Один `encodeURIComponent` | Pass | unit `encodes the recipient URL once` |
| `window.open` в жесте, без await перед ним | Pass | вызов синхронный в обработчике submit; тест возвращает `null` |
| `null` из `window.open` не считается блокировкой | Pass | панель всё равно показывает готовность сообщения |
| Форма не очищается; текст Finish in WhatsApp, не Sent/Confirmed | Pass | e2e handoff |
| Редактирование закрывает панель, следующий URL берёт новые значения | Pass | e2e `editing closes the old handoff` |
| Copy success, denied и unsupported | Pass | e2e: запись в clipboard, отказ и отсутствие API показывают выделяемое сообщение |
| Новые окна `noopener`/`noreferrer`, Send оператору не нажимался | Pass | Facebook и Directions имеют `rel`. WhatsApp-переход в тестах обрывается. В чат ничего не отправлено |

#### PWA, сеть и данные

| Пункт | Статус | Подтверждение |
|---|---|---|
| Production build создаёт manifest и SW, precache в лимите | Pass | `sw.js` и `workbox-2fbc6a65.js` созданы, 2768.74 KiB при лимите 2 MiB на файл |
| Иконки 192, 512, 180, 32, 16 | Pass | SHA-256 и размеры PNG совпали с manifest. e2e читает размеры отданных файлов |
| Maskable-метка не обрезается кругом или squircle ОС | Not checked | Файл `icon-maskable-512.png` сверен по байтам. Как его обрежет маска iOS или Android, на устройстве не смотрелось |
| Первый online, затем offline reload: оболочка, фото, шрифт, контакты | Pass | e2e offline reload. Сеть выключена через Playwright, не физически |
| Offline: CTA disabled, поля редактируются, online сам ничего не отправляет | Pass | e2e offline и возврат сети |
| Установка только в поддержанном режиме, standalone скрывает ссылку | Pass | e2e: без prompt ссылки нет; синтетический prompt показывает ссылку; standalone её скрывает. Системный диалог ОС не появлялся |
| iOS-инструкция и Chromium prompt отдельно, unsupported без фиктивной ошибки | Pass для эмуляции | Текст инструкции проверен подменой user agent iPhone и iPadOS. Реальный Safari не запускался. Отказ синтетического prompt ошибкой не считается |
| Новый SW: Reload и Later не теряют черновик без явного Reload | Pass | Отдельный прогон двух production-сборок, описанный выше. Повторяется e2e, который на время теста меняет `sw.js` и затем восстанавливает его |
| Полей нет в storage, cookies, SW cache, logs, URL и сторонних запросах | Pass | e2e ищет имя и notes в localStorage, sessionStorage, cookie, URL, Cache Storage и IndexedDB |
| Первый заход не обращается к Google Fonts, Facebook, Maps, WhatsApp или analytics | Pass | На открытии `/` единственный хост `127.0.0.1:4174` |
| Нет обещания работы при первом холодном offline-открытии | Pass | e2e `does not show the app on a first visit made while offline` |

### Запуск и сборка

Нужны Node 24.14.0 и npm 11.9.0. В каталоге проекта:

```text
npm ci
npm run dev
```

Сайт разработки открывается на `http://127.0.0.1:5173/`. Для проверки поставки:

```text
npm run typecheck
npm test
npm run build
npm run preview
```

Preview слушает `http://127.0.0.1:4173/` или порт, переданный после `--`. Браузерные тесты сами поднимают preview на порту 4174 и запускаются командой `npm run test:e2e`. Каталог `dist` — это корневая статическая сборка для HTTPS-хостинга. Её не нужно собирать заново на сервере, если выкладываются уже готовые файлы.

### Что остаётся сделать владельцу перед публичным запуском

Эти пункты не проверены на физических устройствах и на production-хостинге. Эмуляция в Edge их не заменяет.

- Назначить домен и провайдера. Сборку выкладывать в корень сайта по HTTPS. Публикация сейчас не выполнена.
- Проверить заголовки хостинга: `Cache-Control` для `index.html`, manifest и `sw.js`; долгий cache для хешированных JS/CSS; `Content-Type`; `X-Content-Type-Options`; `Referrer-Policy`; CSP из документа 06. На локальном preview сертификат и эти заголовки не проверялись. Проверен Content-Type manifest на preview.
- Открыть установленное приложение на реальном телефоне: системный prompt, реальный iOS Safari и вид maskable-иконки в круге или squircle.
- Вручную открыть целевой чат WhatsApp и убедиться, что `https://wa.me/353860743323` принадлежит нужному оператору. Агент сообщение не отправлял.
- Утвердить production-текст privacy с фактическим провайдером и правилами хранения переписки WhatsApp. При необходимости задать `closedDates` и абсолютные OG/canonical URL. До этого домен в метаданные не подставлен.

`npm audit` сообщает о 4 moderate advisory в транзитивных пакетах. Версии не менялись: прямые зависимости закреплены спецификацией.
