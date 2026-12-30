// Import MongoClient from the official mongodb Node.js driver
const { MongoClient } = require('mongodb');

// Default local MongoDB connection string.
// To use MongoDB Atlas instead, set the MONGO_URI environment variable
// or replace this URL with your Atlas connection string:
// mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority
const url = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';
const collectionName = 'students';

// Sample student records (each has name, age, course, rollNo)
const sampleStudents = [
  { name: 'Aarav Sharma', age: 20, course: 'B.Tech CSE', rollNo: 'CS101' },
  { name: 'Priya Patel', age: 21, course: 'B.Tech IT', rollNo: 'IT102' },
  { name: 'Rohan Verma', age: 19, course: 'BCA', rollNo: 'BC103' },
];

async function main() {
  // Short timeout so unavailable local MongoDB fails quickly with a clear error
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });

  try {
    // 1. Connect to MongoDB
    await client.connect();
    console.log('Successfully connected to MongoDB.');

    // 2. Access (or create upon first collection/write) the studentDB database
    const db = client.db(dbName);
    console.log(`Database name: ${db.databaseName}`);

    // 3. Check if the students collection exists; create it if it does not
    const existingCollections = await db.listCollections({ name: collectionName }).toArray();
    if (existingCollections.length === 0) {
      await db.createCollection(collectionName);
      console.log(`Collection "${collectionName}" created.`);
    } else {
      console.log(`Collection "${collectionName}" already exists.`);
    }

    const studentsCollection = db.collection(collectionName);
    console.log(`Collection name: ${studentsCollection.collectionName}`);

    // 4. Verify that the collection exists after creation
    const verifiedCollections = await db.listCollections({ name: collectionName }).toArray();
    if (verifiedCollections.length > 0) {
      console.log(`Verified: Collection "${collectionName}" exists in database "${dbName}".`);
    } else {
      throw new Error(`Verification failed: Collection "${collectionName}" was not found.`);
    }

    // 5. Avoid inserting duplicates: check document count before inserting
    const existingCount = await studentsCollection.countDocuments();
    if (existingCount === 0) {
      const insertResult = await studentsCollection.insertMany(sampleStudents);
      console.log(`Inserted ${insertResult.insertedCount} sample student records.`);
    } else {
      console.log(
        `Collection already contains ${existingCount} record(s); skipping sample insert to avoid duplicates.`
      );
    }

    // 6. Fetch and display all student records
    const allStudents = await studentsCollection.find({}).toArray();
    console.log('\nStudent Records in studentDB.students:');
    console.log(allStudents);
  } catch (err) {
    console.error('\nMongoDB Error:', err.message);
    console.error(
      'Make sure MongoDB is installed and running locally at mongodb://127.0.0.1:27017, ' +
        'or set MONGO_URI to your MongoDB Atlas connection string.'
    );
    process.exitCode = 1;
  } finally {
    // 7. Always close the database connection properly
    await client.close();
    console.log('\nMongoDB connection closed.');
  }
}

main();
