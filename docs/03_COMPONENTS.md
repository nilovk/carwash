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
