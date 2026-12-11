# المهمة 13 — Swagger والـ Docker

## الهدف
توثيق الـ endpoints الرئيسية بأمثلة، وتشغيل المشروع كله بأمر واحد (`docker compose up`).

## المتطلبات
معظم الـ endpoints خلصت.

## التفاصيل وطريقة التنفيذ

### 1) Swagger
```bash
npm i swagger-ui-express yamljs
```
```js
// في app.js
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(YAML.load('./docs/openapi.yaml')));
```
`docs/openapi.yaml` (اكتب الأساسيات بس):
```yaml
openapi: 3.0.3
info: { title: EHR Patient Portal API, version: 1.0.0 }
servers: [ { url: /api/v1 } ]
components:
  securitySchemes:
    bearerAuth: { type: http, scheme: bearer, bearerFormat: JWT }
paths:
  /auth/login:
    post:
      summary: Login
      requestBody:
        content:
          application/json:
            example: { email: patient1@demo.com, password: Demo@12345 }
      responses:
        '200': { description: Success }
        '401': { description: Email or password is incorrect }
  /me/lab-results:
    get:
      summary: Own lab results (patient)
      security: [ { bearerAuth: [] } ]
      parameters:
        - { in: query, name: status, schema: { type: string, enum: [normal, high, low] } }
        - { in: query, name: page, schema: { type: integer } }
      responses:
        '200': { description: Success }
        '401': { description: Not logged in }
```
غطي: Auth، و`/me/lab-results`، و`/patients/:id/lab-results` (GET وPOST)، و`/admin/users`، و`/admin/audit-logs`، و`/fhir/Observation`، وحط في كل واحد مثال request/response من Postman.

### 2) Dockerfile
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```
و`.dockerignore`: `node_modules`, `.env`, `tests`.

### 3) docker-compose.yml
```yaml
services:
  mongo:
    image: mongo:7
    volumes: [ "mongo-data:/data/db" ]
  api:
    build: .
    ports: [ "5000:5000" ]
    environment:
      NODE_ENV: development
      PORT: 5000
      MONGO_URI: mongodb://mongo:27017/ehr
      JWT_SECRET: change-me
      JWT_EXPIRES_IN: 7d
      FRONTEND_URL: http://localhost:5173
    depends_on: [ mongo ]
volumes:
  mongo-data:
```
تشغيل الـ seed جوه الحاوية: `docker compose exec api npm run seed`.

## شرط الانتهاء (Done)
- `/api-docs` بيفتح وفيه الـ endpoints الرئيسية بأمثلة.
- `docker compose up --build` بيشغّل الباك اند والداتابيز، و`/api/v1/health` بيرد.
