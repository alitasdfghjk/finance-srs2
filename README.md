# Finance App — СӨЖ №2
Node.js 20+, Express, PostgreSQL, JWT, bcryptjs, Swagger.

## Local setup
1. PostgreSQL ішінде finance_db дерекқорын жасаңыз (CREATE DATABASE finance_db;).
2. .env.example файлын .env деп көшіріп, DB_PASSWORD, JWT_SECRET және ADMIN_PASSWORD мәндерін өзгертіңіз.
3. npm install
4. npm start
5. http://localhost:3000/api-docs — Swagger; http://localhost:3000/health — DB тексеру.

Бұрынғы деректерді сақтық көшірмеге алыңыз. schema.sql жаңа кестелерді жасайды, users кестесіне role қосады. Бұрынғы ашық мәтін құпиясөздермен кіру бұғатталған: жаңа аккаунт тіркеңіз немесе құпиясөздерді қауіпсіз қалпына келтіріңіз. Admin тек сервер параметрлері арқылы құрылады; бұрыннан бар email автоматты түрде admin болмайды.

## Postman
Finance.postman_collection.json импорттаңыз. Collection variables ішінде жаңа username/email және adminEmail/adminPassword орнатыңыз. Сұраныстарды ретімен орындаңыз. 401, 403, 404 тесттері бар. 500 тексеру үшін жергілікті сервер жұмыс істеп тұрғанда PostgreSQL қызметін уақытша тоқтатып /health сұраңыз, кейін қайта қосыңыз. Сыртқы сервис істемесе 502 қайтарылады. Нәтижелердің скриншоттарын сақтаңыз.

## Render
GitHub репозиторийіне файлдарды жүктеңіз (.env қоспаңыз). Render PostgreSQL және Web Service жасаңыз. Build: npm install; Start: npm start. Environment: DATABASE_URL (PostgreSQL internal URL), JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD. Health check: /health. Deploy аяқталған соң /api-docs және /health тексеріңіз. Нақты URL-ді есепке қосыңыз.

Санаттар ортақ анықтамалық: User оқиды, Admin өзгертеді. Қалған қаржы ресурстары иесіне немесе Admin-ге ғана қолжетімді. Валюта дерегі open.er-api.com арқылы алынады. Бастапқы HTML беттері демонстрациялық интерфейс ретінде сақталған; API-ді Swagger/Postman арқылы толық басқаруға болады.
