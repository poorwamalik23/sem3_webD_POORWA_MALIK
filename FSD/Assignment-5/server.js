require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies
app.use(express.json());

// Handle malformed JSON request bodies
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON format.' });
  }
  return next(err);
});

// Student CRUD routes
app.use('/students', studentRoutes);

// Handle unknown routes
app.use((req, res) => {
  return res.status(404).json({ error: 'Route not found.' });
});

// Connect to MongoDB first, then start the Express server
async function startServer() {
  try {
    await connectDB();

    const server = app.listen(PORT, () => {
      console.log(`Student Records API running at http://localhost:${PORT}`);
      console.log('Press Ctrl+C to stop the server.');
    });

    server.on('error', (err) => {
      console.error('Server error:', err.message);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    console.error(
      'Server was NOT started. Ensure MongoDB is running or update MONGO_URI in .env.'
    );
    process.exitCode = 1;
  }
}

startServer();
