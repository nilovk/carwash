# Grove Car Wash & Valet — полная спецификация реализации

Версия1.0,2 декабря2026. Сводная копия документов комплекта. При передаче агенту приложить весь ZIP с assets и spec.


# Задание реализующему агенту

Реализуй Grove Car Wash & Valet строго по этому комплекту. Создай одну адаптивную страницу на React, TypeScript, Vite, Tailwind и shadcn/ui. Используй готовые файлы из `assets/`, тексты из `spec/content.en-IE.json`, данные из `spec/business.json` и зависимости из `spec/package.json`.

## Обязательный порядок

1. Прочитай README и все девять документов в `docs/`.
2. Проверь контрольные суммы и полноту assets. Открой desktop, tablet, mobile и лист состояний.
3. Создай проект с закреплёнными зависимостями. Не используй `@latest`, `^` или `~` для прямых зависимостей. Создай и сохрани `package-lock.json`; далее используй `npm ci`.
4. Возьми перечисленные компоненты shadcn/ui из закреплённого commit. Внеси только предусмотренные замены импортов и оформления. Сохрани их MIT-лицензию.
5. Собери страницу в установленном порядке разделов. Не добавляй разделы, тексты, цены или функции.
6. Реализуй валидацию, расписание, формирование сообщения и переход в WhatsApp по документу 04.
7. Подключи PWA по документу 06. Проверь offline и обновление с несохранённой формой.
8. Проведи проверки из документа 08 и сравнение с эталонами на заданных ширинах.
9. Отдай исходники, `dist/`, lockfile и краткий фактический отчёт о проверках. Не публикуй сайт и не отправляй тестовые заявки реальному оператору.

## Полномочия и ограничения

- Не принимай новых продуктовых, дизайнерских или контентных решений. Все решения перечислены в комплекте.
- Не генерируй, не ищи и не заменяй фото, логотипы, иконки PWA или социальную обложку. Используй поставленные байты.
- Не перерисовывай логотип в CSS, текстом, emoji или приблизительным SVG. Используй прозрачный PNG на заданной тёмной подложке.
- Не добавляй backend, CRM, авторизацию, онлайн-оплату, автоматическую отправку, аналитику, cookie-баннер, карты-встраивания, чат-виджет или внешние шрифты.
- Не устанавливай стороннюю тему. Не меняй оранжевый на зелёный. Зелёный разрешён только внутри брендовых файлов.
- Не заменяй окно WhatsApp фиктивным уведомлением об отправке. Открытие приложения не подтверждает доставку.
- Не подставляй выдуманный домен, длительность услуг, свободные слоты, рейтинг или отзывы.
- Если файл отсутствует, источник недоступен, закреплённый пакет нельзя установить или обнаружено противоречие, опиши конкретный блокер владельцу. Не выбирай альтернативную библиотеку, фотографию, функцию или трактовку самостоятельно.
- Внутренние имена переменных и декомпозиция, не меняющие контракты и результат, остаются обычной инженерной работой. Это не разрешение переосмысливать спецификацию.

## Краткий сценарий

Клиент выбирает одну из трёх услуг, желаемые дату и время по местному времени Ирландии, указывает имя и телефон, при необходимости примечание. Валидная форма открывает `https://wa.me/353860743323?text=...` в новой вкладке или приложении. Клиент сам отправляет сообщение. Оператор отвечает и подтверждает запись. Сайт не считает время занятым или заявку доставленной.



---

# 01. Продукт и объём первой версии

## Цель

Собрать англоязычную заявку на автомобильную мойку или valet и передать её клиентом оператору через WhatsApp. Клиент указывает предпочтение по времени, а не бронирует гарантированно свободный слот. Успех сайта — корректно подготовленное сообщение; факт отправки и ответ оператора происходят в WhatsApp.

## Зафиксированная структура страницы

| Порядок | Идентификатор | Содержание |
|---|---|---|
| 1 | `site-header` | Логотип, три якоря на desktop, телефон, кнопка формы |
| 2 | `main-content` | Hero, фото и форма; две колонки от 1024px, одна ниже |
| 3 | `booking` | Карточка формы; находится внутри основной секции |
| 4 | `services` | Легенда/группа трёх услуг внутри формы; отдельного каталога нет |
| 5 | `how-it-works` | Три коротких шага |
| 6 | `find-us` | Адрес, телефон, email, Facebook, часы и ссылка маршрута |
| 7 | `site-footer` | Бренд, copyright, privacy, условная установка PWA, подпись фото |

`#services` прокручивает к группе услуг внутри формы. `#booking` — к заголовку формы. Названия услуг не должны дублироваться отдельными коммерческими карточками ниже.

## Включено

- Одна услуга из трёх; Mini Valet выбран изначально.
- Date picker и список предпочтительного времени.
- Имя, телефон, необязательное поле автомобиля/комментария.
- Валидация, inline-ошибки, доступное управление с клавиатуры.
- Переход по WhatsApp click-to-chat с полным сообщением.
- Копирование сообщения и повторное открытие WhatsApp как fallback.
- Контакты и расписание, подтверждённые владельцем.
- PWA, offline-оболочка после первого открытия, предложение обновления.
- Модальные окна privacy и инструкции установки, без отдельных страниц.

## Не включено

Пользовательские аккаунты, операторский кабинет, CMS, серверная база, CRM, email-рассылки, автоматические уведомления, расчёт стоимости, выбор размеров автомобиля, длительность/ресурсные ограничения услуг, календарная синхронизация, онлайн-оплата, фотографии клиентов, отзывы, рейтинги, галерея, карта iframe, аналитика, рекламные пиксели и cookie consent. Не добавлять эти функции как «улучшения».

## Контракты навигации

Логотип и skip-link ведут к `#main-content`; skip-link переводит фокус на main. Header CTA ведёт к `#booking` и фокусирует первый radio только при активации пользователем, без смены выбора. Phone — `tel:`; email — `mailto:`; Facebook и Directions — внешние ссылки с `target="_blank" rel="noopener noreferrer"`. Внешние ссылки имеют визуально скрытое дополнение `opens in a new tab` для screen reader. У CTA WhatsApp другая механика, описанная в документе 04.

Внизу документа или при неизвестном pathname показывать компактное состояние Not found в общей оболочке. Не нужен router: проверка `window.location.pathname === '/'` достаточна, hash используется только для якорей. Глубокие пути на хостинге возвращают index.html и выводят этот экран; `/assets/*` не переписывать.

## Решение о публикации

Реализующий агент должен создать проверенную сборку и исходники. Домен и провайдер не заданы; следовательно, публикация не входит в его задание. Это фиксированная граница, а не предложение агенту выбрать хостинг. Проект должен быть переносимым на любой статический HTTPS-хостинг с корневым base path `/`.



---

# 02. Финальный дизайн

## Концепция и источники истины

Сохранить утверждённую композицию: светлая страница, крупный заголовок и автомобиль слева, форма справа, оранжевые действия. Логотип заменить новым бело-зелёным из комплекта. Использовать `spec/design-tokens.json` для всех числовых значений. Финальные artboard-файлы находятся в `design/`; они являются статическими чертежами, не UI-прототипом.

Цвет действий уточнён до `#C74412`: это тёмный тёплый оранжевый, сохраняющий направление макета и достаточный контраст с белым текстом обычного размера. Старый яркий оранжевый из изображения в чате не копировать автоматически. Зелёный остаётся только в растровом логотипе и иконках бренда. Не вводить зелёные кнопки, градиенты, свечение или тёмную тему.

## Общие правила

- Белый фон; section Find us использует `surfaceMuted`; footer — `darkSurface`.
- Контейнер `width: min(1280px, calc(100% - 2 * gutter))`, по центру.
- От 1024px gutter=40px; от 640 до 1023px gutter=32px; 360–639px gutter=20px; до 359px gutter=16px.
- Body: Inter 16px/24px, weight 400. Локальный variable WOFF2 входит в комплект. `font-display: swap`, weight 100 900, font style normal. `font-optical-sizing: none` для стабильных метрик.
- Body margins=0; border-box для всех элементов. `min-width:0` у grid-детей. Не делать фиксированную высоту страниц или основных разделов.
- Все body/field тексты минимум 16px; регулярные подписи 14px; только вспомогательные строки 13px. Textarea и input всегда 16px, включая mobile, чтобы iOS не увеличивала масштаб.
- Не применять автоматическое letter-spacing к body и полям. Hero и заголовки используют отдельные токены.
- Scroll — обычный документ. Header не sticky; нет плавающей WhatsApp-кнопки или нижней фиксированной CTA.
- Основные controls 48px высотой, CTA 52px. Нажимаемые иконки минимум 44×44px.
- Цвет hover и border меняются за 120ms. Нет появляющихся букв, параллакса, marquee, видео, WebGL или постоянно движущихся элементов.

## Header

Высота 104px на desktop и 88px ниже 1024px. Белый фон, нижняя граница border. Flex align-center.

Логотип: контейнер 200×72px desktop, 170×60px ниже 1024px; фон `#161719`, radius8, внутренний padding8. Изображение `grove-logo-800.png`, object-fit contain, полные пропорции без обрезки. Это единственный вариант header logo. Картинка прозрачная с белой надписью — на белый фон напрямую её не ставить.

Desktop: logo слева; меню flex gap28, text14/20 weight500; справа phone с иконкой20 и текстом16/24, затем CTA высотой44 с padding16. Пространство распределить `justify-between`; расстояние между тремя группами минимум24. На ширинах 1024–1199 скрыть только видимый текст телефона, оставив доступную icon-link44. Header CTA сохраняется. На ширинах ниже1024 скрыть меню и Header CTA; справа только телефон44. Hamburger не создавать: нижняя страница короткая, навигация доступна обычной прокруткой.

## Основной раздел от 1024px

Начало через48px после header, конец через64px после самой высокой колонки. Grid: `minmax(0,1fr) 520px`, gap64, align-items start. При1440px контейнер от x=80 до1360; левая колонка696px, правая520px, начало формы x=840. При1024px контейнер944px; left360px, right520px, gap64. Header/main/footer используют одну ось контейнера.

Hero:

1. Eyebrow13/20 weight700, primary, tracking0.6.
2. Через24px h1. При ширине>=1280:64/70 weight800, tracking−2.2; при1024–1279:52/58, tracking−1.6. Три фиксированные строки из JSON. В первой строке только `fresh-car` оранжевый, остальные слова ink.
3. Через24px основной текст18/28, mutedText; max-width600px. Обычный перенос, не вставлять `<br>` в copy.
4. Через24px готовое фото: ширина колонки, aspect-ratio16/9, object-fit cover, object-position42%50%, radius16. Loading eager, fetchpriority high, decoding async, width/height атрибуты по файлу. Не растягивать и не отражать.
5. Через20px benefits flex gap32, иконки24 primary, label14 weight500; между benefit-парами вертикальный separator высотой24.

## Основной раздел ниже 1024px

Одна колонка. При640–1023px содержимое main ограничено680px и центрировано. От header до eyebrow32px. Hero tablet52/58; ниже640px40/44; до359px34/38. Две фиксированные строки `That fresh-car` / `feeling.`. Строку `Made simple.` на этих ширинах не показывать и не оставлять скрытым дубликатом h1 для screen reader.

Eyebrow13/20, gap16 до h1, gap20 до body16/24, gap24 до фото16/9. Benefits скрыты на этих ширинах. Через24px после фото — форма. При640–1023px карточка формы max-width520px и центрирована; ниже640px полная ширина контейнера. После формы48px до следующей секции.

## Карточка формы

Белый фон, border1, radius16, тень card из tokens, padding28px от640px и padding20px ниже640px. Заголовок не переносить искусственно; размер28/36. Верхние элементы: eyebrow, gap8, h2, gap8, intro16/24; gap24 до услуг.

Группа услуг: SR-only legend `Choose a service`; три одинаковые radio-card по полной ширине с gap10. Минимальная высота64px, padding14px по вертикали и16px по горизонтали. Radio18px; gap14 до текста; заголовок16/22 semibold, описание14/20 muted. Вся карточка нажимаема. Внутренние тексты не задают фиксированную высоту; карточка растёт при zoom/переносе.

Состояния карточек:

| Состояние | Фон | Border | Radio |
|---|---|---|---|
| Обычное | white | controlBorder | controlBorder, пустой |
| Hover | surfaceMuted | mutedText | без выбора |
| Выбрано | primaryTint | primary | primary с белым центром |
| Выбрано + hover | primaryTintHover | primary | выбран |
| Keyboard focus | как текущее | текущий + внешнее кольцо2px/offset3 | текущий |
| Disabled | surfaceMuted, opacity0.55 | border | disabled |

Группа даты: gap24 после services; видимая легенда14/20 semibold; gap10 до двух равных колонок с gap12. Date button и Select trigger высотой48px, иконка18 слева, chevron16 справа только у time; text16/24. Подписи `Preferred date` и `Preferred time` визуально скрыты, но связаны с control. Date input не использовать как поле свободного текста.

Ниже640px placeholder сокращается до `Date` / `Time` по compact-строкам JSON. Выбранная дата отображается как `d MMM` (например `10 Dec`), а полная дата остаётся в aria-label и WhatsApp-сообщении. От640px дата `d MMM yyyy`. Disabled time ниже640px видимо показывает `Time`, а доступное описание — `Choose a date first`. Это предотвращает переносы текста внутри48px controls на телефонах320–390px.

Подсказка времени: gap8, text14/20 muted. Минимально2 строки допустимы; фиксированную высоту не задавать.

Группа details: gap24; видимая легенда14/20, gap10. От640px name и phone стоят в двух равных колонках с gap12; ниже640px друг под другом с gap12. Индивидуальные labels визуально скрыты, соответствующие placeholder видимы. Не использовать placeholder вместо доступного имени.

Textarea: gap12 после row, высота64px минимум, resize vertical, max visual height180px затем scroll; placeholder из JSON. Её label и ограничение длины доступны screen reader; при фокусе под textarea появляется notesHelp14/20 и счётчик `N/300`, не перекрывающие текст. Поле не нужно делить на отдельные make/model.

CTA: gap20 после последнего элемента details, width100%, height52px, primary, border0, radius8, MessageCircle20 слева и gap10. Белый текст16/24 semibold. Подпись gap10, text13/20 muted, text-align center. Privacy text-button — gap8, 13/20 underline, нажимаемая область44px по высоте. До первого перехода кнопки Copy нет.

## Состояния поля и формы

| Состояние | Спецификация |
|---|---|
| Empty | Border controlBorder, white; placeholder mutedText; date/time пустые |
| Focus | Border primary, outline2px primary offset3; без изменения layout |
| Filled | Тот же фон; текст ink |
| Disabled time | surfaceMuted, opacity0.6; текст `Choose a date first` |
| Invalid | Border error; inline error14/20 error, gap6; `aria-invalid=true` |
| Offline | Над формой блок surfaceMuted с WifiOff20, border; текст из JSON; CTA disabled с offlineButton |
| Handoff | Форма остаётся; после CTA появляется блок primaryTint с заголовком и fallback по документу04 |
| Copy failed | Добавляется readonly textarea с полным сообщением; выделение вручную, содержимое не обрезать |

Ошибки увеличивают высоту карточки. Не зарезервировать невидимые большие пустые места и не позиционировать ошибку absolute. Summary перед первой группой появляется только после ошибочного submit; цвет error, иконка CircleAlert18, role alert. Form не заменяется success-screen.

## Calendar popover

Компонент shadcn Calendar, mode single, locale enIE, неделя с понедельника. Popover align start, side bottom, offset8, padding12, radius12, border1, shadow popover. Сетка7 колонок, cell40×40px, заголовок16/24 semibold, weekday13/20 muted. Single month. Назад/вперёд icon-button40, без dropdown year/month. Header месяц `December 2026`.

Selected day: primary + white + radius8. Today, если не выбран: primaryTint + ink, тонкая primary-граница. Disabled: mutedText opacity0.45, cursor not-allowed. Outside days видимы muted, но дни в допустимом диапазоне кликабельны по общим правилам; переход месяца при выборе разрешён. Focus ring2/offset2. Никаких точек, процентов занятости или цветной доступности услуг.

При viewport320px popover не шире `calc(100vw - 32px)`, cell36px; при>=360px cell40. Collision padding16, не создавать горизонтальный scroll. Выбор даты закрывает popover и возвращает фокус date trigger. Escape закрывает, выбор keyboard поддержан базовым компонентом.

## Select времени

Radix Select через shadcn. Content position popper, align start, sideOffset8, ширина trigger, min-width140, max-height256px, scroll. Item44px минимум,16/24; check16 у текущего выбора. Состояния white/hover surfaceMuted, selected primaryTint. Никаких badges `Available` и счётчиков мест.

## How it works

Белый фон, border-top и border-bottom. Desktop: padding32px 0, grid `272px repeat(3,minmax(0,1fr))`, gap24; заголовок28/34 weight700 в две строки; шаги отделены вертикальной линией border, padding-left24. Иконки28 primary; gap12 до текстовой группы; название16/22 semibold, описание14/20 muted.

Ниже1024px: padding32px0, заголовок сверху, gap24 до шагов. От640px три равные колонки, без вертикальных separator. Ниже640px три строки одна под другой с gap24; иконка28 слева, текст справа, gap16. Декоративные номера не добавлять.

## Find us

Фон surfaceMuted, padding48px0 desktop и40px0 mobile. Контейнер desktop grid `1fr 1fr`, gap64. Левая колонка: eyebrow, gap8, h2, gap12 body, gap20 address16/24; затем phone, email, Facebook тремя строками с gap12, иконки20 primary; gap20 до Directions outline button48. Все длинные контакты `overflow-wrap:anywhere`. Правая колонка: белая card padding24 radius16 border; heading20/28 semibold; gap20 до4 rows расписания; rows min-height44, space-between, text16/24; closed uses muted, без красной тревоги. Note14/20 muted через16px.

Ниже1024px: одна колонка gap32, card полной ширины. Нет map iframe, схематичной карты или фотографий помещения.

В карточке часов при ширине viewport<360px каждый ряд делится на две строки: название дня14/20, gap4, часы16/24; row min-height64. На остальных ширинах две колонки остаются рядом, включая390px.

## Footer

Фон darkSurface, white text, padding28px0; desktop logo plate200×72 слева, справа location и ссылки privacy/условная Install app, gap24. Второй ряд через20px: copyright и фото disclaimer13/20 darkMutedText. Ниже640px одна колонка, gap20, logo170×60, ссылки wrap сgap20, нижние строки каждая на новой строке. Тёмная plate сливается с фоном footer, border не добавлять.

## Модальные окна

Privacy: shadcn Dialog, overlay rgba(0,0,0,0.5), panel max-width560, width calc(100vw−32px), max-height85dvh, overflow-y auto, radius16, padding24 desktop/20mobile; h2 24/32, body16/24 gap16, X44 справа сверху. Не использовать внешний iframe. Ловушка фокуса и восстановление фокуса базового компонента обязательны. Install help использует тот же Dialog, max-width440.

## Допустимые отклонения реализации

Цвета и assets — точное совпадение. Размеры controls, radius, контейнер, gap — до2 CSS px при100% масштабе. Метрики текста и переносы могут отличаться до4px из-за растеризации, но copy и заданные строки h1 не меняются. При zoom200% и увеличенном системном шрифте доступность важнее совпадения координат: разрешено растягивание секций, переносы, дополнительные строки. В иных случаях агент не должен «улучшать» макет.

Внешние декоративные границы card/sections используют `border=#D9DBDF`. Границы интерактивных inputs, textarea, date/time triggers, radio и choice cards используют отдельный `controlBorder=#858B94`, чтобы пустой control был различим на белом фоне. Ошибочное наследование светлой декоративной границы на controls исправить согласно этому правилу.



---

# 03. Готовые компоненты и правила адаптации

## Закреплённая база shadcn/ui

Репозиторий: https://github.com/shadcn-ui/ui

Commit: `c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7`, дата commit 30 ноября 2026 года. Стиль: **new-york-v4**, Tailwind4, Radix UI. Не выбирать Base UI, React Aria, другой стиль или текущий main. В исходниках этого commit `cn` импортируется из пакета `cn`; в этом проекте заменить все такие импорты на `@/lib/utils`. Сам пакет `cn` не устанавливать.

Шаблон неизменяемой ссылки на каждый компонент:

`https://github.com/shadcn-ui/ui/blob/c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7/apps/v4/registry/new-york-v4/ui/{file}.tsx`

Взять ровно перечисленные файлы в `src/components/ui/`. Менять `@/registry/new-york-v4/ui/` на `@/components/ui/` во всех внутренних импортах. Сохранить оставшиеся импорты, export-имена, ARIA, focus management и базовую механику. Разрешены только заданные здесь className/tokens overrides. Скопировать корневой LICENSE upstream в `THIRD_PARTY_NOTICES/shadcn-ui-LICENSE`.

| Файл | Экспорты/вариант | Применение | Обязательная адаптация |
|---|---|---|---|
| `button.tsx` | Button, default / outline / ghost / link | CTA, date trigger, ссылки-кнопки, controls | Высоты52/48/44; primary/hover из tokens; uniform focus2/offset3 |
| `card.tsx` | Card, CardHeader, CardContent | booking и hours | padding и gap назначить явно; radius16, border1, заданная тень только у booking |
| `input.tsx` | Input | name, phone | h48, text16, radius8, px14, без dark-варианта |
| `textarea.tsx` | Textarea | notes и manual-copy | min-height64, text16, radius8; copy readonly h160 |
| `label.tsx` | Label | доступные подписи | индивидуальные labels name/phone/notes/date/time sr-only; legends видимые |
| `radio-group.tsx` | RadioGroup, RadioGroupItem | три service choice cards | controlled, name=service, orient vertical, radio18, card64+ |
| `calendar.tsx` | Calendar | одна дата в popover | mode single, locale enIE, weekStartsOn1, ячейки40/36, без диапазона |
| `popover.tsx` | Popover, Trigger, Content | date picker | align start, offset8, collisionPadding16; focus при закрытии |
| `select.tsx` | Select, Trigger, Value, Content, Item | время | controlled; disabled до выбора даты; item44; maxHeight256 |
| `dialog.tsx` | Dialog, Trigger, Content, Header, Title, Description, Close | privacy / install | maxWidth560/440; close44; правильные title/description |
| `separator.tsx` | Separator | benefits и steps | декоративный aria-hidden; border из tokens |
| `alert.tsx` | Alert, AlertTitle, AlertDescription | offline и handoff | стили из документа02; никакого `success` о доставке |

Не устанавливать `form`, `badge`, `sheet`, `drawer`, `tabs`, `toast`, `sonner`, `carousel`, `command`, `navigation-menu`: в финальном дизайне они не используются. Форма — нативный `form` + `fieldset/legend`, React Hook Form и Zod. Не добавлять пакет ради одноразового container.

## Получение закреплённых исходников

Реализующий агент получает исходники из commit, а не генерирует их по описанию и не использует CLI с плавающим registry. Можно выполнить стандартный git sparse checkout с точным hash; список файлов выше окончательный. Сначала проверить доступность commit и каждого файла. Если источник недоступен, сообщить о блокере, а не заменить Radix нативным input под видом установленного shadcn.

Для восстановления каталогизации допустим `components.json` со значениями: style=`new-york`, rsc=false, tsx=true, iconLibrary=`lucide`, css=`src/styles.css`, cssVariables=true, baseColor=`neutral`, aliases components=`@/components`, ui=`@/components/ui`, utils=`@/lib/utils`, lib=`@/lib`, hooks=`@/hooks`. Это служебная настройка, не новая тема. shadcn не является runtime npm-пакетом; его исходники находятся внутри проекта.

## Роль 21st.dev

Выбранный композиционный референс — Hero Section by Moumen Soliman:

https://21st.dev/@moumensoliman/components/hero-section-shadcnui

Он помог выбрать Hero-композицию; исходник на площадке требует бесплатного аккаунта и использует framer-motion. В финальном комплекте принято решение **не устанавливать этот блок и motion**: анимация не нужна, а точная статическая сетка зафиксирована в документе02 и макетах. Hero реализуется обычной CSS Grid-композицией существующих элементов. Это окончательное решение автора спецификации, а не выбор, оставленный агенту. Не заявлять, что код 21st.dev включён или лицензирован в проекте.

## Иконки

Использовать только именованные импорты из `lucide-react@1.86.0`. Stroke width1.8, fill none, stroke currentColor, linecap/linejoin round. Иконки декоративные aria-hidden=true; доступное имя назначается родительской ссылке/кнопке. Не загружать sprite с внешнего CDN.

| Место | Иконка | Размер CSS |
|---|---|---:|
| Header phone | Phone | 20 |
| Hero benefit / шаг1 | CarFront | 24 / 28 |
| Hero benefit2 | UserRound | 24 |
| Date trigger / шаг2 | CalendarDays | 18 / 28 |
| Time trigger | Clock3 | 18 |
| Основная CTA / шаг3 | MessageCircle | 20 / 28 |
| Select chevron | ChevronDown | 16 |
| Calendar arrows | ChevronLeft, ChevronRight | 18 |
| Selected time | Check | 16 |
| Address | MapPin | 20 |
| Email | Mail | 20 |
| Social link | ExternalLink | 18 |
| Copy fallback | Copy | 18 |
| Offline | WifiOff | 20 |
| Error summary | CircleAlert | 18 |
| Modal close | X | 20, touch-target44 |
| Install link | Download | 18 |

У кнопки WhatsApp используется готовая нейтральная MessageCircle, а не перерисованный товарный знак WhatsApp. Надпись однозначно задаёт назначение. PWA/favicons и логотип поставляются отдельными готовыми PNG, не создаются из Lucide.

## Контракты локальных композиций

| Композиция | Вход | Результат |
|---|---|---|
| BrandLogo | placement header/footer | Один поставленный PNG на заданной plate, anchor main |
| BookingForm | business, content | RHF; без fetch/API/доставки |
| ServiceChoice | item, selected, error | RadioGroupItem + Label-card |
| DateField | value, min/max/disabled, onChange | Popover + Calendar; хранит YYYY-MM-DD |
| TimeField | options, value, disabled | Select; значения HH:mm |
| HandoffPanel | message, whatsappUrl | Alert, repeat link, Copy; без заявления об успехе |
| OpeningHours | четыре display rows | Card, никаких вычислений currently open |
| PrivacyDialog | content.privacy | Dialog; текст без сокращений |
| PwaControls | install/update/offline events | только заданные состояния |

Не добавлять приблизительные готовые блоки ради маркетинговой ссылки на библиотеку. Готовые компоненты отвечают за повторяемую механику; конкретная композиция и стили полностью определены этим комплектом.



---

# 04. Форма, время и WhatsApp

## Модель данных

| Поле | Тип в форме | Default | Ограничения |
|---|---|---|---|
| service | `car-wash \| mini-valet \| full-valet` | `mini-valet` | Только эти ID |
| preferredDate | `string`, YYYY-MM-DD | пусто | Ирландская календарная дата, допустимая по правилам ниже |
| preferredTime | `string`, HH:mm | пусто | Значение из заново вычисленного списка |
| name | string | пусто | trim,2–80 Unicode code points |
| phone | string | пусто | trim,7–15 цифр; разрешены один начальный +, пробелы, (), дефис |
| notes | string | пусто | trim,0–300 Unicode code points, перевод строки LF разрешён |

Zod-схема валидирует весь объект; текущие дата/время проверяются динамически в submit, а не один раз при загрузке приложения. Использовать `Array.from(value).length` для ограничения code points. HTML maxLength не должен обрезать emoji на половине surrogate pair; для notes maxLength не задавать, показывать счётчик и ошибку при превышении. Для name разрешены кириллица/диакритика/апостроф/пробелы; не вводить англоцентричный regex имени.

Phone: нормализовать пробелы по краям; затем regex `^\+?[0-9 ()-]+$`; дополнительно посчитать цифры `value.replace(/\D/g,'')`. Не конвертировать автоматически местный номер клиента в +353 и не проверять его наличие в WhatsApp. Сообщение сохраняет введённый формат.

Отклонять C0 control chars U+0000–U+001F и U+007F, кроме LF в notes. CRLF/CR сначала заменить на LF. В name/phone LF недопустим. В начале и конце всех полей выполнить trim. Никакого HTML из полей: выводить React text node/textarea value, не dangerouslySetInnerHTML.

Все поля остаются в памяти компонента. Не сохранять значения в URL страницы, localStorage, sessionStorage, IndexedDB, cookies, service worker или аналитику. После reload/закрытия draft теряется. Не добавлять remember me.

## Режим валидации

React Hook Form mode=`onSubmit`, reValidateMode=`onChange`, shouldFocusError=true. До первого submit ошибки не показывать. После ошибочного submit показывать summary и ошибки соответствующих полей, затем обновлять исправленные поля onChange. Радиогруппе назначить role/aria-invalid и error reference; focus направлять на активный radio. Дата, затем время, имя, телефон, notes — порядок поиска первого invalid.

Zod resolver использовать с `{ mode: 'sync' }`; сетевых/асинхронных refinements нет. Отправка не должна зависеть от API-запроса или таймера между нажатием CTA и открытием WhatsApp.

Тексты ошибок брать буквально из JSON. Ошибка service невозможна при обычном UI, но обрабатывается при повреждённом state. Disabled control не считать выбранным. Summary role alert; остальные inline-errors связаны через aria-describedby; не делать каждую ошибку отдельным assertive live region.

## Дата и часы

Источник истины: `business.timeZone = Europe/Dublin`, не timezone браузера клиента и не timezone хостинга. Основной формат UI `d MMM yyyy`, например `10 Dec 2026`; время24-hour `HH:mm`. Сообщение содержит полную дату с weekday/month и явную подпись Ireland time. Неделя с понедельника.

Исключение только визуальное: ниже640px date trigger показывает `d MMM`, пустые triggers — `Date` / `Time`, а полная дата и disabled-инструкция остаются доступными screen reader. В данных и сообщении сокращения не используются.

Для получения сегодняшней даты и минут суток использовать `Intl.DateTimeFormat('en-IE', {timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date())`. Не использовать `toISOString().slice(0,10)` для локальной даты и не парсить YYYY-MM-DD через `new Date(value)` для сравнения с местным полуночным временем.

Календарные расчёты weekday/addDays выполнять по UTC date-only с `Date.UTC(year,month−1,day)`; вывод календаря — через date-fns locale enIE. Это арифметика календарных дат, не преобразование часов слота в timezone браузера.

Правила, выбранные для MVP:

1. Диапазон: сегодня в Ирландии ... сегодня+90 календарных дней, обе границы включены.
2. Воскресенье и понедельник недоступны.
3. Рабочие часы строго из business.json; вторник–четверг09:00–17:30, пятница09:00–18:30, суббота09:00–17:00.
4. Шаг предпочтительного начала30минут, от открытия до закрытия−30минут включительно. Последние времена:17:00 Tue–Thu,18:00 Friday,16:30 Saturday.
5. Для сегодняшней даты время должно быть не раньше текущего ирландского времени+60минут. Учитывать секунды консервативно: ceil до следующей минуты, затем округлить вверх к30минутам. Например сейчас09:00:00 → earliest10:00;09:00:01 → earliest10:30.
6. Если сегодня после минимального lead нет ни одного времени, вся сегодняшняя дата disabled. Нельзя выбрать пустую дату и «ожидать доступности».
7. Это правила подачи пожеланий, а не вычисление длительности услуг или ёмкости мойки. Ни одна услуга не блокирует другие слоты, длительность не показывать.
8. Праздничные даты заранее не объявлены. `closedDates` из business.json — пустой массив; не выдумывать holiday closure. Рядом с часами есть инструкция связаться и проверить праздничный график. Последняя проверка у оператора.

Пересчитывать ограничения: при открытии date popover; при изменении даты; каждую минуту пока форма открыта; после возврата вкладки в visible; перед submit. Если выбранные дата/время стали недопустимы, очистить только time и показать соответствующий hint/error после взаимодействия. Если сама дата стала недопустимой (сменились сутки/диапазон/closedDates), очистить date и time. Имя/телефон/notes не менять.

После выбора другой даты всегда очищать time, даже если то же HH:mm формально существует: клиент должен явно подтвердить время новой даты. Не назначать первый слот автоматически. При открытии страницы поля даты/времени пустые; пример10 Dec2026 на макетах — только test fixture.

DST: часы работы начинаются после09:00; переход Ирландии происходит ночью и не создаёт дублирующихся бизнес-часов. Всё равно сравнивать именно Europe/Dublin, а не фиксированный UTC+0/+1. Tests обязаны включать даты по обе стороны перехода.

## Сообщение

UTF-8, LF между строками. Итоговый точный шаблон:

```text
Hello Grove Car Wash & Valet,

I’d like to request a visit.

Service: {serviceName}
Preferred date: {weekday}, {day} {month} {year}
Preferred time: {HH:mm} (Ireland time)
Name: {trimmedName}
Phone: {trimmedPhone}
Vehicle / notes: {trimmedNotesOrNotProvided}

Please confirm availability. Thank you!
```

Когда notes пустые, значение — `Not provided`. Названия услуг брать из business.json. Дата: `EEEE, d MMMM yyyy`, locale enIE, например `Thursday, 10 December 2026`. Не добавлять цену, продолжительность, ID заявки, timestamp или обещание подтверждения.

URL ровно:

`https://wa.me/353860743323?text=` + `encodeURIComponent(message)`

Не кодировать message дважды. Не помещать дополнительную информацию в phone path. Не использовать api.whatsapp.com как альтернативный маршрут, UA sniffing или автоматически отправляющий API.

## Submit и переход

1. Submit нажимается пользователем. Предотвратить нативный GET submit формы.
2. Если navigator.onLine=false, не открывать WhatsApp, показать offline state. Имя/данные не очищать.
3. Пересчитать расписание и валидировать поля.
4. При ошибке — summary, ошибки и focus на первое invalid; WhatsApp не открывать.
5. При валидной форме синхронно внутри обработчика пользовательского события вызвать `window.open(whatsAppUrl, '_blank', 'noopener,noreferrer')` либо активировать заранее подготовленную настоящую ссылку с теми же атрибутами. Не вставлять setTimeout/await fetch до открытия, чтобы не потерять user gesture.
6. Показать HandoffPanel на странице, сохранить исходные поля. Не использовать значение window.open для определения успеха: с noopener браузер вправе вернуть null и при успешном открытии.
7. HandoffPanel с aria-live=polite сообщает только, что сообщение готово. Тексты из JSON. Никогда не писать `Sent`, `Booked`, `Confirmed` или `Request received`.

Форма не отправляет сообщение оператору сама; автоматическое получение возможно лишь после нажатия Send самим клиентом в WhatsApp. Факт включения номера в комплект не проверяет его регистрацию в WhatsApp; проверка реального открытия нужного чата — ручной пункт перед запуском. Агенту запрещено отправлять тестовое сообщение оператору.

## HandoffPanel и fallback

Расположение: внутри карточки ниже обычного CTA/caption, перед privacy. Фон primaryTint, border primary с непрозрачностью25%, padding16, radius10. Заголовок16/22 semibold, body14/20. Кнопки `Open WhatsApp again` и `Copy request` — две строки на mobile, row от640px, height44. Первый — outline primary; второй — ghost. `Edit request` — text-button, закрывает panel и фокусирует service. Любое редактирование поля закрывает panel и удаляет старый prepared message из состояния.

Copy доступен и в offline, но только после повторной валидации имеющихся полей. Использовать `navigator.clipboard.writeText` по пользовательскому клику, обработать rejection. При успехе вывести copied13/20 в polite region; не автоскрывать за слишком короткое время (держать до изменения поля). При failure добавить readonly textarea с aria-label manualCopyLabel, полным message и selectable text; перевести туда фокус и выделить текст. Не применять устаревший execCommand и не читать clipboard.

Нет детектора доставки, таймера ожидания оператора, автоперезапуска WhatsApp или повторных автоматических открытий. На Android/iOS переход может открыть приложение; desktop может открыть WhatsApp Web. Поведение после внешнего перехода принадлежит WhatsApp.



---

# 05. Техническая спецификация

## Стек и фиксация

Node24.14.0, npm11.9.0. Точные версии прямых production/dev зависимостей — в `spec/package.json`. Перенести этот manifest в корень проекта без изменений. Это проверенный список опубликованных версий и peer-диапазонов, а не результат сборки приложения. Не заявлять, что интеграционная совместимость уже протестирована.

| Группа | Зависимости и назначение |
|---|---|
| UI runtime | react / react-dom19.3.1 |
| Styling | tailwindcss и @tailwindcss/vite4.3.5; tw-animate-css1.4.0 только для базовых shadcn transitions |
| Primitives | radix-ui1.8.1; исходники shadcn из закреплённого commit |
| Classes | class-variance-authority0.7.1, clsx2.1.1, tailwind-merge3.7.3 |
| Form | react-hook-form7.92.0, @hookform/resolvers7.0.10, zod4.6.7 |
| Dates | react-day-picker10.0.2, date-fns4.4.0; Intl для Europe/Dublin |
| Icons | lucide-react1.86.0, именованные импорты |
| Build | vite8.4.1, @vitejs/plugin-react6.3.1, typescript7.0.2 |
| PWA | vite-plugin-pwa2.0.0, workbox-build/workbox-window7.4.1 |
| Verification | vitest5.1.2 для чистых функций; @playwright/test1.65.2 для browser acceptance |

Optional peers Vite/React plugin (компилятор React, Babel, Sass, less и т. п.) не устанавливать: они не используются. `radix-ui` umbrella включает нужные primitives; не устанавливать параллельно отдельные @radix-ui/* пакеты. Шрифт поставлен файлом; @fontsource package в runtime не нужен.

Создать `.nvmrc` со строкой `24.14.0`, `.npmrc` со строками `save-exact=true` и `engine-strict=true`. Первый install — `npm install`; он создаёт lockfile для всех транзитивных зависимостей без ручного выбора. Сохранить lockfile в репозитории. Дальше только `npm ci`. Не выдумывать заранее integrity или package-lock: его создаёт npm в среде реализации.

## Файловая структура реализации

```text
public/
  assets/brand/         # только web variants и icons из комплекта
  assets/photos/        # hero-640.webp, hero-1280.webp, hero-1536.webp
  assets/fonts/         # inter-latin-wght-normal.woff2 и LICENSE
  assets/social/        # grove-og-1200x630.png
src/
  main.tsx
  App.tsx
  styles.css
  data/business.json
  data/content.en-IE.json
  components/ui/        # 12 исходников shadcn
  components/BrandLogo.tsx
  components/SiteHeader.tsx
  components/Hero.tsx
  components/BookingForm.tsx
  components/ServiceChoice.tsx
  components/DateField.tsx
  components/TimeField.tsx
  components/HandoffPanel.tsx
  components/HowItWorks.tsx
  components/FindUs.tsx
  components/SiteFooter.tsx
  components/PrivacyDialog.tsx
  components/PwaControls.tsx
  components/ErrorBoundary.tsx
  lib/utils.ts
  lib/booking-schema.ts
  lib/booking-time.ts
  lib/whatsapp.ts
  hooks/use-online.ts
  hooks/use-pwa.ts
  vite-env.d.ts
tests/
  booking-time.test.ts
  whatsapp.test.ts
e2e/
  booking.spec.ts
  layout.spec.ts
  pwa.spec.ts
index.html
vite.config.ts
tsconfig.json
components.json
package.json
package-lock.json
.nvmrc
.npmrc
THIRD_PARTY_NOTICES/
```

Не копировать master PNG1536 и документацию в public: в production только web-варианты из `spec/assets-manifest.json`. Root `assets/` комплекта должен отображаться в `public/assets/` один к одному. В исходниках JSON импортируются, а не запрашиваются через fetch.

## Конфигурация

- TypeScript: strict=true, jsx=react-jsx, target=ES2022, lib DOM/DOM.Iterable/ES2022, module=ESNext, moduleResolution=Bundler, noEmit=true, resolveJsonModule=true, allowImportingTsExtensions=false, skipLibCheck=true, baseUrl='.', paths `@/*`→`src/*`. Include src,vite.config.ts. Test config отдельно при необходимости, без ослабления strict.
- Vite base='/', resolve alias @ на абсолютный src, plugins строго react(), tailwindcss(), VitePWA(...). build.target=['es2022','chrome120','edge120','firefox121','safari17']; sourcemap=false; assetsInlineLimit=0, чтобы manifest/SW имели реальные asset paths. `dist` — output.
- React StrictMode при разработке. Один createRoot. Не использовать SSR, Next, React Server Components, Suspense-data fetching, router или state manager.
- ErrorBoundary вокруг App; fallbacks — system strings. Ошибки не отправлять внешнему сервису и не логировать введённые поля.
- styles.css: `@import 'tailwindcss'; @import 'tw-animate-css';` затем локальный @font-face, supplied CSS tokens, базовые правила и локальные композиции. Не импортировать внешний CSS/CDN.
- Utility cn — clsx + twMerge; единственный локальный helper. Нет необходимости устанавливать одноимённый пакет cn.

## Состояние

RHF управляет полями; локальный React state — popover, dialogs, handoff message, online/install/update. Derived values (доступные для запроса часы, выбранное название услуги, message/url) вычислять из model. Не дублировать их в постоянном хранилище. Сброс default только при reload; переходы по якорям сохраняют форму.

## Доступность

Один h1; booking, steps и contact — h2; служебные окна DialogTitle; нативные fieldset/legend. DOM reading order совпадает с мобильной композицией: Hero, фото, booking, steps, contact, footer. Не менять этот порядок через positive tabindex. Все focus indicators видимы. Radio keys, календарь и Select сохраняют базовую механику Radix/DayPicker. `aria-describedby` соединяет hint и error.

Цвет ошибки не единственный сигнал: текст обязателен. Значок выбора radio различим. При reduced motion отключить smooth scroll и transition animation, сохранив моментальную смену цветов. На200% zoom не должно быть скрытых controls. Модальное окно не уводит фокус в фон и закрывается Escape. У logo alt полное имя бизнеса; повторный footer logo может иметь alt='' если рядом видимый текст бренда не дублируется ненужно.

## Производительность и внешние запросы

Self-hosted WOFF2 preload с as=font,type=font/woff2,crossorigin. Hero preload не дублировать разными URL; `<img srcSet>` сsizes `(min-width:1024px) calc(min(1280px,100vw - 80px) - 584px), (min-width:640px) 680px, calc(100vw - 40px)`; для<360px фактический gutter16 учесть в sizes через первую max-width ветвь. Hero loading=eager, остальные brand images обычные eager (малый вес), OG не запрашивается самим UI.

В нормальном открытии сайта не должно быть запросов к Google Fonts, Facebook, Google Maps, WhatsApp, image CDN, аналитике или third-party APIs. Внешний запрос появляется только при соответствующем клике пользователя. Не делать prefetch/preconnect к WhatsApp. Не добавлять iframe и embed.

## SEO и метаданные

Title/description/OG text из content JSON; lang=en-IE; OG image URL пока относительный `/assets/social/grove-og-1200x630.png`. При публикации владелец добавит абсолютный site origin. Не подставлять домен из другой задачи. Пока домен не задан, canonical/og:url/sitemap с выдуманным URL не создавать. До production публикации preview возвращает X-Robots-Tag noindex; публичный production index/follow — отдельный запуск, не решение агента.

Для первой версии JSON-LD не добавлять, чтобы не включить неподтверждённые geo/reviews/priceRange. Контакты уже доступны в HTML. Copyright год — текущий в Europe/Dublin, не захардкоженный2026 навсегда.



---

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



---

# 07. Контент и готовые материалы

## Контент

`spec/content.en-IE.json` — окончательный английский copy для всех видимых состояний, metadata, aria labels и ошибок. `spec/business.json` — названия услуг, описания, контакты, график и правила запроса. Не переводить на русский, не переписывать copy, не добавлять рекламные обещания. Пользователь подтвердил три услуги без цен; краткие описания в комплекте — нейтральное содержание, без конкретного состава обработки, материалов и длительности.

Вся пунктуация сохраняется, включая apostrophe/curly apostrophe, & и дефисы. Имена полей JSON — не экранный текст. Цифры, даты и имя клиента из тестовых макетов не являются production defaults. Строки с `{year}` и значения WhatsApp-шаблона подставляются кодом; прочие строки выводятся буквально. Copy `opens in a new tab` допустим как стандартное невидимое дополнение ссылок, заданное документом01.

Не размещать `React`, `shadcn`, `21st.dev`, `PWA`, `MVP`, `demo`, `prototype`, `operator dashboard`, номера задач или советы разработчику в интерфейсе клиентов. Сведения о технологии находятся только в документации.

## Assets

Все окончательные файлы, размеры, hash и назначения перечислены в `spec/assets-manifest.json`. Корень paths `assets/` переносится в public без переименования. Пользоваться web-вариантами; masters оставлять в исходном комплекте документации. Сохранить регистр имён и расширения.

| Группа | Файлы | Правило |
|---|---|---|
| Логотип | `assets/brand/grove-logo-master.png`, `grove-logo-800.png`, `grove-logo-400.png` | Прозрачный PNG, бело-зелёный; header и footer только на dark plate |
| Фотография | `assets/photos/hero-master.png`, `hero-640.webp`, `hero-1280.webp`, `hero-1536.webp` | Одна и та же фотография во всех responsive размерах, без отражения/перекрашивания |
| PWA | `assets/brand/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon-180.png` | Полностью готовые размеры; maskable — отдельный файл с безопасными полями |
| Browser | `assets/brand/favicon-32.png`, `favicon-16.png`, `favicon.ico` | Использовать все нужные link rel, не генерировать другую монограмму |
| Social | `assets/social/grove-og-1200x630.png` | Готовая social-card, не рендерить заново на сервере |
| Font | `assets/fonts/inter-latin-wght-normal.woff2`, `LICENSE` | Self-hosted variable Inter100–900, Latin; не внешний Google Fonts запрос |

Логотип — готовый растровый вариант по пользовательскому образцу, не SVG-оригинал. Не создавать fake SVG с приблизительно набранной надписью. Качества поставленных размеров достаточно для заданного200px логотипа и2×/3×экранов. Если в будущем потребуется печатный SVG, это отдельная дизайнерская работа, не задача агента реализации.

## Происхождение и подписи

Фото создано в этой задаче как иллюстрация, не как документальная съёмка мойки. Никаких утверждений, что на нём Grove или клиентский автомобиль. Подпись footer из JSON обязательна. Логотип создан в этой задаче по предоставленному пользователем референсу. Исходный старый бело-оранжевый логотип из Facebook и старые фотографии не входят в web-assets и не должны использоваться.

Inter получен из официального npm-пакета `@fontsource-variable/inter@5.3.0`, архив `inter-5.3.0.tgz`; оригинальная SIL Open Font License включена рядом. Пакет не надо устанавливать снова. Lucide загружается как pinned dependency, исходная лицензия сохраняется в lockfile/package notices. shadcn исходники — MIT, см. документ03. Не заявлять, что сторонний код 21st.dev включён: он использован только как визуальный референс.

## Alt и смысловое использование

Hero alt берётся из JSON и явно обозначает иллюстрацию. Logo alt полное имя компании. Иконки Lucide декоративны; смысл передаёт label/text. OG image alt из metadata. Не делать фото кликабельной галереей. Если фото не загрузилось, сохранить зарезервированный aspect-ratio и спокойный фон surfaceMuted с обычным alt; не заменять внешней картинкой.

## Готовность комплекта

Архив не требует доступа к переписке, image generator, Photoshop или платному UI-store. В нём есть все необходимые визуальные материалы. Реализующий агент получает код библиотек механически из закреплённого upstream и npm-зависимости из точного manifest; ему не нужно выбирать новые компоненты или иллюстрации.



---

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



---

# 09. Решения, источники и пределы проверки

## Подтверждено пользователем 2 декабря 2026 года

| Данные/решение | Источник |
|---|---|
| Первая задача — дизайн и документация, не строительство сайта | Прямое уточнение пользователя |
| React, PWA, максимум готовых компонентов | Исходное задание |
| Английский интерфейс | Ответ пользователя |
| Канал заявки WhatsApp | Ответ пользователя |
| Новая чистая версия логотипа по приложенному бело-зелёному образцу | Приложенный референс и последующее подтверждение |
| Оранжевые акценты сайта сохранить | Ответ пользователя |
| Grove Car Wash & Valet | Пользователь предоставил имя |
| The Grove, Galway Rd, Baylough, Athlone, Co. Westmeath | Пользователь предоставил адрес |
| +353 86 074 3323 / 086 074 3323 | Пользователь предоставил телефон в ответ на вопрос о данных WhatsApp |
| grovecarvalet@gmail.com | Пользователь предоставил email |
| Facebook grovecarwash | Пользователь предоставил ссылку |
| Tue–Thu9:00–17:30, Fri9:00–18:30, Sat9:00–17:00, Sun–Mon closed | Пользователь предоставил график |
| Car Wash, Mini Valet, Full Valet, без цен | Дополнительное явное подтверждение пользователя |

Не трактовать текущий статус Facebook `Open` или сторонние каталоги как замену подтверждённому графику. Номер получателя фиксирован, но наличие WhatsApp-профиля/имя чата не проверено отправкой или входом. До запуска требуется ручная проверка владельцем.

## Решения автора комплекта

Автор спецификации выбрал: Node/npm и точные зависимости; закреплённый shadcn commit; светлую тему; Inter; тёмный orange для контраста; lime только в логотипе; три neutral service descriptions; Mini Valet default; отсутствие prices; date horizon90дней; lead60минут; шаг30минут; последний preferred start за30минут до закрытия; чисто клиентский click-to-chat; без background submit/storage/analytics; root static bundle без публикации; privacy dialog вместо отдельной страницы. Эти решения уже приняты и описаны, агент их не выбирает заново. Они не являются утверждениями о реальной длительности или мощности мойки.

## Первичные технические источники

| Назначение | Источник |
|---|---|
| Компоненты shadcn, неизменяемая база | https://github.com/shadcn-ui/ui/commit/c1ead5c92572ce6e95dc7bb3221feaf2b3aa59a7 |
| Radio choice cards | https://ui.shadcn.com/docs/components/radix/radio-group |
| Calendar | https://ui.shadcn.com/docs/components/radix/calendar |
| Date Picker composition | https://ui.shadcn.com/docs/components/date-picker |
| Hero visual reference, source не включён | https://21st.dev/@moumensoliman/components/hero-section-shadcnui |
| React | https://react.dev/versions |
| Vite | https://vite.dev/guide/ |
| PWA registration/update | https://vite-pwa-org.netlify.app/guide/ |
| Form | https://react-hook-form.com/ |
| Validation | https://zod.dev/ |
| Tailwind | https://tailwindcss.com/docs/installation/using-vite |
| Radix | https://www.radix-ui.com/primitives/docs/overview/introduction |
| DayPicker | https://daypicker.dev/ |
| Icons | https://lucide.dev/ |
| Font family/license | https://github.com/google/fonts/tree/main/ofl/inter |
| Font bytes | https://registry.npmjs.org/@fontsource-variable/inter/5.3.0 |
| WhatsApp click-to-chat | https://faq.whatsapp.com/5913398998672934 |

Точные версии проверены 2 декабря2026 в официальных JSON package records `https://registry.npmjs.org/{package}/{version}`. Scoped имена сохраняют @scope/package. Основные peer dependencies проверены по metadata: React DOM требует React19.3.1; React plugin6.3.1 поддерживает Vite8; Tailwind Vite4.3.5 и PWA2.0.0 поддерживают Vite8; RHF7.92 совместим с resolver7.0.10 и Zod4; Radix и DayPicker допускают React19; Vitest5.1.2 допускает Vite8 и Node24. Метаданные не заменяют реальный install/build.

## Проверки готовых материалов

Готовые raster masters созданы в этой задаче и экспортированы в точные web/PWA размеры. Artboards — статическая документация с выбранными токенами и реальными assets. Файлы открыты для визуальной проверки; машинные manifest/checksums проверяют наличие и целостность. Ни один файл не означает, что приложение уже реализовано.

## Что не выдумано

Юридическое наименование/регистрационный номер бизнеса, Eircode, координаты, точная длительность каждого вида valet, цены, химические средства, гарантии, отзывы, время ответа оператора, holiday closure, сроки хранения переписки и владелец WhatsApp-профиля не установлены. Они не используются в публичном copy. Провайдер и домен не заданы; агент отдаёт сборку и не публикует её. Если понадобится публичный выпуск, это отдельный набор эксплуатационных сведений владельца, см. документ06.
