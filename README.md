# Character.AI to OpenAI API Proxy

Прокси-сервис, который преобразует запросы Character.AI в стандартный формат OpenAI API (v1/chat/completions) для использования с Risu.AI и другими OpenAI-совместимыми клиентами.

## Особенности

- ✅ Полная совместимость с OpenAI API v1/chat/completions
- ✅ Поддержка streaming ответов
- ✅ Синхронизация истории диалогов с Character.AI
- ✅ Учет приветственных сообщений персонажей
- ✅ Детальное логирование всех операций
- ✅ Обработка ошибок с информативными сообщениями
- ✅ Serverless архитектура (готово для Vercel)
- ✅ Управление сессиями чатов

## Быстрый старт

### Деплой на Vercel (Рекомендуется)

1. Нажмите кнопку ниже для автоматического деплоя:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/characterai-openai-proxy)

2. Настройте переменные окружения (опционально):
   - `LOG_LEVEL` - уровень логирования (info, debug, error)
   - `ENABLE_DETAILED_LOGGING` - детальное логирование (true/false)

3. Деплой завершен! Ваш API будет доступен по адресу: `https://your-project.vercel.app`

### Локальная установка

\`\`\`bash
# Клонировать репозиторий
git clone <your-repo>
cd characterai-openai-proxy

# Установить зависимости
npm install

# Запустить локально
npm run dev
\`\`\`

## Использование

### С Risu.AI

1. В настройках Risu.AI выберите "Custom OpenAI API"
2. Укажите URL: `https://your-project.vercel.app/v1/chat/completions`
3. API Key: Ваш токен Character.AI
4. Model: ID персонажа Character.AI

### Пример запроса (cURL)

\`\`\`bash
curl https://your-project.vercel.app/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_CHARACTERAI_TOKEN" \\
  -d '{
    "model": "CHARACTER_ID",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ],
    "stream": false
  }'
\`\`\`

### Streaming запрос

\`\`\`bash
curl https://your-project.vercel.app/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_CHARACTERAI_TOKEN" \\
  -d '{
    "model": "CHARACTER_ID",
    "messages": [
      {"role": "user", "content": "Tell me a story"}
    ],
    "stream": true
  }'
\`\`\`

## Получение токена Character.AI

1. Войдите на [character.ai](https://character.ai)
2. Откройте DevTools (F12) → вкладка **Application**
3. Перейдите в **Storage → Local Storage → https://character.ai**
4. Найдите ключ: `@@auth0spajs@@::...::openid profile email offline_access`
5. Скопируйте значение `access_token`

## Получение Character ID

1. Перейдите на страницу чата с персонажем
2. Скопируйте ID из URL: `https://character.ai/chat/chat?char=<CHARACTER_ID>`

## Формат API

### Request

\`\`\`json
{
  "model": "CHARACTER_ID",
  "messages": [
    {"role": "system", "content": "Optional system message"},
    {"role": "user", "content": "Your message"},
    {"role": "assistant", "content": "Previous response"}
  ],
  "stream": false
}
\`\`\`

### Response (non-streaming)

\`\`\`json
{
  "id": "chatcmpl-1234567890",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "CHARACTER_ID",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Character response"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
\`\`\`

## Обработка ошибок

Все ошибки возвращаются в формате:

\`\`\`json
{
  "error": {
    "message": "Human-readable error message",
    "type": "error_category",
    "code": "specific_error_code",
    "details": "Technical details"
  }
}
\`\`\`

### Коды ошибок

- `401` - Невалидный или истекший токен Character.AI
- `404` - Персонаж не найден
- `429` - Превышен лимит запросов Character.AI
- `409` - Конфликт истории сообщений
- `400` - Невалидный запрос
- `500` - Внутренняя ошибка сервера

## Логирование

Сервис ведет детальные логи всех операций:

- Входящие запросы
- Ответы Character.AI
- Ошибки с полными стек-трейсами
- Метаданные операций

Уровень детализации настраивается через переменные окружения.

## Технический стек

- **Runtime**: Node.js 18+
- **Framework**: Vercel Serverless Functions
- **Dependencies**:
  - `node_characterai` - клиент для Character.AI API
  - `winston` - система логирования
  - TypeScript для типобезопасности

## Лимиты и ограничения

- Vercel Serverless таймаут: 10 секунд (Hobby) / 60 секунд (Pro)
- Используйте streaming для длинных ответов
- Сессии хранятся в памяти (TTL: 24 часа)
- Максимум 1000 активных сессий

## Тестирование

Проект включает примеры тестовых запросов с реальным токеном и character ID для проверки функциональности.

\`\`\`bash
# Тестовый токен: 4dc521360661063088e29f4fcbf46350db470923
# Тестовый Character ID: iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM
\`\`\`

## Безопасность

- ⚠️ Никогда не коммитьте токены в репозиторий
- ⚠️ Используйте переменные окружения для чувствительных данных
- ⚠️ Регулярно обновляйте зависимости

## Лицензия

MIT

## Поддержка

Для вопросов и багов создайте Issue в репозитории.
