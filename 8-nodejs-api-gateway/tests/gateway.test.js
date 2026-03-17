const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/server');

const SECRET = '404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970';

describe('API Gateway', () => {

  describe('GET /api/health', () => {
    it('should return 200 and UP status', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('UP');
    });
  });

  describe('Auth Middleware', () => {
    it('should return 401 when no token provided', async () => {
      const res = await request(app).get('/api/orders/1');
      expect(res.statusCode).toBe(401);
    });

    it('should return 403 for invalid token', async () => {
      const res = await request(app)
        .get('/api/orders/1')
        .set('Authorization', 'Bearer invalid_token');
      expect(res.statusCode).toBe(403);
    });

    it('should pass through with valid token', async () => {
      const token = jwt.sign({ sub: 'venkata', roles: ['ROLE_USER'] }, SECRET, { expiresIn: '1h' });
      // Will get 502 since downstream service not running, but not 401/403
      const res = await request(app)
        .get('/api/orders/1')
        .set('Authorization', `Bearer ${token}`);
      expect([200, 502]).toContain(res.statusCode);
    });
  });
});
