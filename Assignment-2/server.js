const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware: parse JSON request bodies and serve static frontend files
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Handle malformed JSON request bodies
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON format.' });
  }
  return next(err);
});

// In-memory array of sample library books
const books = [
  { id: 1, title: 'Clean Code', author: 'Robert C. Martin', category: 'Computer Science', available: true },
  { id: 2, title: 'The Pragmatic Programmer', author: 'Andrew Hunt & David Thomas', category: 'Computer Science', available: true },
  { id: 3, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', available: false },
  { id: 4, title: 'Sapiens', author: 'Yuval Noah Harari', category: 'History', available: true },
  { id: 5, title: 'A Brief History of Time', author: 'Stephen Hawking', category: 'Science', available: false },
  { id: 6, title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', available: true },
];

// Auto-increment counter for unique book IDs
let nextId = 7;

// Helper: parse and validate positive integer book ID from route params
function parseBookId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /books -> Retrieve all books
app.get('/books', (req, res) => {
  res.status(200).json(books);
});

// POST /books -> Add a new book
app.post('/books', (req, res) => {
  const { title, author, category, available } = req.body || {};

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Book title is required.' });
  }
  if (typeof author !== 'string' || !author.trim()) {
    return res.status(400).json({ error: 'Author name is required.' });
  }
  if (typeof category !== 'string' || !category.trim()) {
    return res.status(400).json({ error: 'Category is required.' });
  }
  if (available !== undefined && typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Availability must be a boolean value.' });
  }

  const newBook = {
    id: nextId++,
    title: title.trim(),
    author: author.trim(),
    category: category.trim(),
    available: available !== undefined ? available : true,
  };

  books.push(newBook);
  return res.status(201).json(newBook);
});

// PUT /books/:id -> Update an existing book
app.put('/books/:id', (req, res) => {
  const id = parseBookId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid book ID.' });
  }

  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Book with ID ${id} not found.` });
  }

  const { title, author, category, available } = req.body || {};
  if (
    title === undefined &&
    author === undefined &&
    category === undefined &&
    available === undefined
  ) {
    return res.status(400).json({
      error: 'Provide at least one field to update: title, author, category, or available.',
    });
  }

  if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
    return res.status(400).json({ error: 'Book title must be a non-empty string.' });
  }
  if (author !== undefined && (typeof author !== 'string' || !author.trim())) {
    return res.status(400).json({ error: 'Author name must be a non-empty string.' });
  }
  if (category !== undefined && (typeof category !== 'string' || !category.trim())) {
    return res.status(400).json({ error: 'Category must be a non-empty string.' });
  }
  if (available !== undefined && typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Availability must be a boolean value.' });
  }

  const existing = books[index];
  books[index] = {
    ...existing,
    title: title !== undefined ? title.trim() : existing.title,
    author: author !== undefined ? author.trim() : existing.author,
    category: category !== undefined ? category.trim() : existing.category,
    available: available !== undefined ? available : existing.available,
  };

  return res.status(200).json(books[index]);
});

// DELETE /books/:id -> Delete a book by ID
app.delete('/books/:id', (req, res) => {
  const id = parseBookId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: 'Invalid book ID.' });
  }

  const index = books.findIndex((b) => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Book with ID ${id} not found.` });
  }

  const [deletedBook] = books.splice(index, 1);
  return res.status(200).json({
    message: `"${deletedBook.title}" was deleted successfully.`,
    book: deletedBook,
  });
});

// Handle unknown API routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Start the server on port 3000
const server = app.listen(PORT, () => {
  console.log(`Library Management System running at http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop the server.');
});

server.on('error', (err) => {
  console.error('Server error:', err.message);
});
