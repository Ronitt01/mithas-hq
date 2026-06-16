import express from 'express';
import next from 'next';

async function startServer() {
  const dev = process.env.NODE_ENV !== 'production';
  const app = next({ dev });
  const handle = app.getRequestHandler();

  await app.prepare();

  const server = express();
  const PORT = 3000;

  // Delegate all requests to Next.js App Router
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`> MithasHQ Nex.js custom server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error during MithasHQ Next.js startup sequence:', err);
  process.exit(1);
});
