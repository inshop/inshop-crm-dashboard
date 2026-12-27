import { createServer } from 'node:http';

// A server that answers its page and exits with code 143 on SIGTERM, as Next's standalone
// server does, so the smoke check accepts it.
process.on('SIGTERM', () => {
  process.exit(143);
});
createServer((request, response) => {
  response.setHeader('content-type', 'text/html');
  response.end('<!DOCTYPE html><html><body>Home</body></html>');
}).listen(Number(process.env.PORT));
