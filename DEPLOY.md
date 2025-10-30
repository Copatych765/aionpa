# Инструкция по деплою на Vercel

## Автоматический деплой (Рекомендуется)

1. **Подготовьте ZIP архив**
   - Распакуйте `characterai-openai-proxy.zip`

2. **Войдите в Vercel**
   - Перейдите на [vercel.com](https://vercel.com)
   - Войдите через GitHub, GitLab или email

3. **Создайте новый проект**
   - Нажмите "Add New..." → "Project"
   - Выберите "Import Git Repository" или загрузите ZIP напрямую

4. **Загрузите код**
   - Если используете Git: подключите репозиторий
   - Если используете ZIP: перетащите файлы в Vercel Dashboard

5. **Настройка проекта**
   - Framework Preset: **Other**
   - Build Command: **оставьте пустым**
   - Output Directory: **оставьте пустым**
   - Install Command: `npm install`

6. **Переменные окружения (опционально)**
   ```
   LOG_LEVEL=info
   ENABLE_DETAILED_LOGGING=false
   ```

7. **Деплой**
   - Нажмите "Deploy"
   - Ждите завершения (обычно 1-2 минуты)

8. **Готово!**
   - Ваш API доступен по адресу: `https://your-project.vercel.app/v1/chat/completions`

## Ручной деплой через CLI

\`\`\`bash
# Установите Vercel CLI
npm install -g vercel

# Войдите в аккаунт
vercel login

# Перейдите в папку проекта
cd characterai-openai-proxy

# Запустите деплой
vercel

# Или сразу в production
vercel --prod
\`\`\`

## Проверка работы

После деплоя проверьте работу API:

\`\`\`bash
curl https://your-project.vercel.app/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer 4dc521360661063088e29f4fcbf46350db470923" \\
  -d '{
    "model": "iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
\`\`\`

## Настройка домена (опционально)

1. В Vercel Dashboard → Settings → Domains
2. Добавьте свой домен
3. Настройте DNS записи (Vercel покажет инструкции)
4. API будет доступен по вашему домену

## Мониторинг и логи

1. **Просмотр логов**
   - Vercel Dashboard → Deployments → выберите деплой → Functions
   - Или используйте CLI: `vercel logs`

2. **Мониторинг производительности**
   - Dashboard → Analytics
   - Отслеживайте количество запросов, ошибки, время ответа

3. **Настройка уведомлений**
   - Settings → Integrations
   - Подключите Slack, Discord или email для уведомлений об ошибках

## Обновление проекта

После изменений в коде:

\`\`\`bash
# Если используете Git
git add .
git commit -m "Update"
git push

# Vercel автоматически задеплоит изменения

# Или вручную через CLI
vercel --prod
\`\`\`

## Откат к предыдущей версии

1. Dashboard → Deployments
2. Найдите нужную версию
3. Нажмите три точки → "Promote to Production"

## Troubleshooting

### Ошибка "Function Timeout"
- Решение: Используйте `stream: true` для длинных ответов
- Или обновитесь на Vercel Pro (60 sec timeout)

### Ошибка "Module not found"
- Проверьте, что все зависимости в `package.json`
- Убедитесь, что пути импортов правильные

### Ошибка аутентификации
- Проверьте токен Character.AI
- Убедитесь, что токен не истек

## Полезные ссылки

- [Vercel Documentation](https://vercel.com/docs)
- [Serverless Functions](https://vercel.com/docs/functions/serverless-functions)
- [Environment Variables](https://vercel.com/docs/projects/environment-variables)
