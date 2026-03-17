# 🌐 Node.js API Gateway

A high-performance **API Gateway** built with Node.js and Express, featuring JWT authentication, rate limiting, proxy routing to Spring Boot microservices, and centralized logging. Inspired by the scalable Node.js API Gateway built at Simmons Bank.

## 🏗️ Architecture

```
Client Request
      ↓
  Helmet (Security Headers)
      ↓
  Rate Limiter (500 req/15min global, 20 for auth)
      ↓
  Logging Middleware (UUID request tracking)
      ↓
  ┌─────────────────────────────────────────────┐
  │  /api/auth/**   → Auth Service     :8082    │  (Public)
  │  /api/orders/** → Order Service    :8081    │  (JWT Protected)
  │  /api/etl/**    → ETL Service      :8083    │  (JWT Protected)
  │  /api/banking/**→ Banking Service  :8084    │  (JWT Protected)
  └─────────────────────────────────────────────┘
      ↓
  Error Handler → Structured JSON errors
```

## 🚀 Tech Stack
| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Proxy | http-proxy-middleware |
| Auth | jsonwebtoken (JWT) |
| Security | helmet, cors, express-rate-limit |
| Logging | winston, morgan |
| Testing | Jest, Supertest |

## 📦 Features
- ✅ JWT Bearer token validation on protected routes
- ✅ Rate limiting (global + per-route for auth)
- ✅ Reverse proxy to Spring Boot microservices
- ✅ Security headers via Helmet
- ✅ UUID request tracking across all logs
- ✅ Aggregated health check for all downstream services
- ✅ Structured JSON logging to file + console
- ✅ Jest + Supertest unit tests

## 🏃 Running Locally
```bash
npm install
npm run dev
```

## 📋 Gateway Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Gateway health |
| GET | `/api/health/services` | All downstream service health |
| GET | `/api/info` | Route registry info |

## Environment Variables
```env
PORT=3000
JWT_SECRET=your_secret_here
AUTH_SERVICE_URL=http://localhost:8082
ORDER_SERVICE_URL=http://localhost:8081
ETL_SERVICE_URL=http://localhost:8083
BANKING_SERVICE_URL=http://localhost:8084
ALLOWED_ORIGINS=http://localhost:4200,http://localhost:3000
```

## 👤 Author
**Venkata Sri Sai Satya Varun Bandi** — Sr. Java Full Stack Developer  
📧 bandivenkata311@gmail.com
