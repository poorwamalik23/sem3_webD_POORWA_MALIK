const mongoose = require('mongoose');
const Student = require('../models/Student');

// Validate strict 24-character hex MongoDB ObjectId
function isValidObjectId(id) {
  return (
    mongoose.Types.ObjectId.isValid(id) &&
    new mongoose.Types.ObjectId(id).toString() === id
  );
}

// Centralized error handler for Mongoose validation, duplicate keys, and CastError
function handleError(res, err) {
  if (err && err.code === 11000) {
    return res.status(400).json({
      error: 'A student with this email already exists.',
    });
  }

  if (err && err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      error: 'Validation failed.',
      details: messages,
    });
  }

  if (err && err.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid MongoDB ObjectId.',
    });
  }

  console.error('Database error:', err.message);
  return res.status(500).json({ error: 'Internal server error.' });
}

// 1. POST /students -> Create a new student
async function createStudent(req, res) {
  try {
    const { name, email, age, course, enrollmentDate } = req.body || {};

    const studentData = { name, email, age, course };
    if (enrollmentDate !== undefined) {
      studentData.enrollmentDate = enrollmentDate;
    }

    const student = await Student.create(studentData);
    return res.status(201).json(student);
  } catch (err) {
    return handleError(res, err);
  }
}

// 2. GET /students -> Retrieve all students (supports optional ?minAge=20)
async function getStudents(req, res) {
  try {
    const filter = {};

    if (req.query.minAge !== undefined) {
      const rawMinAge = req.query.minAge;
      const minAge = Number(rawMinAge);

      if (rawMinAge === '' || !Number.isFinite(minAge) || minAge < 0) {
        return res.status(400).json({
          error: 'Query parameter "minAge" must be a valid non-negative number.',
        });
      }

      filter.age = { $gte: minAge };
    }

    const students = await Student.find(filter).sort({ enrollmentDate: -1 });
    return res.status(200).json(students);
  } catch (err) {
    return handleError(res, err);
  }
}

// 3. GET /students/:id -> Retrieve a student by MongoDB ObjectId
async function getStudentById(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid MongoDB ObjectId.' });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ error: `Student with ID ${id} not found.` });
    }

    return res.status(200).json(student);
  } catch (err) {
    return handleError(res, err);
  }
}

// 4. PUT /students/:id -> Update student details using $set
async function updateStudent(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid MongoDB ObjectId.' });
    }

    const { name, email, age, course, enrollmentDate } = req.body || {};
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (age !== undefined) updates.age = age;
    if (course !== undefined) updates.course = course;
    if (enrollmentDate !== undefined) updates.enrollmentDate = enrollmentDate;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: 'Provide at least one field to update: name, email, age, course, or enrollmentDate.',
      });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: `Student with ID ${id} not found.` });
    }

    return res.status(200).json(updatedStudent);
  } catch (err) {
    return handleError(res, err);
  }
}

// 5. DELETE /students/:id -> Delete a student by MongoDB ObjectId
async function deleteStudent(req, res) {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid MongoDB ObjectId.' });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({ error: `Student with ID ${id} not found.` });
    }

    return res.status(200).json({
      message: `Student with ID ${id} deleted successfully.`,
      student: deletedStudent,
    });
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
