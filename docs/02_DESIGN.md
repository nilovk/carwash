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

## Согласованные уточнения после M2

Проверка начального состояния 2 декабря 2026 принята. Остальной дизайн не меняется. Скриншоты ниже — дополнительный визуальный эталон начального состояния рядом с изображениями в `design/`:

- `verification/m2/grove-1440.png`
- `verification/m2/grove-834.png`
- `verification/m2/grove-390.png`

Допустимые отличия от координат эталонных изображений:

- Высота карточки услуги 72px при вертикальном padding 14px, строках 16/22 и 14/20 и рамке 2px допустима. 64px остаётся минимумом; карточка по-прежнему растёт при переносе текста и увеличении масштаба.
- На ширине 834px естественный перенос основного текста hero допускает смещение фото вверх на 24px относительно координаты эталонного изображения. Это одна строка основного текста, а не отдельный сдвиг композиции.
