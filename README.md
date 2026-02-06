# Electron + React Стартовая Платформа

Это стартовая платформа на базе Electron и React для тестирования различных приложений.

## 🚀 Быстрый старт

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Запустите приложение в режиме разработки:
   ```bash
   npm run dev
   ```

   Это запустит одновременно Vite dev server и Electron приложение.

## 📁 Структура проекта

```
electron-react-starter/
├── src/
│   ├── main/           # Основной процесс Electron
│   │   └── electron.js
│   ├── renderer/       # Процесс рендеринга (React)
│   │   ├── App.jsx     # Главный компонент приложения
│   │   ├── App.css     # Стили
│   │   └── index.jsx   # Точка входа React
│   └── preload/        # Preload скрипты (опционально)
├── public/             # Статические файлы
├── dist/               # Собраное приложение
├── vite.config.js      # Конфигурация Vite
├── package.json
└── README.md
```

## 🛠️ Доступные скрипты

- `npm run dev` - запуск в режиме разработки (React + Electron)
- `npm run dev:react` - только Vite dev server
- `npm run dev:electron` - только Electron (нужен запущенный Vite сервер)
- `npm run build` - сборка для продакшена
- `npm run build:react` - сборка React приложения
- `npm run build:electron` - сборка Electron приложения
- `npm run pack` - создание unpacked дистрибутива
- `npm run dist` - создание инсталлятора (.exe, .dmg, .AppImage)

## 📦 Создание инсталлятора

### Для Windows:
```bash
npm run dist
```
Создаст `dist-electron/File Manager Setup 1.0.0.exe`

### Для macOS:
```bash
npm run dist
```
Создаст `dist-electron/File Manager-1.0.0.dmg`

### Для Linux:
```bash
npm run dist
```
Создаст `dist-electron/File Manager-1.0.0.AppImage`

### Тестирование сборки:
```bash
npm run pack
```
Создаст папку `dist-electron/win-unpacked/` с распакованным приложением для тестирования.

## 🎯 Встроенные приложения

Платформа включает несколько готовых приложений для тестирования:

1. **Список дел (Todo)** - управление задачами
2. **Калькулятор** - базовый калькулятор
3. **Заметки** - приложение для создания и редактирования заметок

## 🔧 Добавление новых приложений

1. Добавьте новый компонент в `src/renderer/App.jsx`
2. Добавьте маршрут в объект `apps` и функцию `renderApp()`
3. Создайте компонент приложения в том же файле или в отдельном

## 📦 Сборка и дистрибуция

Для создания готового приложения:

```bash
npm run build
```

Это создаст папку `dist/` с собранным приложением.

Для создания инсталлятора:

```bash
npm run dist
```

## 🛠️ Технологии

- **Electron** - фреймворк для создания десктопных приложений
- **React** - библиотека для создания пользовательского интерфейса
- **Vite** - инструмент сборки и dev server
- **CSS** - стилизация

## 📝 Разработка

### Добавление нового приложения

В файле `src/renderer/App.jsx` добавьте:

```jsx
function MyNewApp({ onBack }) {
  return (
    <div className="my-app">
      <h2>Мое новое приложение</h2>
      {/* Ваш код */}
    </div>
  );
}
```

Затем добавьте в объект `apps` и функцию `renderApp()`.

### Работа с Electron API

Для доступа к Node.js API в renderer процессе используйте preload скрипты или contextBridge.

## 📄 Лицензия

ISC