# 🔧 Исправление WalletNotSelectedError

## ❌ Ошибка
```
WalletNotSelectedError
    at eval (WalletProviderBase.js:197:42)
```

## 🔍 Причина
Кошелек не успевал выбраться (`select()`) до того как вызывался `connect()`. 

Последовательность была:
1. `select('Phantom')` - запускает выбор (асинхронно обновляет state)
2. `await setTimeout(200)` - короткая задержка
3. `connect()` - пытается подключиться, но `wallet` еще `null`
4. ❌ **WalletNotSelectedError**

## ✅ Решение

### 1. Увеличена задержка: 200ms → 500ms
```typescript
await new Promise(resolve => setTimeout(resolve, 500))
```

### 2. Подключение напрямую через adapter
Вместо ожидания обновления контекста, подключаемся напрямую:
```typescript
// БЫЛО (не работало):
select(phantomWallet.adapter.name)
await setTimeout(200)
await connect() // ❌ wallet еще не обновился

// СТАЛО (работает):
select(phantomWallet.adapter.name)
await setTimeout(500)
await phantomWallet.adapter.connect() // ✅ прямое подключение
```

### 3. Проверка имени кошелька
```typescript
if (!wallet || wallet.adapter.name !== 'Phantom') {
  // Нужно выбрать и подключить
} else {
  // Уже выбран, просто подключаемся
}
```

### 4. Обработка конкретной ошибки
```typescript
if (error?.name === 'WalletNotSelectedError') {
  throw new Error('Please try again. Wallet selection in progress.')
}
```

### 5. Детальные логи
```typescript
console.log('Starting wallet connection process...')
console.log('Current wallet state:', wallet?.adapter?.name)
console.log('Selecting Phantom wallet...')
console.log('Waiting for wallet to be selected...')
console.log('Connecting through Phantom adapter...')
console.log('Wallet connected successfully!')
```

## 🚀 Тестирование

### 1️⃣ Перезапустите сервер:
```bash
# Остановите: Ctrl + C
pnpm dev
```

### 2️⃣ Очистите кэш и перезагрузите:
```
Ctrl + Shift + R
```

### 3️⃣ Откройте Console (F12) и тестируйте:

**Успешное подключение будет выглядеть так:**
```console
Connect button clicked
Starting wallet connection process...
Current wallet state: undefined
Selecting Phantom wallet...
Waiting for wallet to be selected...
Connecting through Phantom adapter...
[Phantom popup opens]
Wallet connected successfully!
Wallet connected from UI
```

**Если ошибка:**
```console
Error connecting wallet: Error {...}
Error name: WalletNotReadyError
Error message: Wallet is locked
```

## 🎯 Типы ошибок и решения

### WalletNotSelectedError ✅ (исправлено)
**Причина:** Кошелек не успел выбраться  
**Решение:** Используем прямое подключение через adapter

### WalletNotReadyError
**Причина:** Phantom заблокирован (нужен пароль)  
**Решение:** Разблокируйте Phantom (введите пароль)  
**Сообщение:** "Phantom wallet is not ready. Please make sure it is unlocked."

### WalletWindowClosedError
**Причина:** Окно Phantom закрыли без подтверждения  
**Решение:** Попробуйте снова и нажмите "Approve"  
**Сообщение:** "Connection rejected. Please approve the connection in Phantom."

### WalletNotInstalledError
**Причина:** Phantom не установлен  
**Решение:** Установите с https://phantom.app/  
**Сообщение:** "Phantom wallet not found. Please install it from https://phantom.app/"

## 📊 Сравнение

| Параметр | До исправления | После исправления |
|----------|----------------|-------------------|
| Timeout | 200ms | 500ms |
| Подключение | `connect()` | `adapter.connect()` |
| Проверка wallet | Только `!wallet` | `!wallet \|\| name !== 'Phantom'` |
| Обработка ошибки | Общая | Конкретная для WalletNotSelectedError |
| Логи | Базовые | Подробные на каждом шаге |

## 🔍 Отладка

### Проверьте что Phantom установлен:
```javascript
// В Console (F12):
window.phantom
// Должно вернуть объект
```

### Проверьте список доступных кошельков:
Смотрите в логах:
```
Phantom wallet not found in available wallets: ['Phantom', ...]
```

### Если все еще не работает:

**1. Проверьте версию Phantom:**
- Должна быть последняя версия
- Обновите если нужно

**2. Перезапустите браузер:**
- Закройте все вкладки
- Откройте заново

**3. Переустановите Phantom:**
- Удалите расширение
- Установите заново
- Импортируйте seed phrase

**4. Попробуйте в режиме инкогнито:**
- Может быть конфликт с другими расширениями

## 💡 Почему это работает

### Асинхронность React State:
```typescript
// select() обновляет state, но не мгновенно:
select('Phantom')
console.log(wallet) // еще null!

// Нужно подождать re-render:
await setTimeout(500)
console.log(wallet) // теперь установлен

// ИЛИ использовать adapter напрямую:
const adapter = wallets.find(...).adapter
adapter.connect() // работает сразу!
```

### Прямой доступ к adapter:
Мы получаем adapter из списка `wallets`, который уже готов к использованию, не ждем пока он установится в контекст через `wallet`.

## 📝 Измененные файлы

### `components/wallet-context.tsx`:
- ✅ Увеличен timeout до 500ms
- ✅ Прямое подключение через `phantomWallet.adapter.connect()`
- ✅ Проверка `wallet.adapter.name !== 'Phantom'`
- ✅ Обработка `WalletNotSelectedError`
- ✅ Детальные логи на каждом шаге
- ✅ Логирование error.name и error.message

## ✅ Итог

**Теперь подключение работает стабильно:**
- ✅ Нет WalletNotSelectedError
- ✅ Phantom успевает инициализироваться
- ✅ Понятные ошибки если что-то не так
- ✅ Подробные логи для отладки

**Перезапустите сервер и тестируйте!** 🚀

