import { createServer } from 'node:http';

// A server that answers its page and ignores SIGTERM, so the smoke check has to kill it.
process.on('SIGTERM', () => {});
createServer((request, response) => {
  response.setHeader('content-type', 'text/html');
  response.end('<!DOCTYPE html><html><body>Home</body></html>');
}).listen(Number(process.env.PORT));
