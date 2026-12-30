// Import the built-in Node.js http module
const http = require('http');

const PORT = 3000;

// Create the HTTP server
const server = http.createServer((req, res) => {
  // Parse the pathname so query strings do not break route matching
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  // Set common headers for all responses
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Powered-By', 'Node.js-HTTP');

  console.log(`Incoming request: ${req.method} ${req.url}`);

  // Handle non-GET methods on known GET routes
  const knownRoutes = ['/', '/about', '/info'];
  if (knownRoutes.includes(pathname) && req.method !== 'GET') {
    res.writeHead(405, {
      'Content-Type': 'application/json',
      Allow: 'GET',
    });
    res.end(
      JSON.stringify({
        error: `Method ${req.method} is not allowed for ${pathname}. Use GET.`,
      })
    );
    return;
  }

  // 1. GET / -> Plain text greeting
  if (pathname === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Hello! Welcome to the Static File and Custom Header Server.');
    return;
  }

  // 2. GET /about -> Simple HTML page with custom headers
  if (pathname === '/about' && req.method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/html',
      'X-Custom-Header': 'Assignment-3-About-Page',
      'X-Author': 'FSD Workshop Student',
    });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>About - Node.js HTTP Server</title>
</head>
<body>
  <h1>About This Server</h1>
  <p>This HTML page is served directly by Node.js using http.createServer() with custom response headers.</p>
</body>
</html>`);
    return;
  }

  // 3. GET /info -> Server and request information as JSON
  if (pathname === '/info' && req.method === 'GET') {
    const info = {
      server: 'Node.js HTTP Server',
      method: req.method,
      url: req.url,
      port: PORT,
      timestamp: new Date().toISOString(),
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(info, null, 2));
    return;
  }

  // 4. Any unmatched route -> 404 JSON error
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(
    JSON.stringify({
      error: 'Route not found',
      message: `No handler found for ${req.method} ${req.url}`,
    })
  );
});

// Handle server startup or runtime errors
server.on('error', (err) => {
  console.error('Server error:', err.message);
});

// Start listening on port 3000
server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT} (Port: ${PORT})`);
  console.log('Press Ctrl+C to stop the server.');
});
