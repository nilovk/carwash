# 08. Критерии приёмки

Реализующий агент составляет фактический отчёт pass/fail по каждому пункту. Непроведённая проверка не считается pass. Не отправлять сообщения реальному оператору. Browser-тесты перехватывают WhatsApp open/navigation и проверяют URL/текст без реальной отправки.

## Сборка

- [ ] Node/npm соответствуют .nvmrc и packageManager.
- [ ] Первый `npm install` завершён; lockfile сохранён; clean `npm ci` успешно воспроизводит install.
- [ ] `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` проходят.
- [ ] Нет недекларированных runtime dependencies, @latest, дополнительных тем или duplicate React.
- [ ] Все двенадцать shadcn-файлов происходят из указанного commit; импорты адаптированы; MIT notice сохранён.
- [ ] Console не содержит ошибок и не выводит значения полей.

## Дизайн

- [ ] Logo/photo/PWA/OG bytes совпадают с asset manifest; новые картинки не созданы.
- [ ] Цвет primary `#C74412`, белый текст CTA и зелёный только в brand assets.
- [ ] Inter загружается локально. При неуспехе временный Arial fallback не ломает layout; после загрузки используется Inter.
- [ ] Сравнены desktop1440, tablet834 и mobile390 с эталонами, со шрифтом загруженным и100% zoom.
- [ ] Дополнительно проверены320,360,640,768,1024,1280,1920px. Нет горизонтального scroll, clipped labels, перекрывающихся popover/modal.
- [ ] Header104/88, logo plate200×72/170×60, form/card/padding/gap по tokens.
- [ ] На desktop две колонки; ниже1024 одна. На1024 hero headline52px и left360px помещаются; две колонки не создают overflow.
- [ ] Mobile скрывает header nav/CTA и hero benefits; h1 из двух утверждённых строк.
- [ ] Service cards selected/hover/focus/invalid совпадают с состояниями.
- [ ] Date/time controls h48; CTA h52; phone/icon-links доступны в44×44.
- [ ] Error/handoff/offline состояния увеличивают высоту, а не накладываются на controls.
- [ ] Footer содержит актуальный год и подпись об иллюстративном фото.

## Доступность

- [ ] Полная форма проходится Tab/Shift+Tab; radio меняется стрелками; Enter/Space работают по назначению.
- [ ] Skip link видим при focus, переносит фокус к main; h1 единственный.
- [ ] Дата/время/name/phone/notes имеют настоящие доступные labels, даже если visually hidden.
- [ ] Ошибки связаны с control; summary озвучивается; first error получает focus.
- [ ] Dialog имеет title/description, trap focus, Escape и восстановление focus.
- [ ] Календарь закрывается Escape/выбором, возвращает focus date trigger.
- [ ] Zoom200% и системный увеличенный шрифт не скрывают поля/кнопки; reduced motion отключает плавную прокрутку.
- [ ] Проверено contrast: primary/white и body/white минимум4.5:1; границы/focus3:1 где применимо.

## Тесты времени: фиксированный now

Для чистых тестов `getRequestDates/getRequestTimes` получают now как параметр; production передаёт реальное время. Нельзя менять timezone ОС для тестов или захардкодить2026 в UI.

| Тест | Ожидается |
|---|---|
| На старте | Mini Valet выбран; date/time пустые; time disabled |
| Tue8Dec2026,09:00:00 Ireland | Первый предпочтительный старт сегодня10:00 |
| Tue8Dec2026,09:00:01 Ireland | Первый старт10:30 |
| Tue8Dec2026,16:30 Ireland | Сегодня нет start>=17:30; дата disabled |
| Wed9Dec2026 future | 09:00…17:00, шаг30 |
| Fri11Dec2026 future | 09:00…18:00, шаг30 |
| Sat12Dec2026 future | 09:00…16:30, шаг30 |
| Sun13Dec / Mon14Dec2026 | Даты disabled |
| today+90 | Доступна, если рабочий день; +91 disabled |
| Browser America/Los_Angeles, серверUTC | Результат тот же для Europe/Dublin |
| 27Mar2027 и30Mar2027 вокруг DST | Расписание остаётся9:00 по Ireland time, weekday/lead корректны |
| 23Oct2027 и26Oct2027 вокруг DST | То же, без fixed UTC offset |
| Смена даты | Time сбрасывается, контакты сохраняются |
| Возврат вкладки после истечения lead | Устаревший time очищен/отклонён, автоперехода нет |
| Новые ирландские сутки | min-date обновляется, вчерашнее не отправляется |

## Валидация и текст

- [ ] Валидны Unicode names (например `Áine O’Neill`, `Иван Петров`) при2–80 code points.
- [ ] Однобуквенное/пустое имя, телефон<7/>15цифр, буквы телефона и notes301code points дают точные ошибки.
- [ ] Телефон `+353 (86) 074-3323` валиден; исходный читабельный формат сохраняется в message.
- [ ] Emoji считается одним code point; нет broken surrogate и обрезки половины emoji.
- [ ] `&`, `+`, `?`, переносы и Unicode в полях не меняют WhatsApp query структуру.
- [ ] Control characters отклоняются, LF в notes разрешён; CRLF нормализован.
- [ ] `<script>` и HTML в notes выводятся как текст и не исполняются.
- [ ] Нет цен, длительности, выдуманного рейтинга, отзывов или свободных слотов.

## WhatsApp

- [ ] При invalid не открывается внешнее окно.
- [ ] При valid открывается один URL wa.me с номером353860743323.
- [ ] Декодированный text точно соответствует шаблону и включает услугу, дату, Ireland time, имя, телефон, notes/Not provided.
- [ ] Один encodeURIComponent, нет двойного кодирования.
- [ ] Открытие происходит в user gesture, без await перед window.open.
- [ ] Возврат null из window.open не выдаёт ложное сообщение о блокировке.
- [ ] После перехода форма не очищается; отображается Finish in WhatsApp, а не Sent/Confirmed.
- [ ] Редактирование закрывает старый panel, следующий URL использует новые значения.
- [ ] Copy success/denied/unsupported покрыты; отказ показывает readonly selectable message.
- [ ] Новые окна имеют noopener/noreferrer; никакого тестового Send оператору.

## PWA, сеть и данные

- [ ] Production build создаёт manifest и SW без ошибки precache size.
- [ ] Иконки192/512/180/32/16 имеют точные размеры; maskable mark не обрезается в круге/squircle.
- [ ] Первый online visit, затем offline reload: shell, фото, шрифт и контакты доступны.
- [ ] Offline CTA disabled, поля можно заполнить; online не вызывает автоматическую отправку.
- [ ] Установка доступна только в поддержанном browser mode; standalone скрывает link.
- [ ] iOS инструкции и Chromium prompt проверены отдельно; unsupported не показывает фиктивную ошибку.
- [ ] При новом SW Reload/Later не теряет draft без явного Reload.
- [ ] Нет полей в storage, cookies, SW cache, logs, URL страницы или сторонних запросах.
- [ ] Initial network не обращается к Google Fonts, Facebook, Maps, WhatsApp или analytics.
- [ ] Нет ложного обещания работы при самом первом холодном offline открытии.

## Передача

Отдать исходники, lockfile, dist и `IMPLEMENTATION_REPORT.md` с датой, средой, выполненными командами, результатами и скриншотами эталонных ширин. Отдельно перечислить непроверенное. Подготовить сборку к root HTTPS-hosting, но не публиковать. Владелец назначит домен/провайдера и выполнит ручную проверку целевого WhatsApp-чата.
