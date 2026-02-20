import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {  Trash2, Edit3, Heart } from 'lucide-react';

const API_URL = 'http://localhost:5001/api/students';

function App() {
  const [students, setStudents] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', course: '', age: '',
    allowance: '', gwa: '', yearLevel: '', unitsEnrolled: ''
  });

  useEffect(() => { fetchStudents(); }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get(API_URL);
      if (res.data && Array.isArray(res.data)) setStudents(res.data);
    } catch (err) { console.error('Fetch Error:', err); }
  };

const handleSubmit = async (e) => {
    e.preventDefault();
    const dataToSend = {
      ...formData,
      age: Math.max(0, Number(formData.age)),
      allowance: Math.max(0, Number(formData.allowance)),
      gwa: Number(formData.gwa),
      yearLevel: Number(formData.yearLevel),
      unitsEnrolled: Math.max(0, Number(formData.unitsEnrolled))
    };

    try {
      if (isEditing) {
        await axios.put(`${API_URL}/${editId}`, dataToSend);
        setIsEditing(false);
        setEditId(null);
      } else {
        await axios.post(API_URL, dataToSend);
      }
      resetForm();
      fetchStudents();
    } catch (err) { 
      alert(err.response?.data?.message || 'Error saving record.'); 
    }
  };
  const resetForm = () => {
    setFormData({ name: '', email: '', course: '', age: '', allowance: '', gwa: '', yearLevel: '', unitsEnrolled: '' });
    setIsEditing(false);
    setEditId(null);
  };

  const handleEdit = (s) => {
    setIsEditing(true);
    setEditId(s._id);
    const { name, email, course, age, allowance, gwa, yearLevel, unitsEnrolled } = s;
    setFormData({ name, email, course, age, allowance, gwa, yearLevel, unitsEnrolled });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteStudent = async (id) => {
    if (window.confirm('Delete record?')) {
      await axios.delete(`${API_URL}/${id}`);
      fetchStudents();
    }
  };

  return (
    <div style={styles.pageWrapper}>
      <header style={styles.mainTitle}>
        <Heart size={32} fill="#ff85a2" color="#ff85a2" /> 
        STUDENT MANAGEMENT SYSTEM 
        <Heart size={32} fill="#ff85a2" color="#ff85a2" />
      </header>

      {/* FORM CARD */}
      <div style={styles.formCard}>
        <div style={styles.sectionTitle}>{isEditing ? 'EDIT STUDENT DETAILS' : 'ADD NEW STUDENT'}</div>
        <form onSubmit={handleSubmit} style={styles.formContent}>
          <div style={styles.grid}>
            {Object.keys(formData).map((key) => (
              <div key={key} style={styles.field}>
                <label style={styles.label}>
                  {key === 'unitsEnrolled' ? 'Units Enrolled' : 
                   key === 'yearLevel' ? 'Year Level' : 
                   key.charAt(0).toUpperCase() + key.slice(1)}
                </label>
                <input
                  style={styles.input}
                  type={['age', 'allowance', 'gwa', 'yearLevel', 'unitsEnrolled'].includes(key) ? 'number' : 'text'}
                  step={key === 'gwa' ? '0.01' : undefined}
                  value={formData[key]}
                  onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                  required
                />
              </div>
            ))}
          </div>
          <button type="submit" style={isEditing ? styles.updateBtn : styles.addBtn}>
            {isEditing ? 'SAVE CHANGES' : 'REGISTER STUDENT'}
          </button>
        </form>
      </div>

      {/* TABLE CARD  */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <div style={styles.sectionTitle}>STUDENT RECORDS</div>
          <div style={styles.totalBadge}>Total Records: {students.length}</div>
        </div>

        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Full Name</th>
                <th style={styles.th}>Monthly Allowance</th>
                <th style={styles.th}>Course</th>
                <th style={styles.th}>GWA</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td style={styles.td}>{s.name}</td>
                  <td style={styles.td}>₱{Number(s.allowance).toLocaleString()}</td>
                  <td style={styles.td}>{s.course}</td>
                  <td style={styles.td}>{Number(s.gwa).toFixed(2)}</td>
                  <td style={styles.td}>
                    <span style={s.status === 'REGULAR' ? styles.statusReg : styles.statusIrreg}>
                      {s.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionGroup}>
                      <Edit3 size={18} style={styles.editIcon} onClick={() => handleEdit(s)} />
                      <Trash2 size={18} style={styles.delIcon} onClick={() => deleteStudent(s._id)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  pageWrapper: {
    minHeight: '100vh',
    padding: '40px 20px',
    background: 'linear-gradient(135deg, #fff5f7 0%, #fce4ec 50%, #f8bbd0 100%)',
    fontFamily: "'Poppins', sans-serif"
  },
  mainTitle: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px',
    color: '#ad1457', fontSize: 'clamp(1.5rem, 5vw, 2.5rem)', fontWeight: 900, marginBottom: '40px'
  },
  formCard: {
    maxWidth: '1200px', margin: '0 auto 40px auto', padding: '30px',
    background: 'rgba(255, 255, 255, 0.9)', borderRadius: '24px', boxShadow: '0 10px 30px rgba(240, 98, 146, 0.2)',
    border: '1px solid #f8bbd0'
  },
  sectionTitle: { color: '#880e4f', fontSize: '1.8rem', fontWeight: 800, marginBottom: '20px' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)', 
    gap: '20px', marginBottom: '25px'
  },
  label: { color: '#c2185b', fontWeight: 700, fontSize: '0.85rem', marginBottom: '5px' },
  input: {
    width: '100%', padding: '12px', borderRadius: '12px', border: '2px solid #fce4ec',
    background: '#fff', color: '#880e4f', outline: 'none', boxSizing: 'border-box'
  },
  addBtn: {
    width: '100%', padding: '15px', borderRadius: '12px', border: 'none', fontWeight: 800,
    background: '#ec407a', color: 'white', cursor: 'pointer', fontSize: '1rem'
  },
  updateBtn: {
    width: '100%', padding: '15px', borderRadius: '12px', border: 'none', fontWeight: 800,
    background: '#ba68c8', color: 'white', cursor: 'pointer', fontSize: '1rem'
  },
  tableCard: {
    maxWidth: '1200px', margin: '0 auto', padding: '30px',
    background: 'white', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)'
  },
  tableHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  totalBadge: { background: '#fce4ec', color: '#ad1457', padding: '8px 16px', borderRadius: '20px', fontWeight: 700 },
  tableContainer: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '15px', color: '#ad1457', textAlign: 'center', fontWeight: 800, borderBottom: '2px solid #fce4ec' },
  td: { padding: '15px', color: '#4a4a4a', textAlign: 'center', borderBottom: '1px solid #fff5f7' },
  statusReg: { color: '#22c55e', fontWeight: 'bold' },
  statusIrreg: { color: '#ef4444', fontWeight: 'bold' },
  actionGroup: { display: 'flex', gap: '15px', justifyContent: 'center' },
  editIcon: { cursor: 'pointer', color: '#ba68c8' },
  delIcon: { cursor: 'pointer', color: '#f06292' }
};

export default App;