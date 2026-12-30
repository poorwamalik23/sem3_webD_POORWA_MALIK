// Import required packages
const express = require('express');
const { buildSchema } = require('graphql');
const { graphqlHTTP } = require('express-graphql');

const app = express();
const PORT = 3000;

// In-memory sample student data
const students = [
  { id: '1', name: 'Aarav Sharma', age: 20, course: 'B.Tech CSE' },
  { id: '2', name: 'Priya Patel', age: 21, course: 'B.Tech IT' },
  { id: '3', name: 'Rohan Verma', age: 19, course: 'BCA' },
];

// Counter for assigning IDs to newly added students
let nextId = students.length + 1;

// Define the GraphQL schema using buildSchema()
const schema = buildSchema(`
  type Student {
    id: ID!
    name: String!
    age: Int!
    course: String!
  }

  type Query {
    hello: String
    students: [Student]
    student(id: ID!): Student
  }

  type Mutation {
    addStudent(name: String!, age: Int!, course: String!): Student
  }
`);

// Define resolvers for queries and mutations
const root = {
  // Returns a welcome message
  hello: () => 'Welcome to the Student GraphQL API!',

  // Returns all students from the in-memory array
  students: () => students,

  // Returns a single student by ID, or throws an error if not found
  student: ({ id }) => {
    const foundStudent = students.find((s) => s.id === String(id));
    if (!foundStudent) {
      throw new Error(`Student with ID "${id}" not found.`);
    }
    return foundStudent;
  },

  // Adds a new student to the in-memory array and returns it
  addStudent: ({ name, age, course }) => {
    if (!name.trim() || !course.trim() || age <= 0) {
      throw new Error('Please provide a valid name, course, and positive age.');
    }

    const newStudent = {
      id: String(nextId++),
      name: name.trim(),
      age,
      course: course.trim(),
    };

    students.push(newStudent);
    return newStudent;
  },
};

// Configure the /graphql endpoint with GraphiQL enabled
app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
  })
);

// General Express error-handling middleware
app.use((err, req, res, next) => {
  console.error('Express error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Start the server on port 3000
const server = app.listen(PORT, () => {
  console.log(`GraphQL server running at http://localhost:${PORT}/graphql`);
  console.log('Open that URL in your browser to use GraphiQL.');
});

// Handle server errors (for example, if port 3000 is already in use)
server.on('error', (err) => {
  console.error('Server error:', err.message);
});
