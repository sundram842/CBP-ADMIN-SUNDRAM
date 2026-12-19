/*
 * Local stand-in for the admin API, built on json-server.
 *   /admin/*  the routes the portal calls, wrapped as { data } / { errors }
 *   /db/*     plain json-server CRUD over db.json, handy for inspecting data
 */
const jsonServer = require('json-server');
const { db, dbRouter, ApiError, fail, readToken, bearer } = require('./core');
const { PASSWORD } = require('./seed');

const PORT = Number(process.env.MOCK_PORT) || 3000;
const server = jsonServer.create();

server.use((req, res, next) => {
  // Some services join a base URL ending in "/" with a path starting in "/".
  const [pathname, ...query] = req.url.split('?');
  req.url = [pathname.replace(/\/{2,}/g, '/'), ...query].join('?');
  next();
});
server.use(jsonServer.defaults());

// Own parser: the portal also sends plain text and bare numbers as bodies.
server.use((req, res, next) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('error', next);
  req.on('end', () => {
    const text = Buffer.concat(chunks).toString('utf8');
    const isJson = /json/.test(req.headers['content-type'] || '');
    try {
      req.body = text && isJson ? JSON.parse(text) : text || {};
    } catch {
      res.status(400).json({ errors: [{ code: 'error_invalid_json' }] });
      return;
    }
    req._body = true; // tells json-server's own parser to stand down
    next();
  });
});

/**
 * Registers an /admin route. The handler returns the `data` payload (or calls
 * `fail`); changes are saved after every successful write.
 * options: `status` on success, `open` to skip the login check, `bare` to also
 * put the payload at the top level of the response.
 */
function route(method, path, handler, options = {}) {
  const { status = 200, open = false, bare = false } = options;
  server[method](`/admin/${path}`, (req, res, next) => {
    try {
      if (!open) {
        req.user =
          readToken(bearer(req), 'access') || fail('error_unauthorized', 401);
        req.locationId =
          Number(req.headers['location-id']) || req.user.lastUsedLocation;
      }
      const data = handler(req);
      if (method !== 'get') db.write();
      res.status(status).json(bare ? { ...data, data } : { data });
    } catch (error) {
      if (error instanceof ApiError) {
        res.status(error.status).json({ errors: [{ code: error.message }] });
      } else {
        next(error);
      }
    }
  });
}

require('./routes/people')(route);
require('./routes/setup')(route);
require('./routes/batches')(route);
require('./routes/classes')(route);

server.use('/admin', (req, res) => {
  console.warn(`[mock] no route for ${req.method} ${req.originalUrl}`);
  res.status(404).json({ errors: [{ code: 'error_route_not_mocked' }] });
});
server.use('/db', dbRouter);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
server.use((error, req, res, next) => {
  console.error(`[mock] ${req.method} ${req.originalUrl}`, error);
  res.status(500).json({ errors: [{ code: 'error_internal' }] });
});

server
  .listen(PORT, 'localhost', () => {
    console.log(`Mock API:  http://localhost:${PORT}/admin/`);
    console.log(`Raw data:  http://localhost:${PORT}/db`);
    console.log(`Log in as: admin@example.com / ${PASSWORD}`);
  })
  .on('error', (error) => {
    console.error(
      error.code === 'EADDRINUSE'
        ? `Port ${PORT} is already in use.`
        : error.message,
    );
    process.exit(1);
  });
