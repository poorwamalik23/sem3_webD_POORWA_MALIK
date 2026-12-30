// Import required packages
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = 3000;

// MongoDB configuration (defaults to local MongoDB; override via MONGO_URI for Atlas)
const url = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';
const collectionName = 'students';

const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });
let studentsCollection;

// Parse incoming JSON request bodies
app.use(express.json());

// Handle malformed JSON request bodies
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON format.' });
  }
  return next(err);
});

// Helper to validate a 24-character hex MongoDB ObjectId string
function isValidObjectId(id) {
  return ObjectId.isValid(id) && new ObjectId(id).toString() === id;
}

// 1. POST /students -> Insert a new student into MongoDB
app.post('/students', async (req, res) => {
  try {
    const { name, age, course, rollNo } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof age !== 'number' ||
      !Number.isInteger(age) ||
      age <= 0 ||
      typeof course !== 'string' ||
      !course.trim() ||
      typeof rollNo !== 'string' ||
      !rollNo.trim()
    ) {
      return res.status(400).json({
        error:
          'Required fields: name (string), age (positive integer), course (string), rollNo (string).',
      });
    }

    const newStudent = {
      name: name.trim(),
      age,
      course: course.trim(),
      rollNo: rollNo.trim(),
    };

    const result = await studentsCollection.insertOne(newStudent);
    const createdStudent = { _id: result.insertedId, ...newStudent };

    return res.status(201).json(createdStudent);
  } catch (err) {
    console.error('POST /students error:', err.message);
    return res.status(500).json({ error: 'Failed to create student.' });
  }
});

// 2. GET /students -> Retrieve all students from MongoDB
app.get('/students', async (req, res) => {
  try {
    const students = await studentsCollection.find({}).toArray();
    return res.status(200).json(students);
  } catch (err) {
    console.error('GET /students error:', err.message);
    return res.status(500).json({ error: 'Failed to retrieve students.' });
  }
});

// 3. PUT /students/:id -> Update an existing student using ObjectId and $set
app.put('/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid MongoDB ObjectId.' });
    }

    const { name, age, course, rollNo } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'name must be a non-empty string.' });
      }
      updates.name = name.trim();
    }
    if (age !== undefined) {
      if (typeof age !== 'number' || !Number.isInteger(age) || age <= 0) {
        return res.status(400).json({ error: 'age must be a positive integer.' });
      }
      updates.age = age;
    }
    if (course !== undefined) {
      if (typeof course !== 'string' || !course.trim()) {
        return res.status(400).json({ error: 'course must be a non-empty string.' });
      }
      updates.course = course.trim();
    }
    if (rollNo !== undefined) {
      if (typeof rollNo !== 'string' || !rollNo.trim()) {
        return res.status(400).json({ error: 'rollNo must be a non-empty string.' });
      }
      updates.rollNo = rollNo.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: 'Provide at least one field to update: name, age, course, or rollNo.',
      });
    }

    const objectId = new ObjectId(id);
    const result = await studentsCollection.updateOne({ _id: objectId }, { $set: updates });

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: `Student with ID ${id} not found.` });
    }

    const updatedStudent = await studentsCollection.findOne({ _id: objectId });
    return res.status(200).json(updatedStudent);
  } catch (err) {
    console.error('PUT /students/:id error:', err.message);
    return res.status(500).json({ error: 'Failed to update student.' });
  }
});

// 4. DELETE /students/:id -> Delete a student using ObjectId
app.delete('/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid MongoDB ObjectId.' });
    }

    const result = await studentsCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: `Student with ID ${id} not found.` });
    }

    return res.status(200).json({ message: `Student with ID ${id} deleted successfully.` });
  } catch (err) {
    console.error('DELETE /students/:id error:', err.message);
    return res.status(500).json({ error: 'Failed to delete student.' });
  }
});

// Handle unknown routes
app.use((req, res) => {
  return res.status(404).json({ error: 'Route not found.' });
});

// Connect to MongoDB first, then start the Express server
async function startServer() {
  try {
    await client.connect();
    const db = client.db(dbName);
    studentsCollection = db.collection(collectionName);
    console.log(`Connected to MongoDB (${dbName}.${collectionName}).`);

    const server = app.listen(PORT, () => {
      console.log(`REST API server running at http://localhost:${PORT}`);
      console.log('Press Ctrl+C to stop the server.');
    });

    server.on('error', (err) => {
      console.error('Server error:', err.message);
    });

    process.on('SIGINT', async () => {
      await client.close();
      console.log('\nMongoDB connection closed.');
      process.exit(0);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    console.error(
      'Server was NOT started. Ensure MongoDB is running at mongodb://127.0.0.1:27017, or set MONGO_URI.'
    );
    await client.close();
    process.exitCode = 1;
  }
}

startServer();
