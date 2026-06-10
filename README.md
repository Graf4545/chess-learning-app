# Обучение шахматам (Chess Learning App)

Веб-приложение для изучения правил шахмат, прохождения уроков и практики на интерактивной доске.

## Содержание

- [Технологии](#технологии)
- [Структура проекта](#структура-проекта)
- [Запуск](#запуск)
- [Как устроено приложение](#как-устроено-приложение)
- [Модули и функции](#модули-и-функции)
- [Данные и хранение](#данные-и-хранение)
- [Генерация задач (пазлы)](#генерация-задач-пазлы)

---

## Технологии

- **React 19** + **TypeScript**
- **Vite 7** — сборка и dev-сервер
- **React Router 7** — маршрутизация
- **Tailwind CSS** — стили
- Без бэкенда: пользователи и прогресс хранятся в `localStorage`

---

## Структура проекта

```
chess-learning-app/
├── index.html
├── package.json
├── src/
│   ├── main.tsx              # Точка входа, рендер App
│   ├── App.tsx                # Корневой компонент → AppLayout
│   ├── index.css              # Глобальные стили, Tailwind
│   ├── app/
│   │   └── AppLayout.tsx      # Роутер, Header, обёртка AuthProvider
│   ├── contexts/
│   │   └── AuthContext.tsx   # Контекст авторизации (логин/регистрация/сброс пароля)
│   ├── components/
│   │   └── layout/
│   │       └── Header.tsx    # Шапка: навигация, вход/выход
│   ├── pages/                 # Страницы по маршрутам
│   │   ├── HomePage.tsx
│   │   ├── LessonsPage.tsx
│   │   ├── LessonDetailPage.tsx
│   │   ├── PracticePage.tsx
│   │   ├── ConstructorPage.tsx
│   │   ├── RulesPage.tsx
│   │   ├── ProgressPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   └── ForgotPasswordPage.tsx
│   └── features/
│       ├── chess/            # Шахматная логика (без React)
│       │   └── logic.ts      # Доска, ходы, шах/мат/пат, рокировка, en passant
│       ├── chessboard/       # UI доски
│       │   ├── types.ts      # Piece, Square, PieceType, PieceColor
│       │   ├── ChessSquare.tsx
│       │   ├── ChessBoard.tsx       # Играемая доска с начальной позицией
│       │   └── PieceDemoBoard.tsx   # Демо одной фигуры (ходы по клеткам)
│       ├── constructor/
│       │   └── BoardConstructor.tsx # Редактор позиции + режим «Играть»
│       └── practice/         # Практика и задачи
│           ├── types.ts      # Типы заданий (BasicTask, AdvancedTask, MateIn1/2/3)
│           ├── tasks.ts      # Базовые задачи + проверка ответов
│           ├── openPuzzlesLoader.ts # Загрузка задач из openPuzzles.json
│           ├── openPuzzles.json     # Мат в 1/2/3 (генерируется скриптом)
│           ├── PracticeBoard.tsx    # Доска для заданий (режимы: placement, move_target, ходы)
│           └── TaskView.tsx         # Страница одной задачи + проверка + навигация
├── scripts/
│   ├── generate-open-puzzles.mjs  # Генерация openPuzzles.json из Lichess CSV
│   ├── README-PUZZLES.md
│   └── lichess_db_puzzle.csv      # (скачивается отдельно)
└── README.md
```

---

## Запуск

```bash
# Установка зависимостей
npm install

# Режим разработки
npm run dev

# Сборка для продакшена
npm run build

# Просмотр собранной версии
npm run preview
```

Генерация задач «мат в 1/2/3» (опционально):

```bash
npm run generate:puzzles
```

Требуется предварительно положить `scripts/lichess_db_puzzle.csv` (см. `scripts/README-PUZZLES.md`).

---

## Как устроено приложение

### Маршруты

| Путь | Страница | Описание |
|------|----------|----------|
| `/` | HomePage | Главная, доска для игры |
| `/lessons` | LessonsPage | Список уроков |
| `/lessons/:id` | LessonDetailPage | Урок по ID (1–7), текст + демо доска |
| `/practice` | PracticePage | Список заданий: базовые + мат в 1/2/3 |
| `/constructor` | ConstructorPage | Примеры (шах, мат, пат) + свободная расстановка |
| `/rules` | RulesPage | Текстовые правила шахмат |
| `/progress` | ProgressPage | Статистика (уроки, задачи) для авторизованных |
| `/login`, `/register`, `/forgot-password` | Соответствующие страницы | Авторизация |

Вся навигация и общий layout задаются в `AppLayout.tsx` (React Router + `AuthProvider` + `Header`).

### Авторизация

- **AuthContext** (`contexts/AuthContext.tsx`): хранение текущего пользователя в state и в `localStorage` (ключ `chess_learning_user`).
- Регистрация и логин работают без сервера: пользователи хранятся в `localStorage` под ключом `chess_learning_users` (массив с `id`, `email`, `password`, `name`).
- Сброс пароля меняет пароль в этом же массиве по email.
- Страницы входа/регистрации/сброса пароля — формы, вызывающие `login`, `register`, `resetPassword` из контекста.

### Шахматная логика (ядро)

Вся игровая логика сосредоточена в **`features/chess/logic.ts`** (без React):

- **Доска**: `Board` — двумерный массив 8×8 (`Piece | null`). Вспомогательные: `createEmptyBoard()`, `cloneBoard()`, `initialBoard`, `makePiece()`.
- **Ходы**: проверка легальности по правилам фигур (пешка, ладья, слон, ферзь, конь, король), с учётом:
  - непересечения своими фигурами и корректного взятия;
  - рокировки (король и ладья не двигались, путь свободен, король не под шахом и не пересекает битые поля);
  - взятия на проходе (`enPassantTarget`);
  - превращения пешки (в ферзя/ладью/слона/коня).
- **Проверки**: `isMoveLegal()`, `getLegalMoves()`, `isPathClear()`, `isSquareAttacked()`, `isKingInCheck()`, `hasAnyLegalMove()`, `isCheckmate()`, `isStalemate()`.
- **Применение хода**: `applyMove()` возвращает новую доску (с учётом рокировки, en passant, превращения).
- **Нотация**: `moveToNotation()`, `notationToMove()` (формат вида `e2-e4`).

Типы фигур и клеток для UI определены в **`features/chessboard/types.ts`** (`Piece`, `Square`, `PieceType`, `PieceColor`).

### Доски в UI

- **ChessSquare** — одна клетка: цвет (светлая/тёмная), опционально фигура (символ Unicode), выделение (выбранная клетка, возможные ходы).
- **ChessBoard** — полная играемая доска с начальной позицией, очередью хода, шах/мат/пат и превращением пешки. Используется на главной и в уроках.
- **PieceDemoBoard** — одна фигура на доске; зелёным подсвечены клетки, на которые она может пойти; клик по зелёной клетке перемещает фигуру. Используется в LessonDetailPage для демо ходов конкретной фигуры.
- **BoardConstructor** — два режима:
  - **Редактировать**: палитра фигур, клик по доске ставит/снимает фигуру; проверки (один король каждого цвета, короли не рядом, пешки не на 1/8 линии).
  - **Играть**: по очереди ходы белых/чёрных по правилам из `logic.ts`, отображение шаха/мата/пата и превращение пешки.

ConstructorPage использует BoardConstructor и дополнительно показывает готовые примеры позиций (шах, мат, пат) с кратким объяснением.

### Практика и задачи

- **Типы заданий** (`practice/types.ts`):
  - Базовые: `placement` (поставить фигуру на клетку), `move_target` (выбрать клетку для хода), `free_move` (сделать любой легальный ход указанной фигурой), `play_move` (сделать конкретный ход, например рокировку).
  - Продвинутые: `mate_in_1`, `mate_in_2`, `mate_in_3` (мат в 1, 2 или 3 хода; решение — первый ход игрока и при необходимости ответы противника).
- **Источники задач**:
  - Базовые задания заданы в **`tasks.ts`** (ходы пешки, коня, слона, ладьи, ферзя, короля, короткая/длинная рокировка, мат в 1/2/3 из встроенного набора).
  - Продвинутые «мат в 1/2/3» дополнительно подгружаются из **`openPuzzles.json`** через **`openPuzzlesLoader.ts`** (нормализация доски и решений из JSON в типы приложения).
- **PracticePage**: список базовых заданий и три кнопки (мат в 1, 2, 3 хода). При выборе задачи открывается **TaskView** с `taskId` и при необходимости списком `taskIds` для навигации «предыдущая / следующая».
- **TaskView**: по типу задачи рендерит **PracticeBoard** в нужном режиме (`placement`, `move_target`, `free_move`, `play_move`, `mate_in_1`, `mate_in_2`, `mate_in_3`). После хода/выбора пользователь нажимает «Проверить»; вызываются функции проверки из `tasks.ts` (`verifyBasicPlacement`, `verifyMoveTarget`, `verifyFreeMove`, `verifyPlayMove`, `verifyMateIn1`, `verifyMateIn2`; для мат в 3 проверка реализована внутри TaskView). Результат (правильно/неправильно и сообщение) показывается под доской. Для авторизованных пользователей результат пишется в `localStorage` для статистики в Прогресс.
- **PracticeBoard** в режимах с ходами: выбор своей фигуры, затем клетка назначения; легальность хода проверяется через `isMoveLegal` из `logic.ts`. Для мат в 2/3 после правильного первого хода доска обновляется ответом противника и запрашивается следующий ход.

### Уроки

- **LessonsPage**: статичный список из 7 уроков с ссылками на `/lessons/1` … `/lessons/7`.
- **LessonDetailPage**: контент урока берётся из объекта `lessonContent` (заголовок, описание, массив пунктов `content`). Если у урока задана `demoPiece`, показывается **PieceDemoBoard** с этой фигурой; иначе — **ChessBoard**. Для авторизованных есть кнопка «Отметить урок пройденным» — в `localStorage` по ключу `chess_progress_${user.id}` сохраняется флаг `lesson_${id}: true`.

### Прогресс

- **ProgressPage** доступна по смыслу только авторизованным: иначе предлагается войти/зарегистрироваться.
- Читаются:
  - `chess_progress_${user.id}` — пройденные уроки;
  - `chess_tasks_${user.id}` — объект `{ total, success }` по решённым задачам.
- Отображаются: количество пройденных уроков, процент уроков, количество решённых задач и процент успешных решений, а также список уроков со статусом «Пройден» / «Не пройден».

---

## Модули и функции

### `features/chess/logic.ts`

| Функция / экспорт | Назначение |
|-------------------|------------|
| `createEmptyBoard()`, `cloneBoard()`, `makePiece()` | Создание и копирование доски, создание фигуры |
| `initialBoard` | Стартовая расстановка 8×8 |
| `isOnBoard()`, `findKingPosition()` | Вспомогательные проверки |
| `isPathClear()`, `isSquareAttacked()`, `isKingInCheck()` | Проверка пути и атак |
| `isBasicMoveLegalForPiece()` | Легальность хода по правилам фигуры (включая рокировку и en passant) |
| `isMoveLegal()` | Полная проверка: правило фигуры + после хода король не под шахом |
| `applyMove()` | Применение хода, возврат новой доски |
| `getLegalMoves()` | Список всех легальных ходов стороны |
| `hasAnyLegalMove()`, `isCheckmate()`, `isStalemate()` | Итоги позиции |
| `moveToNotation()`, `notationToMove()` | Конвертация хода в строку и обратно |
| Типы: `Board`, `Move`, `PromotionPiece` | Используются в практике и конструкторе |

### `features/practice/tasks.ts`

- Базовые задачи: массив `basicTasks` (free_move по фигурам, play_move для рокировок).
- Продвинутые: `mateIn1Tasks`, `mateIn2Tasks`, `mateIn3Tasks`, объединённые в `allAdvancedTasks`.
- `getTaskById(id)` — поиск по встроенным задачам и по `openPuzzlesLoader.getOpenPuzzleTaskById(id)`.
- Функции проверки: `verifyFreeMove`, `verifyPlayMove`, `verifyBasicPlacement`, `verifyMoveTarget`, `verifyMateIn1`, `verifyMateIn2`.

### `features/practice/openPuzzlesLoader.ts`

- Импортирует `openPuzzles.json`, нормализует доски и решения в типы `AdvancedTask` (mate_in_1, mate_in_2, mate_in_3).
- Экспортирует: `getOpenPuzzleTaskById(id)`, `getMateIn1Ids()`, `getMateIn2Ids()`, `getMateIn3Ids()`, счётчики `mateIn1Count`, `mateIn2Count`, `mateIn3Count`.

---

## Данные и хранение

Всё хранится в браузере в `localStorage`:

| Ключ | Содержимое |
|------|-------------|
| `chess_learning_user` | Текущий пользователь: `{ id, email, name }` (без пароля) |
| `chess_learning_users` | Массив всех зарегистрированных: `{ id, email, password, name }` |
| `chess_progress_${userId}` | Объект вида `{ lesson_1: true, lesson_2: true, ... }` |
| `chess_tasks_${userId}` | Объект `{ total: number, success: number }` по задачам |

Сервер не используется; пароли хранятся в открытом виде — приложение учебное/демо.

---

## Генерация задач (пазлы)

Задачи «Мат в 1, 2, 3 хода» можно пополнить из базы Lichess:

1. Скачать **lichess_db_puzzle.csv** (или распаковать из `.zst`) с https://database.lichess.org/#puzzles .
2. Положить файл в папку `scripts/`.
3. Выполнить: `npm run generate:puzzles` (скрипт `scripts/generate-open-puzzles.mjs`).

Скрипт парсит CSV, фильтрует головоломки по типу «мат в 1/2/3», конвертирует FEN и UCI-ходы в формат приложения и записывает результат в `src/features/practice/openPuzzles.json`. Подробности — в `scripts/README-PUZZLES.md`.

---

## Краткое резюме потоков данных

- **Роутинг**: React Router в `AppLayout` → страницы в `pages/`.
- **Авторизация**: `AuthProvider` оборачивает приложение; страницы логина/регистрации и Header используют `useAuth()`.
- **Шахматная логика**: одна точка истины — `logic.ts`; доски (ChessBoard, BoardConstructor, PracticeBoard, PieceDemoBoard) вызывают `isMoveLegal`, `getLegalMoves`, `applyMove` и т.д.
- **Практика**: список заданий (PracticePage) → выбор задачи → TaskView с PracticeBoard и проверками из `tasks.ts` и `openPuzzlesLoader`; прогресс задач пишется в `chess_tasks_${userId}`.
- **Уроки**: контент в LessonDetailPage; отметка «пройден» → `chess_progress_${userId}`.
- **Прогресс**: ProgressPage читает `chess_progress_*` и `chess_tasks_*` и выводит сводку.

Если нужно расширить приложение (новые типы заданий, другие страницы, бэкенд), логичнее всего опираться на существующие типы в `practice/types.ts` и `chessboard/types.ts` и на единую логику в `logic.ts`.
