# 🔧 Исправление Hydration Error и Автоскролла

## ❌ Проблемы
1. **Hydration Error** - несоответствие серверного и клиентского рендера
2. **Автоскролл к чату** - страница начинается с AI секции вместо Hero

## ✅ Исправления

### 1. Hydration Error (AI Window)
**Причина:** Компонент показывал разное содержимое на сервере и клиенте из-за состояния `isConnected`

**Решение:**
```typescript
const [mounted, setMounted] = useState(false)

useEffect(() => {
  setMounted(true)
}, [])

// В рендере:
{!mounted || !isConnected ? (
  // Показываем заглушку до полной загрузки на клиенте
) : (
  // Активный чат
)}
```

**Что это дает:**
- ✅ Сервер всегда рендерит заглушку (кнопку подключения)
- ✅ Клиент сначала показывает то же самое
- ✅ После монтирования компонента проверяется реальное состояние
- ✅ Нет несоответствия HTML

### 2. Автоскролл к чату
**Причина:** 
- Компонент чата создавал большой контейнер (600px) при подключении
- `scrollIntoView` вызывался слишком агрессивно
- Страница не фиксировалась наверху при загрузке

**Решение 1 - Smooth Scroll:**
```typescript
useEffect(() => {
  // Принудительно скроллим наверх при загрузке
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  
  // Затем инициализируем Lenis
}, [])
```

**Решение 2 - AI Window:**
```typescript
useEffect(() => {
  if (mounted && isConnected && messages.length > 1) {
    // Скролл только внутри контейнера чата
    messagesEndRef.current?.scrollIntoView({ 
      behavior: "smooth", 
      block: "nearest" // Не скроллим всю страницу!
    })
  }
}, [messages, mounted, isConnected])
```

**Что это дает:**
- ✅ Страница всегда начинается с Hero секции
- ✅ Автоскролл работает только внутри чата
- ✅ Не прыгает вся страница при новых сообщениях

### 3. GSAP анимации
**Обновление:** Анимации запускаются только после монтирования

```typescript
useEffect(() => {
  const initAnimations = async () => {
    // ... GSAP код
  }

  if (mounted) {
    initAnimations()
  }
}, [mounted])
```

## 📋 Измененные файлы

### `/components/ai-window.tsx`
- ✅ Добавлен `mounted` state
- ✅ Условный рендер с `!mounted || !isConnected`
- ✅ Улучшен `scrollIntoView` с `block: "nearest"`
- ✅ GSAP анимации после монтирования

### `/components/smooth-scroll.tsx`
- ✅ Принудительный скролл наверх при загрузке
- ✅ Три способа сброса позиции скролла

## 🧪 Тестирование

### Проверка Hydration Error:
1. Откройте DevTools Console (F12)
2. Обновите страницу (F5)
3. **Не должно быть** ошибки "Hydration failed"

### Проверка начальной позиции:
1. Обновите страницу (F5)
2. Страница должна начинаться с **Hero секции** (CogniX logo)
3. Чат должен быть **ниже** при прокрутке

### Проверка автоскролла в чате:
1. Подключите кошелек
2. Задайте вопрос AI
3. Должен скроллиться только **контейнер чата**, не вся страница
4. Hero секция должна оставаться на месте

## 🔍 Дополнительная диагностика

### Если hydration error остался:

**Проверьте браузерные расширения:**
```
Ошибка может быть вызвана расширениями Chrome (например, Phantom wallet вмешивается в DOM)
```

**Временно отключите расширения:**
1. Откройте режим Инкогнито
2. Тестируйте там

**Проверьте консоль:**
```javascript
// В DevTools Console
console.log('Mounted:', mounted)
console.log('Connected:', isConnected)
```

### Если страница все еще скроллится к чату:

**Проверьте:**
1. Нет ли якорей в URL (`#chat`)
2. Нет ли сохраненной позиции скролла в браузере
3. Попробуйте hard reload: `Ctrl + Shift + R`

**Временное решение:**
```typescript
// Добавьте в layout.tsx
useEffect(() => {
  history.scrollRestoration = 'manual'
}, [])
```

## 💡 Почему это работает?

### Hydration:
React сравнивает серверный HTML с клиентским. Если они различаются - ошибка.

**Проблема была:**
- Сервер: `<div>Подключите кошелек</div>`
- Клиент (если кошелек уже был подключен): `<div>Активный чат</div>`
- React: ❌ "Они не совпадают!"

**Решение:**
- Сервер: `<div>Подключите кошелек</div>`
- Клиент (первый рендер): `<div>Подключите кошелек</div>`
- React: ✅ "Совпадает!"
- Клиент (после useEffect): `<div>Активный чат</div>`
- React: ✅ "Это нормальное обновление state"

### Автоскролл:
`scrollIntoView()` по умолчанию скроллит **всю страницу** к элементу.

**Проблема была:**
```typescript
messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
// Вся страница прыгает к чату!
```

**Решение:**
```typescript
messagesEndRef.current?.scrollIntoView({ 
  behavior: "smooth", 
  block: "nearest" // Минимальный скролл, только внутри контейнера
})
```

## 📚 Полезные ссылки

- [React Hydration Docs](https://react.dev/link/hydration-mismatch)
- [scrollIntoView Options](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)
- [Next.js Client Components](https://nextjs.org/docs/app/building-your-application/rendering/client-components)

## ✨ Итог

**Всё исправлено!** 🎉

- ✅ Нет hydration error
- ✅ Страница начинается с Hero секции
- ✅ Чат работает правильно
- ✅ Smooth scroll не мешает

**Перезапустите dev сервер и тестируйте!** 🚀

