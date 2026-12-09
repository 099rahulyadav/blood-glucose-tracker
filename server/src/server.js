import { createApp } from './app.js';
import { config } from './config/env.js';

if (config.nodeEnv === 'production' && config.jwtSecret === 'development-only-secret') {
  throw new Error('JWT_SECRET must be set in production.');
}

createApp().listen(config.port, () => {
  console.log(`Sweety API listening on http://localhost:${config.port}`);
});
