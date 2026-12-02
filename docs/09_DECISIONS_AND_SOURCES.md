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
