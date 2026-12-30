const fs = require('fs');

const fileName = 'student.txt';

try {
  // 1. CREATE
  console.log('=== CREATE ===');
  const studentData = 'Name: Aarav Sharma\nRoll No: 101\nCourse: B.Tech CSE\n';
  fs.writeFileSync(fileName, studentData, 'utf8');
  console.log(`${fileName} created successfully.\n`);

  // 2. READ
  console.log('=== READ ===');
  const content = fs.readFileSync(fileName, 'utf8');
  console.log(content);

  // 3. UPDATE
  console.log('=== UPDATE ===');
  const additionalData = 'Semester: 5\nGrade: A\n';
  fs.appendFileSync(fileName, additionalData, 'utf8');
  const updatedContent = fs.readFileSync(fileName, 'utf8');
  console.log('Updated file contents:');
  console.log(updatedContent);

  // 4. DELETE
  console.log('=== DELETE ===');
  if (fs.existsSync(fileName)) {
    fs.unlinkSync(fileName);
    console.log(`${fileName} deleted successfully.`);
  } else {
    console.log(`${fileName} does not exist.`);
  }
} catch (err) {
  console.error('An error occurred:', err.message);
}
