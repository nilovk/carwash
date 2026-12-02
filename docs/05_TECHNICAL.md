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
