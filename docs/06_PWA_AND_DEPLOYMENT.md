# 06. PWA и выпуск

## Манифест

Использовать `spec/manifest.webmanifest`. Значения: id/start_url/scope='/', display='standalone', orientation='any', lang='en-IE', theme_color/background_color='#161719'. Иконки any192/512 и отдельная maskable512, apple-touch180, favicons32/16. Все файлы уже готовы. Не заменять полным мелким логотипом app icon.

## VitePWA

`strategies:'generateSW'`, `registerType:'prompt'`, `injectRegister:null`, `manifest` — данные supplied manifest. React hook из `virtual:pwa-register/react` регистрирует worker в production и выводит controlled update UI. `devOptions.enabled=false`.

Workbox: cleanupOutdatedCaches=true, globPatterns=['**/*.{js,css,html,woff2,webp,png,ico,webmanifest}'], globIgnores=['**/*-master.*','**/design/**','**/docs/**'], maximumFileSizeToCacheInBytes=2097152, navigateFallback='/index.html'. Assets master не находятся в public, значит не должны попадать в precache. navigateFallbackDenylist для `/assets/` и будущих `/api/`; runtimeCaching=[]; offlineAnalytics=false. Не кешировать WhatsApp или API-ответы. skipWaiting=false, clientsClaim=false до явного обновления пользователем.

Обновление UI hook: когда needRefresh=true, показывать небольшой уведомляющий Alert внизу документного потока перед footer; текст из JSON. Buttons Reload и Later44px. Reload вызывает updateServiceWorker(true) только после явного нажатия; copy предупреждает о потере несохранённого draft. Later скрывает panel для текущего события. Не перезагружать приложение автоматически при focus/online и не создавать повторяющийся таймер обновления. Проверку новых версий выполнять при первой загрузке, затем один раз при возвращении вкладки в visible, с интервалом не чаще1часа; никаких loop retries.

## Offline

После первого успешного посещения shell, локальный шрифт, фото и contacts доступны offline из precache. При самом первом открытии без сети это не гарантируется. Если navigator.onLine=false: показать offlineBanner в карточке до title или послеintro (точное место — перед services); менять CTA на offlineButton и disabled. Поля можно заполнить; draft в памяти. После online CTA возвращается, но ничего не отправляется автоматически. Copy fallback, телефон и просмотр контактов не блокировать.

SW не хранит имена, телефоны, notes, prepared messages или историю действий. Локальное копирование в clipboard — только по клику. Никакой background sync/отложенной отправки. Отсутствие сети не выдавать за успешно принятую заявку.

## Установка

Не показывать большой install-banner при входе. Footer link Install app появляется только если доступен сохранённый beforeinstallprompt event или если обнаружен iOS Safari в browser mode. В standalone/установленном приложении hide. На остальных платформах при отсутствии возможности hide, без ошибки.

Android/Chromium: клик Footer Install app запускает сохранённый event.prompt по user gesture; результат dismissal не трактовать как ошибку. После accepted link убрать. iOS Safari: открыть маленький Dialog с точными инструкциями из JSON; не имитировать системный prompt. Определение iOS/iPadOS включает Macintosh+maxTouchPoints>1, standalone определяется matchMedia('(display-mode: standalone)') или navigator.standalone. Это единственный разрешённый platform-specific UI.

## Файлы и заголовки статического хостинга

Развёртывание подкорневое не поддерживается без нового задания; root '/'. HTTPS обязателен для PWA и Clipboard. На localhost API можно тестировать, но это не проверка production-сертификата.

| Ресурс | Cache-Control |
|---|---|
| index.html, manifest, sw.js | no-cache |
| хешированные build JS/CSS | public,max-age=31536000,immutable |
| assets с читаемыми именами | public,max-age=86400 |

Content-Type корректный для JS, CSS, WOFF2, WebP, PNG, webmanifest. `Service-Worker-Allowed: /` допустим для sw.js; scope root и так совпадает. SPA rewrite не должен возвращать HTML вместо отсутствующего JS/image. Для unknown path возвращать shell с Not found UI. Header `X-Content-Type-Options:nosniff`, `Referrer-Policy:strict-origin-when-cross-origin`. Не писать пользовательские поля в access logs сайта: их нет в его URL или запросах.

Для static hosting CSP: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'. style unsafe-inline необходим Radix positioning; в script unsafe-inline не включать. Внешние top-level ссылки и window.open не запрещаются connect-src. Если конкретный хостинг не поддерживает заголовки, сообщить владельцу; не менять модель приложения.

## Перед публичным запуском

Это задачи владельца выпуска, не незаполненные дизайнерские решения: назначить домен/провайдера; проверить, что WhatsApp chat открывает нужного оператора; утвердить production privacy/hosting notice с фактическим провайдером и правилами хранения WhatsApp-переписки; при необходимости задать closedDates; указать абсолютные OG/canonical URLs. Не публиковать, пока эти внешние сведения не заданы. Предоставляемый privacy copy точно описывает поведение формы, но не выдумывает неизвестную политику хранения бизнеса.
