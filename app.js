import express from 'express';
import 'dotenv/config'
import routes from './src/modules/router.js';
import errorHandler from './src/middleware/error.middleware.js';
import authenticate from './src/middleware/authentication.middleware.js';

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', (req, res, next) => {
  if (req.path.startsWith('/dashboard')) {
    return next();
  }
  return authenticate(req, res, next);
}, routes);

app.use(errorHandler);

const port = process.env.PORT || 3001;
const host = process.env.HOST || '0.0.0.0';

app.listen(port, host, () => {
  console.log(`app is listening on ${host}:${port}`);
});