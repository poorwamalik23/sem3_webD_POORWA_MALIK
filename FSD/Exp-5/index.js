// Import the built-in Node.js http module
const http = require('http');

const PORT = 3000;

// In-memory array of sample student records
const students = [
  { id: 1, name: 'Aarav Sharma', age: 20, course: 'B.Tech CSE' },
  { id: 2, name: 'Priya Patel', age: 21, course: 'B.Tech IT' },
  { id: 3, name: 'Rohan Verma', age: 19, course: 'BCA' },
];

// Counter to generate unique student IDs
let nextId = 4;

// Helper function to send JSON responses with a status code
function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Helper function to read and parse JSON request bodies
function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    req.on('end', () => {
      if (!body.trim()) {
        reject(new Error('Request body is empty.'));
        return;
      }

      try {
        const parsed = JSON.parse(body);
        if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
          reject(new Error('Request body must be a JSON object.'));
          return;
        }
        resolve(parsed);
      } catch (err) {
        reject(new Error('Invalid JSON format.'));
      }
    });

    req.on('error', () => {
      reject(new Error('Error reading request body.'));
    });
  });
}

// Helper function to extract student ID from /students/:id
function getStudentId(pathname) {
  const match = pathname.match(/^\/students\/([^/]+)$/);
  return match ? match[1] : null;
}

// Create the HTTP server
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  const method = req.method;

  console.log(`Incoming request: ${method} ${pathname}`);

  try {
    // GET /students -> Return all students
    if (method === 'GET' && pathname === '/students') {
      return sendJSON(res, 200, students);
    }

    // POST /students -> Add a new student
    if (method === 'POST' && pathname === '/students') {
      let data;
      try {
        data = await parseRequestBody(req);
      } catch (err) {
        return sendJSON(res, 400, { error: err.message });
      }

      const { name, age, course } = data;
      if (
        typeof name !== 'string' ||
        !name.trim() ||
        typeof age !== 'number' ||
        !Number.isInteger(age) ||
        age <= 0 ||
        typeof course !== 'string' ||
        !course.trim()
      ) {
        return sendJSON(res, 400, {
          error: 'Required fields: name (non-empty string), age (positive integer), course (non-empty string).',
        });
      }

      const newStudent = {
        id: nextId++,
        name: name.trim(),
        age,
        course: course.trim(),
      };

      students.push(newStudent);
      return sendJSON(res, 201, newStudent);
    }

    // Check routes matching /students/:id
    const id = getStudentId(pathname);
    if (id !== null) {
      const studentIndex = students.findIndex((s) => String(s.id) === id);

      // GET /students/:id -> Return a single student
      if (method === 'GET') {
        if (studentIndex === -1) {
          return sendJSON(res, 404, { error: `Student with ID ${id} not found.` });
        }
        return sendJSON(res, 200, students[studentIndex]);
      }

      // PUT /students/:id -> Update an existing student
      if (method === 'PUT') {
        if (studentIndex === -1) {
          return sendJSON(res, 404, { error: `Student with ID ${id} not found.` });
        }

        let data;
        try {
          data = await parseRequestBody(req);
        } catch (err) {
          return sendJSON(res, 400, { error: err.message });
        }

        const { name, age, course } = data;
        if (name === undefined && age === undefined && course === undefined) {
          return sendJSON(res, 400, {
            error: 'Provide at least one field to update: name, age, or course.',
          });
        }

        if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
          return sendJSON(res, 400, { error: 'name must be a non-empty string.' });
        }
        if (age !== undefined && (typeof age !== 'number' || !Number.isInteger(age) || age <= 0)) {
          return sendJSON(res, 400, { error: 'age must be a positive integer.' });
        }
        if (course !== undefined && (typeof course !== 'string' || !course.trim())) {
          return sendJSON(res, 400, { error: 'course must be a non-empty string.' });
        }

        const existing = students[studentIndex];
        students[studentIndex] = {
          ...existing,
          name: name !== undefined ? name.trim() : existing.name,
          age: age !== undefined ? age : existing.age,
          course: course !== undefined ? course.trim() : existing.course,
        };

        return sendJSON(res, 200, students[studentIndex]);
      }

      // DELETE /students/:id -> Delete a student
      if (method === 'DELETE') {
        if (studentIndex === -1) {
          return sendJSON(res, 404, { error: `Student with ID ${id} not found.` });
        }

        const [deleted] = students.splice(studentIndex, 1);
        return sendJSON(res, 200, {
          message: `Student with ID ${id} deleted successfully.`,
          student: deleted,
        });
      }
    }

    // Handle unmatched routes or methods
    return sendJSON(res, 404, { error: 'Route not found.' });
  } catch (err) {
    console.error('Unexpected error:', err.message);
    return sendJSON(res, 500, { error: 'Internal server error.' });
  }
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
