import { createServer } from 'node:http';

// A server whose page answers an error: every path is a 500, so the smoke check refuses it.
createServer((request, response) => {
  response.statusCode = 500;
  response.setHeader('content-type', 'text/html');
  response.end('<!DOCTYPE html><html><body>Error</body></html>');
}).listen(Number(process.env.PORT));
