# Деплой на Vercel

Пошаговая инструкция для публикации калькулятора в интернет.

## Что нужно заранее

1. Аккаунт на [vercel.com](https://vercel.com) (можно через GitHub).
2. Репозиторий на GitHub / GitLab / Bitbucket с кодом проекта.
3. Node.js 18+ локально (для проверки сборки).

Корень проекта для Vercel — папка, где лежат `package.json`, `vercel.json` и `vite.config.ts`.

> Если репозиторий содержит вложенную папку `utility-calculator-belarus`, в настройках Vercel укажите её как **Root Directory**.

---

## Шаг 1. Проверка сборки на компьютере

```bash
cd utility-calculator-belarus
pnpm install
pnpm run check
pnpm run build:static
```

Успех: папка `dist/public` с файлами `index.html`, `assets/`, `favicon.svg`, `manifest.webmanifest`, `robots.txt`.

Локальный просмотр сборки:

```bash
pnpm run preview
```

Откройте адрес из терминала (обычно http://localhost:4173).

---

## Шаг 2. Загрузка кода в Git

```bash
git init
git add .
git commit -m "Калькулятор коммунальных платежей — готов к деплою"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/ВАШ_РЕПО.git
git push -u origin main
```

Файл `.env` в git не попадает (он в `.gitignore`) — это нормально.

---

## Шаг 3. Создание проекта на Vercel

1. Войдите на [vercel.com](https://vercel.com).
2. **Add New…** → **Project**.
3. **Import** ваш репозиторий.
4. Если спросят **Root Directory** — укажите папку с `package.json` (см. выше).

### Настройки сборки (важно)

| Поле | Значение |
|------|----------|
| Framework Preset | **Other** |
| Build Command | `pnpm run build:static` |
| Output Directory | `dist/public` |
| Install Command | `pnpm install` |

Эти значения уже прописаны в `vercel.json`, Vercel подставит их автоматически.

### Переменные окружения (необязательно)

| Имя | Значение | Зачем |
|-----|----------|--------|
| `VITE_APP_TITLE` | `Калькулятор коммунальных платежей` | Заголовок (в HTML уже задан статически) |

Без переменных сайт работает.

5. Нажмите **Deploy**.
6. Через 1–3 минуты появится ссылка вида `https://ваш-проект.vercel.app`.

---

## Шаг 4. Проверка после деплоя

Откройте сайт и проверьте:

- [ ] Главная страница открывается
- [ ] Вкладки: Расчёт, История, Тарифы, Справка
- [ ] Расчёт выполняется, показываются результаты
- [ ] Тарифы можно изменить и применить
- [ ] Подвал: телефон и email кликабельны
- [ ] Обновление страницы не даёт 404 (SPA)

### Если 404 при прямой ссылке

В `vercel.json` уже есть rewrite на `index.html`. Убедитесь, что деплоится именно `dist/public`, а не корень репозитория.

---

## Шаг 5. Свой домен (по желанию)

1. Vercel → ваш проект → **Settings** → **Domains**.
2. Добавьте домен (например `kommunal.by`).
3. У регистратора домена пропишите DNS, как покажет Vercel (обычно CNAME на `cname.vercel-dns.com`).

---

## Автообновление

Каждый `git push` в ветку `main` запускает новый деплой на Vercel.

---

## Частые ошибки

### `pnpm: command not found`

В **Settings → General → Node.js Version** выберите 20.x. Install Command оставьте `pnpm install`. При необходимости в **package.json** уже указан `packageManager` для pnpm.

### Сборка падает на `wouter` patch

Убедитесь, что в репозитории есть папка `patches/` и в `package.json` секция `pnpm.patchedDependencies`.

### Пустая страница после деплоя

- Output Directory должен быть **`dist/public`**, не `dist`.
- Build Command — **`pnpm run build:static`**, не `pnpm build` (полная сборка с Express не нужна на Vercel).

### Предупреждения в `index.css` в редакторе

Это не ошибки сборки. Редактор не знает директивы Tailwind v4 (`@theme`, `@apply`). В проекте добавлен `.vscode/settings.json` с `"css.lint.unknownAtRules": "ignore"`. Перезагрузите окно VS Code/Cursor: **Ctrl+Shift+P** → **Developer: Reload Window**.

---

## Краткая шпаргалка

```
Репозиторий → Vercel Import
Root Directory: (папка с package.json)
Build: pnpm run build:static
Output: dist/public
```

Готово — сайт в интернете.
