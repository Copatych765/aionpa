# API Documentation

## Endpoint

```
POST /v1/chat/completions
```

OpenAI-совместимый endpoint для отправки сообщений персонажам Character.AI.

## Authentication

Используйте токен Character.AI в заголовке Authorization:

```
Authorization: Bearer YOUR_CHARACTERAI_TOKEN
```

## Request Format

### Headers

```
Content-Type: application/json
Authorization: Bearer YOUR_CHARACTERAI_TOKEN
```

### Body Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `model` | string | Yes | Character ID из Character.AI |
| `messages` | array | Yes | Массив сообщений в формате OpenAI |
| `stream` | boolean | No | Включить streaming ответов (default: false) |
| `temperature` | number | No | Не используется (для совместимости) |
| `max_tokens` | number | No | Не используется (для совместимости) |

### Message Object

```json
{
  "role": "user" | "assistant" | "system",
  "content": "string",
  "name": "string (optional)"
}
```

## Request Examples

### Простой запрос

```bash
curl -X POST https://your-api.vercel.app/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer 4dc521360661063088e29f4fcbf46350db470923" \
  -d '{
    "model": "iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM",
    "messages": [
      {
        "role": "user",
        "content": "Hello! How are you?"
      }
    ]
  }'
```

### С историей сообщений

```bash
curl -X POST https://your-api.vercel.app/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "model": "CHARACTER_ID",
    "messages": [
      {
        "role": "system",
        "content": "You are a helpful assistant"
      },
      {
        "role": "user",
        "content": "What is your name?"
      },
      {
        "role": "assistant",
        "content": "I am a Character.AI character!"
      },
      {
        "role": "user",
        "content": "Nice to meet you!"
      }
    ]
  }'
```

### Streaming запрос

```bash
curl -X POST https://your-api.vercel.app/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "model": "CHARACTER_ID",
    "messages": [
      {
        "role": "user",
        "content": "Tell me a long story"
      }
    ],
    "stream": true
  }'
```

## Response Format

### Non-Streaming Response

```json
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
        "content": "Hello! I'm doing great, thank you for asking!"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 15,
    "total_tokens": 25
  }
}
```

### Streaming Response (SSE)

```
data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1234567890,"model":"CHARACTER_ID","choices":[{"index":0,"delta":{"role":"assistant","content":"Hello"},"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1234567890,"model":"CHARACTER_ID","choices":[{"index":0,"delta":{"content":"!"},"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1234567890,"model":"CHARACTER_ID","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
```

## Error Responses

Все ошибки возвращаются в следующем формате:

```json
{
  "error": {
    "message": "Human-readable error message",
    "type": "error_category",
    "code": "specific_error_code",
    "details": "Additional technical details"
  }
}
```

### Error Codes

| HTTP Code | Type | Code | Description |
|-----------|------|------|-------------|
| 400 | validation_error | invalid_request | Невалидный формат запроса |
| 401 | authentication_error | invalid_token | Невалидный или истекший токен |
| 404 | not_found_error | character_not_found | Персонаж не найден |
| 409 | sync_conflict_error | history_mismatch | Конфликт истории сообщений |
| 429 | rate_limit_error | rate_limit_exceeded | Превышен лимит запросов |
| 500 | server_error | internal_error | Внутренняя ошибка сервера |

### Error Examples

```json
{
  "error": {
    "message": "Failed to authenticate with Character.AI",
    "type": "authentication_error",
    "code": "invalid_token",
    "details": "Token has expired"
  }
}
```

## Special Features

### История диалогов

Прокси автоматически управляет историей чатов:
- Создает новый чат при первом запросе
- Сохраняет chat_id для продолжения диалога
- Учитывает приветственное сообщение персонажа
- Автоматически очищает старые сессии (TTL: 24 часа)

### Приветственное сообщение

При первом запросе к персонажу, его приветственное сообщение автоматически добавляется в контекст:

```json
{
  "messages": [
    {
      "role": "user",
      "content": "Hi!"
    }
  ]
}
```

Ответ будет учитывать greeting message персонажа, даже если вы его не включили явно.

## Rate Limits

Character.AI имеет свои лимиты:
- Рекомендуется не более 1 запроса в секунду на персонажа
- При превышении вернется ошибка 429

## Best Practices

1. **Используйте streaming** для длинных ответов:
   - Уменьшает риск таймаутов
   - Улучшает UX (прогрессивная загрузка)

2. **Сохраняйте историю**:
   - Включайте предыдущие сообщения для контекста
   - Ограничьте историю до последних 10-20 сообщений

3. **Обрабатывайте ошибки**:
   - Проверяйте статус-коды
   - Реализуйте retry логику для временных сбоев

4. **Мониторьте токены**:
   - Токены Character.AI истекают
   - Обновляйте их заблаговременно

## SDK Examples

### JavaScript/TypeScript

```typescript
async function chatWithCharacter(message: string) {
  const response = await fetch('https://your-api.vercel.app/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.CHARACTERAI_TOKEN}`,
    },
    body: JSON.stringify({
      model: process.env.CHARACTER_ID,
      messages: [
        { role: 'user', content: message }
      ],
      stream: false
    })
  });

  const data = await response.json();
  return data.choices[0].message.content;
}
```

### Python

```python
import requests

def chat_with_character(message):
    response = requests.post(
        'https://your-api.vercel.app/v1/chat/completions',
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {os.getenv("CHARACTERAI_TOKEN")}'
        },
        json={
            'model': os.getenv('CHARACTER_ID'),
            'messages': [
                {'role': 'user', 'content': message}
            ],
            'stream': False
        }
    )
    
    data = response.json()
    return data['choices'][0]['message']['content']
```

## Integration with Risu.AI

1. Откройте настройки Risu.AI
2. Выберите "Custom OpenAI API"
3. Настройте:
   - **API URL**: `https://your-api.vercel.app/v1/chat/completions`
   - **API Key**: Ваш токен Character.AI
   - **Model**: Character ID

4. Сохраните и начните чат!

## Testing

Используйте предоставленные тестовые учетные данные:

```bash
TOKEN=4dc521360661063088e29f4fcbf46350db470923
CHARACTER_ID=iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM
```

Тестовый запрос:

```bash
curl -X POST https://your-api.vercel.app/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer 4dc521360661063088e29f4fcbf46350db470923" \
  -d '{
    "model": "iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM",
    "messages": [
      {"role": "user", "content": "Hello!"}
    ]
  }'
```
