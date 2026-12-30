// Import MongoClient from the official mongodb Node.js driver
const { MongoClient } = require('mongodb');

// Default local MongoDB connection string.
// To use MongoDB Atlas instead, set MONGO_URI in your environment.
const url = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const dbName = 'studentDB';
const collectionName = 'students';

// 5 sample student records for the CRUD demonstration
const sampleStudents = [
  { name: 'Aarav Sharma', age: 19, course: 'B.Tech CSE', rollNo: 'S101' },
  { name: 'Priya Patel', age: 21, course: 'B.Tech IT', rollNo: 'S102' },
  { name: 'Rohan Verma', age: 22, course: 'BCA', rollNo: 'S103' },
  { name: 'Neha Singh', age: 20, course: 'B.Tech AI', rollNo: 'S104' },
  { name: 'Kabir Mehta', age: 23, course: 'MCA', rollNo: 'S105' },
];

async function main() {
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });

  try {
    // Connect to MongoDB
    await client.connect();
    console.log('Connected successfully to MongoDB.\n');

    const db = client.db(dbName);
    const students = db.collection(collectionName);

    // 1. INSERT
    console.log('=== INSERT ===');
    const sampleRollNos = sampleStudents.map((s) => s.rollNo);
    const existingSampleDocs = await students
      .find({ rollNo: { $in: sampleRollNos } }, { projection: { rollNo: 1 } })
      .toArray();
    const existingRollNos = new Set(existingSampleDocs.map((doc) => doc.rollNo));
    const recordsToInsert = sampleStudents.filter((s) => !existingRollNos.has(s.rollNo));

    if (recordsToInsert.length > 0) {
      const insertResult = await students.insertMany(recordsToInsert);
      console.log(`Inserted ${insertResult.insertedCount} student record(s) using insertMany().`);
    } else {
      console.log('All 5 sample roll numbers already exist; skipping insert to avoid duplicates.');
    }

    const afterInsert = await students.find({ rollNo: { $in: sampleRollNos } }).toArray();
    console.log(`Verified sample records count: ${afterInsert.length}`);
    console.log(afterInsert);

    // 2. FIND (students older than 20 using $gt)
    console.log('\n=== FIND (age > 20) ===');
    const olderStudents = await students.find({ age: { $gt: 20 } }).toArray();
    console.log(`Found ${olderStudents.length} student(s) older than 20:`);
    console.log(olderStudents);

    // 3. UPDATE (update age of one student using $set, identified by rollNo)
    console.log('\n=== UPDATE ===');
    const rollToUpdate = 'S101';
    const newAge = 21;
    const updateResult = await students.updateOne(
      { rollNo: rollToUpdate },
      { $set: { age: newAge } }
    );
    console.log(
      `Matched: ${updateResult.matchedCount}, Modified: ${updateResult.modifiedCount} (rollNo: ${rollToUpdate})`
    );
    const updatedStudent = await students.findOne({ rollNo: rollToUpdate });
    console.log('Updated student record:');
    console.log(updatedStudent);

    // 4. DELETE (delete one student using deleteOne(), identified by rollNo)
    console.log('\n=== DELETE ===');
    const rollToDelete = 'S105';
    const deleteResult = await students.deleteOne({ rollNo: rollToDelete });
    if (deleteResult.deletedCount === 1) {
      console.log(`Student with rollNo "${rollToDelete}" deleted successfully.`);
    } else {
      console.log(`No student found with rollNo "${rollToDelete}" to delete.`);
    }

    const verifyDeleted = await students.findOne({ rollNo: rollToDelete });
    console.log(
      `Verification after delete: record exists = ${verifyDeleted !== null}`
    );
  } catch (err) {
    console.error('\nMongoDB Error:', err.message);
    console.error(
      'Make sure MongoDB is running at mongodb://127.0.0.1:27017, or set MONGO_URI to your MongoDB Atlas URI.'
    );
    process.exitCode = 1;
  } finally {
    await client.close();
    console.log('\nMongoDB connection closed.');
  }
}

main();
