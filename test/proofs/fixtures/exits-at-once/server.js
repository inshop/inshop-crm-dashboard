// A server that writes an error and exits at once, before it listens, so the smoke check says
// how it ended.
process.stderr.write('Error: the database is not reachable\n');
process.exit(3);
