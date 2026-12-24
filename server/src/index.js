import app from './app.js';
import { env } from './config/env.js';
import { connectRedis } from './config/redis.js';

await connectRedis();

app.listen(env.port, () => {
  console.log(`Server listening on port ${env.port}`);
});

