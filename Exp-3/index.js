// Import the built-in Node.js http module
const http = require('http');

const PORT = 3000;

// Create the HTTP server
const server = http.createServer((req, res) => {
  // Log the request method and URL in the terminal
  console.log(`Incoming request: ${req.method} ${req.url}`);

  // Set HTTP status code to 200 (OK) and Content-Type header to text/plain
  res.writeHead(200, { 'Content-Type': 'text/plain' });

  // Send "Hello World" and end the response
  res.end('Hello World');
});

// Handle server errors (for example, if port 3000 is already in use)
server.on('error', (err) => {
  console.error('Server error:', err.message);
});

// Start listening on port 3000
server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server.');
});
