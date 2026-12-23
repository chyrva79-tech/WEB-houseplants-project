# Модель даних каталогу «Зелений дім»
 
Дані зберігаються в `src/data.ts` як масив `plants` типу `readonly Plant[]`; після збірки компілятор кладе результат у `js/data.js`. Типи оголошені в `src/types/plant.ts`. Назви полів збігаються з назвами в коді.
 
| Поле | Тип | Тип TypeScript | Призначення |
|---|---|---|---|
| `id` | рядок | `string` (`readonly`) | ідентифікатор для адреси `details.html?id=…` |
| `plantCode` | рядок | `string` | внутрішній код у форматі `MON-001` |
| `addedAt` | дата `yyyy-mm-dd` | `string` | коли рослину додали до каталогу |
| `title` | рядок | `string` | коротка назва для картки й хлібних крихт |
| `fullTitle` | рядок | `string` | повна назва для сторінки рослини |
| `light` | `bright`, `diffused`, `shade` | `LightLevel` | вимоги до світла, від них залежить колір бейджа |
| `watering` | число | `number` | через скільки днів поливати |
| `maxHeight` | число | `number` | максимальна висота, см |
| `repotMonth` | число 1–12 | `number` | найкращий місяць пересадки, назву дає `Intl.DateTimeFormat` |
| `repotMonths` | масив чисел | `readonly number[]` | усі місяці, придатні для пересадки |
| `petSafe` | логічне | `boolean` | чи безпечна рослина для котів і собак |
| `toxicNote` | рядок або `null` | `string \| null` | чим небезпечна; заповнюють, коли `petSafe` хибне |
| `summary` | рядок | `string` | короткий опис у картці |
| `description` | рядок | `string` | повний опис, показується за кнопкою й на сторінці рослини |
| `image`, `imageSmall` | шлях | `string` | фото 800 px і 320 px для `srcset` |
| `imageAlt` | рядок | `string` | альтернативний текст, описує вміст фото |
| `careBySeason` | об’єкт за сезонами | `Record<Season, SeasonCare>` | догляд за порами року: `{ watering, light, lightText }` |
 
`LightLevel` – це `'bright' \| 'diffused' \| 'shade'`, `Season` – `'spring' \| 'summer' \| 'autumn' \| 'winter'`. Обидва типи виведені з масивів `LIGHT_LEVELS` і `SEASONS`, оголошених через `as const`. `NewPlant` – це `Omit<Plant, 'id'>`: запис без ідентифікатора, який ще не отримав його від каталогу.
 
## Відгук
 
Тип `NewReview` з `src/types/review.ts` описує дані форми відгуку.
 
| Поле | Тип TypeScript |
|---|---|
| `authorName` | `string \| null` |
| `email` | `string` |
| `phone` | `string \| null` |
| `ownedSince` | `string` |
| `repottedAt` | `string` |
| `rating` | `number \| null` |
| `careDifficulty` | `number \| null` |
| `comment` | `string` |
| `agree` | `boolean` |
 
## Стан фільтрів
 
`FilterState` з `src/types/filter-state.ts`: `query` – `string`, `light` – `LightLevel \| 'all'`, `sort` – `SortKey` (`'name' \| 'water-asc' \| 'water-desc' \| 'height-desc'`).
 