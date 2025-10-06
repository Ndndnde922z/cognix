# 🔧 Исправление "WalletConnectionError: Unexpected error"

## ❌ Ошибки
```
WalletConnectionError: Unexpected error
Error name: "WalletConnectionError"
Error message: "Unexpected error"
```

## 🔍 Причины

"Unexpected error" обычно возникает когда:

1. **Phantom заблокирован** 🔒
   - Нужно ввести пароль в Phantom
   
2. **Конфликт подключений** ⚠️
   - Вызывается и `connect()` и `adapter.connect()` одновременно
   
3. **Phantom не инициализирован** ⏳
   - Расширение еще не загрузилось полностью
   
4. **Проблема с endpoint** 🌐
   - mainnet-beta может быть недоступен

## ✅ Решение

### 1. Упрощена логика подключения
Используем **только** стандартный `connect()` из hook:

```typescript
// БЫЛО (конфликт):
await phantomWallet.adapter.connect()  // Прямое
await connect()                         // Через hook

// СТАЛО (один способ):
await connect()  // ✅ Только через hook
```

### 2. Проверка window.phantom
Перед подключением проверяем что Phantom загрузился:

```typescript
if (typeof window !== 'undefined' && !window.phantom?.solana) {
  throw new Error('Phantom not detected')
}
```

### 3. Уменьшен timeout
Более быстрая реакция:

```typescript
await new Promise(resolve => setTimeout(resolve, 300))  // было 500
```

### 4. Обработка WalletConnectionError
Специальная обработка для этой ошибки:

```typescript
if (error?.name === 'WalletConnectionError') {
  throw new Error('Failed to connect. Please make sure Phantom is unlocked.')
}
```

### 5. Визуальные логи с эмодзи
Легко следить за процессом:

```
🔵 Starting...
✅ Success
❌ Error
⏳ Waiting...
📋 Details
```

## 🚀 Тестирование

### 1️⃣ Убедитесь что Phantom разблокирован:
- Откройте расширение Phantom
- Введите пароль если нужно
- Должен быть виден ваш кошелек

### 2️⃣ Перезапустите сервер:
```bash
pnpm dev
```

### 3️⃣ Откройте Console (F12) и тестируйте:

**Успешное подключение:**
```console
🔵 Starting wallet connection process...
✅ Phantom detected in window
🔵 Current wallet state: none
🔵 Available wallets: Phantom
✅ Phantom wallet adapter found
🔵 Selecting Phantom wallet...
⏳ Waiting for wallet selection...
🔵 Attempting to connect...
[Phantom popup]
✅ Wallet connected successfully!
```

**Если Phantom заблокирован:**
```console
🔵 Starting wallet connection process...
✅ Phantom detected in window
🔵 Attempting to connect...
❌ Error connecting wallet: WalletConnectionError
📋 Error details: {name: "WalletConnectionError", message: "Unexpected error"}
Failed to connect. Please make sure Phantom is unlocked and try again.
```

## 🎯 Решения для разных ошибок

### "Phantom wallet is locked"
**Решение:**
1. Кликните на расширение Phantom
2. Введите пароль
3. Попробуйте подключиться снова

### "Phantom not detected"
**Решение:**
1. Установите Phantom: https://phantom.app/
2. Обновите страницу (F5)
3. Попробуйте снова

### "Connection rejected"
**Решение:**
1. В Phantom нажмите **"Approve"**
2. Не закрывайте окно Phantom
3. Дождитесь подтверждения

### "Wallet is still initializing"
**Решение:**
1. Подождите 2-3 секунды
2. Попробуйте снова
3. Если не помогает - обновите страницу

## 🔍 Дополнительная отладка

### Проверьте Phantom в консоли:
```javascript
// В Console (F12) выполните:
window.phantom?.solana
// Должно вернуть объект с методами
```

### Проверьте что Phantom разблокирован:
```javascript
window.phantom?.solana?.isConnected
// Должно быть false до подключения, true после
```

### Проверьте список кошельков:
Смотрите в логах:
```
🔵 Available wallets: Phantom
```
Если пусто - Phantom не загрузился

## 💡 Важные изменения

### window.phantom типизация
Добавлен файл `types/phantom.d.ts`:
```typescript
interface Window {
  phantom?: {
    solana?: {
      isPhantom?: boolean
      connect: () => Promise<...>
      // ...
    }
  }
}
```

### Один способ подключения
Теперь используется только `connect()` из `useSolanaWallet` hook, без прямого вызова `adapter.connect()`.

### Короче timeout
300ms вместо 500ms - быстрее реагирует, но всё еще достаточно для обновления state.

## 📊 Сравнение

| Параметр | До | После |
|----------|----|----|
| Способов подключения | 2 (конфликт) | 1 (стабильно) |
| Проверка window.phantom | Нет | Да |
| Timeout | 500ms | 300ms |
| Обработка WalletConnectionError | Общая | Специальная |
| Визуальные логи | Нет | Да (с эмодзи) |

## 🛠️ Если все еще не работает

### 1. Полная перезагрузка:
```bash
# Закройте браузер полностью
# Откройте снова
# Запустите: pnpm dev
```

### 2. Очистите кэш:
```
Ctrl + Shift + Delete
Выберите "Cookies and site data"
Очистите
```

### 3. Попробуйте другой браузер:
- Chrome
- Brave  
- Firefox

### 4. Переустановите Phantom:
- Сохраните seed phrase!
- Удалите расширение
- Установите заново
- Восстановите кошелек

### 5. Проверьте версию Phantom:
- Должна быть последняя версия
- Обновите если нужно

## 📝 Измененные файлы

### `components/wallet-context.tsx`:
- ✅ Проверка `window.phantom?.solana`
- ✅ Только один способ подключения (`connect()`)
- ✅ Timeout уменьшен до 300ms
- ✅ Специальная обработка WalletConnectionError
- ✅ Визуальные логи с эмодзи
- ✅ Детальный объект ошибки

### `types/phantom.d.ts` (новый):
- ✅ TypeScript типизация для window.phantom

## ✅ Итог

**Основная причина была:**
- Конфликт между двумя способами подключения
- Phantom мог быть заблокирован

**Теперь:**
- ✅ Один способ подключения - через hook
- ✅ Проверка что Phantom загружен
- ✅ Понятные сообщения об ошибках
- ✅ Визуальные логи для отладки
- ✅ Специальная обработка WalletConnectionError

**Главное: Убедитесь что Phantom разблокирован!** 🔓

---

**Перезапустите сервер и подключайтесь с разблокированным Phantom!** 🚀

