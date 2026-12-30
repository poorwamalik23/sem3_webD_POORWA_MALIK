// Import required modules
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Helper function to read and send an HTML file using fs.readFile()
function serveHtmlFile(res, fileName) {
  const filePath = path.join(__dirname, fileName);

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      console.error(`Error reading ${fileName}:`, err.message);
      return res.status(500).send('500 Internal Server Error: Unable to load the requested page.');
    }

    res.status(200).type('html').send(data);
  });
}

// Route: GET / -> home.html
app.get('/', (req, res) => {
  serveHtmlFile(res, 'home.html');
});

// Route: GET /about -> about.html
app.get('/about', (req, res) => {
  serveHtmlFile(res, 'about.html');
});

// Route: GET /contact -> contact.html
app.get('/contact', (req, res) => {
  serveHtmlFile(res, 'contact.html');
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).send('404 Not Found: Page does not exist.');
});

// Start the Express server on port 3000
const server = app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server.');
});

// Handle server errors (for example, if port 3000 is already in use)
server.on('error', (err) => {
  console.error('Server error:', err.message);
});
