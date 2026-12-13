
import React, { useEffect, useState } from 'react';

// Render Backend API URL
const API_BASE = "https://student-management-system-or93.onrender.com";
const API_URL = `${API_BASE}/api/students`;

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    email: '',
    department: '',
    year: ''
  });

  async function loadStudents(query = '') {
    try {
      setLoading(true);
      setError('');

      const url = query.trim()
        ? `${API_BASE}/api/search?q=${encodeURIComponent(query)}`
        : API_URL;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Unable to load students');
      }

      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents(search);
  }, [search]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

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
        body: JSON.stringify({
          ...form,
          year: form.year ? Number(form.year) : null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Operation failed');
      }

      setMessage(data.message);

      setForm({
        name: '',
        email: '',
        department: '',
        year: ''
      });

      setEditingId(null);
      await loadStudents(search);

    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(student) {
    setEditingId(student.id);

    setForm({
      name: student.name || '',
      email: student.email || '',
      department: student.department || '',
      year: student.year || ''
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed');
      }

      setMessage(data.message);
      setError('');

      await loadStudents(search);

    } catch (err) {
      setError(err.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);

    setForm({
      name: '',
      email: '',
      department: '',
      year: ''
    });
  }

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
            <strong>
              {new Set(students.map(s => s.department).filter(Boolean)).size}
            </strong>
          </div>
        </section>

        <section className="form-card">
          <h2>{editingId ? '✏️ Edit Student' : '➕ Add New Student'}</h2>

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
            />

            <input
              name="year"
              type="number"
              min="1"
              placeholder="Year"
              value={form.year}
              onChange={handleChange}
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

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        <section className="table-card">
          <h2>📚 Student Details</h2>

          <input
            className="search"
            placeholder="🔍 Search by name, email or department..."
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
                    <th>Email</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map(student => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>{student.year || '-'}</td>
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

                  {students.length === 0 && (
                    <tr>
                      <td colSpan="6">No students found.</td>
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
