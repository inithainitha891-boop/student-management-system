
import React, { useEffect, useState } from 'react';
import './App.css';

// Correct Backend URL
const API_URL = 'https://student-management-system-1-3xho.onrender.com/api/students';

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    register_number: '',
    department: '',
    email: ''
  });

  // Load students
  async function loadStudents() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load students');
      }

      if (!Array.isArray(data)) {
        throw new Error('Invalid student data received');
      }

      setStudents(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  // Handle input
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Add or Update student
  async function handleSubmit(e) {
    e.preventDefault();

    setMessage('');
    setError('');

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Student operation failed');
      }

      setMessage(data.message);

      setForm({
        name: '',
        register_number: '',
        department: '',
        email: ''
      });

      setEditingId(null);
      await loadStudents();

    } catch (err) {
      setError(err.message);
    }
  }

  // Edit student
  function handleEdit(student) {
    setEditingId(student.id);

    setForm({
      name: student.name || '',
      register_number: student.register_number || '',
      department: student.department || '',
      email: student.email || ''
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Delete student
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this student?'
    );

    if (!confirmDelete) return;

    try {
      setMessage('');
      setError('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed');
      }

      setMessage(data.message);
      await loadStudents();

    } catch (err) {
      setError(err.message);
    }
  }

  // Cancel edit
  function cancelEdit() {
    setEditingId(null);

    setForm({
      name: '',
      register_number: '',
      department: '',
      email: ''
    });
  }

  // Search students in frontend
  const filteredStudents = students.filter(student => {
    const searchText = search.toLowerCase();

    return (
      (student.name || '').toLowerCase().includes(searchText) ||
      (student.email || '').toLowerCase().includes(searchText) ||
      (student.department || '').toLowerCase().includes(searchText) ||
      (student.register_number || '').toLowerCase().includes(searchText)
    );
  });

  const departmentCount = new Set(
    students.map(s => s.department).filter(Boolean)
  ).size;

  return (
    <div className="app">

      <header className="header">
        <h1>🎓 Student Management System</h1>
        <p>Manage your students easily</p>
      </header>

      <main className="content">

        <section className="stats">
          <div className="stat-card">
            <h3>Total Students</h3>
            <strong>{students.length}</strong>
          </div>

          <div className="stat-card">
            <h3>Departments</h3>
            <strong>{departmentCount}</strong>
          </div>
        </section>

        <section className="form-card">
          <h2>
            {editingId ? '✏️ Edit Student' : '➕ Add New Student'}
          </h2>

          <form onSubmit={handleSubmit}>

            <input
              name="name"
              placeholder="Student Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              name="department"
              placeholder="Department"
              value={form.department}
              onChange={handleChange}
              required
            />

            <input
              name="register_number"
              placeholder="Register Number"
              value={form.register_number}
              onChange={handleChange}
              required
            />

            <button className="primary-btn" type="submit">
              {editingId ? 'Update Student' : 'Add Student'}
            </button>

            {editingId && (
              <button
                className="cancel-btn"
                type="button"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </form>
        </section>

        {message && (
          <p className="success">{message}</p>
        )}

        {error && (
          <p className="error">{error}</p>
        )}

        <section className="table-card">
          <h2>📚 Student Details</h2>

          <input
            className="search"
            placeholder="🔍 Search by name, email, department or register number..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading students...</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Register Number</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map(student => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.register_number}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(student)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(student.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        No students found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default App;
