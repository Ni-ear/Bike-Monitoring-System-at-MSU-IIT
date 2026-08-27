import React, { useState, useEffect } from 'react';
import axios from 'axios';

import {
  Trash2,
  Edit3,
  LayoutDashboard,
  LogOut,
  Shield,
  Bike,
  Map as MapIcon,
  User as UserIcon,
  AlertCircle,
  BookOpen,
  KeyRound,
  Eye,
  CheckCircle2
} from 'lucide-react';

import Auth from './Auth';
import CampusMap from './CampusMap';

const API_URL = 'http://localhost:5001/api/students';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState('User'); // Roles: 'Admin' or 'User'
  const [students, setStudents] = useState([]);
  const [activeTab, setActiveTab] = useState('welcome'); // FIX: Set initial state default to welcome
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    studentId: '',
    ownerName: '',
    parkingZone: '',
    parkingSlot: '',
    contactNumber: '',
    status: 'SECURED'
  });

  const slotConflict = students.find(
    (s) => s.parkingSlot?.toUpperCase() === formData.parkingSlot?.toUpperCase().trim() && s._id !== editId
  );

  // FIX: Accurate role-based landing page distribution at startup
  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token) {
      setIsAuthenticated(true);
      setUserRole(role || 'User');
      
      if (role === 'Admin') {
        setActiveTab('database'); // Admins go straight to Security Control Center
      } else {
        setActiveTab('welcome');  // Students go straight to Home Portal Dashboard
      }
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchStudents();
  }, [isAuthenticated]);

  const fetchStudents = async () => {
    try {
      const res = await axios.get(API_URL);
      if (res.data && Array.isArray(res.data)) setStudents(res.data);
    } catch (err) {
      console.error('Fetch Error:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (slotConflict) return alert("Slot is already occupied!");

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const payload = {
        ...formData,
        studentId: formData.studentId.toUpperCase().trim(),
        ownerName: formData.ownerName.toUpperCase().trim(),
        parkingZone: formData.parkingZone.toUpperCase().trim(),
        parkingSlot: formData.parkingSlot.toUpperCase().trim(),
      };

      if (isEditing) {
        await axios.put(`${API_URL}/${editId}`, payload, config);
      } else {
        await axios.post(API_URL, payload, config);
      }

      alert('Success!');
      resetForm();
      fetchStudents();
      setActiveTab('database');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving record');
    }
  };

  const toggleStatus = async (student) => {
    try {
      const newStatus = student.status === 'SECURED' ? 'LOST' : 'SECURED';
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      
      await axios.put(`${API_URL}/${student._id}`, { status: newStatus }, config);
      fetchStudents(); 
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const deleteStudent = async (id) => {
    if (window.confirm('Delete this record?')) {
      try {
        const token = localStorage.getItem('token');
        const config = {
          headers: { Authorization: `Bearer ${token}` }
        };
        await axios.delete(`${API_URL}/${id}`, config);
        fetchStudents();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting record');
      }
    }
  };

  const resetForm = () => {
    setFormData({ studentId: '', ownerName: '', parkingZone: '', parkingSlot: '', contactNumber: '', status: 'SECURED' });
    setIsEditing(false);
    setEditId(null);
  };

  const getSlotsByZone = (zone) => {
    const map = {
      CHS: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6'],
      CCS: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'],
      CED: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
      CASS: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6'],
      COE: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'],
      CSM: ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'],
      CEBA: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6']
    };
    return map[zone] || [];
  };

  const getZoneAvailability = (zone) => {
    const totalSlots = getSlotsByZone(zone).length;
    const occupiedCount = students.filter(s => s.parkingZone?.toUpperCase() === zone.toUpperCase()).length;
    const available = totalSlots - occupiedCount;
    return { available, total: totalSlots };
  };

  // FIX: Callback router helper for when login completes dynamically inside Auth component
  const handleLoginSuccess = (role) => {
    setIsAuthenticated(true);
    setUserRole(role);
    if (role === 'Admin') {
      setActiveTab('database');
    } else {
      setActiveTab('welcome');
    }
  };

  if (!isAuthenticated) return <Auth onLoginSuccess={handleLoginSuccess} />;

  const selectedStudentInfo = students.find(s => s.parkingSlot?.toUpperCase() === selectedSlot?.toUpperCase());

  return (
    <div style={styles.dashboardLayout}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarTop}>
          <div style={styles.brand}><Shield size={32} color="#ffffff" /> <span style={styles.brandText}>IIT-Link</span></div>
          
          <div style={{ padding: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem' }}>
              <UserIcon size={16} color="#ffffff" />
              <span style={{ fontWeight: '500' }}>{userRole} Account</span>
            </div>
          </div>

          <nav style={styles.nav}>
            {/* ADMIN ONLY LINK */}
            {userRole === 'Admin' && (
              <button style={activeTab === 'database' ? styles.navItemActive : styles.navItem} onClick={() => setActiveTab('database')}>
                <LayoutDashboard size={20} /> Security Control Center
              </button>
            )}

            {/* STUDENT/USER ONLY LINK */}
            {userRole !== 'Admin' && (
              <button style={activeTab === 'welcome' ? styles.navItemActive : styles.navItem} onClick={() => setActiveTab('welcome')}>
                <LayoutDashboard size={20} /> Home Dashboard
              </button>
            )}

            <button style={activeTab === 'map' ? styles.navItemActive : styles.navItem} onClick={() => { setSelectedSlot(null); setActiveTab('map'); }}>
              <MapIcon size={20} /> Parking Spots
            </button>

            {userRole !== 'Admin' && (
              <button style={activeTab === 'guide' ? styles.navItemActive : styles.navItem} onClick={() => setActiveTab('guide')}>
                <BookOpen size={20} /> User Guide
              </button>
            )}

            {userRole === 'Admin' && (
              <button style={activeTab === 'add' ? styles.navItemActive : styles.navItem} onClick={() => { resetForm(); setActiveTab('add'); }}>
                <Bike size={20} /> Register Bike
              </button>
            )}
          </nav>
        </div>
        <button onClick={() => { localStorage.clear(); window.location.reload(); }} style={styles.logoutBtn}><LogOut size={18} /> Logout</button>
      </aside>

      <main style={styles.mainContent}>
        <header style={styles.header}>
          <h1 style={styles.headerTitle}>
            {activeTab === 'database' ? 'Security Master Command Center' : activeTab === 'map' ? 'Campus Parking Monitor' : activeTab === 'guide' ? 'Portal User Guide' : activeTab === 'welcome' ? 'Home Portal Dashboard' : 'Register Secure Bike'}
          </h1>
        </header>

        <div style={styles.scrollArea}>
          
          {/* INFOGRAPHIC WELCOME VIEW (Student Account Landing Dashboard) */}
          {activeTab === 'welcome' && userRole !== 'Admin' && (
            <div style={styles.infoPortalContainer}>
              <div style={styles.infoHeroSection}>
                <Shield size={48} color="#ffffff" />
                <div>
                  <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: 0, color: '#ffffff' }}>MSU-IIT Bike Security Framework</h2>
                  <p style={{ color: '#fca5a5', margin: '4px 0 0 0', fontSize: '1rem', fontWeight: '500' }}>
                    Welcome to your asset monitor terminal. Follow the system workflow protocols below to verify your slot integrity.
                  </p>
                </div>
              </div>

              <h3 style={styles.sectionHeaderTitle}>PORTAL SYSTEM WORKFLOW</h3>
              <div style={styles.infographicRow}>
                <div style={styles.infoStepCard}>
                  <div style={styles.stepBadgeIcon}><KeyRound size={22} color="#7A1C1C" /></div>
                  <h4 style={styles.stepCardTitle}>1. Secure Auth</h4>
                  <p style={styles.stepCardText}>Your profile is securely mapped dynamically via your verified university token constraints.</p>
                </div>
                <div style={styles.infoStepCard}>
                  <div style={styles.stepBadgeIcon}><Eye size={22} color="#7A1C1C" /></div>
                  <h4 style={styles.stepCardTitle}>2. Live Monitoring</h4>
                  <p style={styles.stepCardText}>Open the "Parking Spots" monitor to check zone vacancies across campus infrastructures before arrival.</p>
                </div>
                <div style={styles.infoStepCard}>
                  <div style={styles.stepBadgeIcon}><CheckCircle2 size={22} color="#7A1C1C" /></div>
                  <h4 style={styles.stepCardTitle}>3. Telemetry Check</h4>
                  <p style={styles.stepCardText}>Query your assigned slot number from the drop-down box to confirm security validation metadata checks.</p>
                </div>
              </div>

              <h3 style={styles.sectionHeaderTitle}>MAP LEGEND & STATUS INDICATORS</h3>
              <div style={styles.legendWrapperCard}>
                <div style={styles.legendItemRow}>
                  <div style={{ ...styles.legendIndicatorDot, background: '#22c55e', boxShadow: '0 0 12px rgba(34,197,94,0.4)' }} />
                  <div>
                    <strong style={{ color: '#1e293b' }}>SECURED STATUS ACTIVE</strong>
                    <p style={{ color: '#64748b', margin: '2px 0 0 0', fontSize: '0.85rem' }}>Your vehicle is safely anchored. Ground sentinel monitoring constraints are validated without anomalies.</p>
                  </div>
                </div>
                <div style={styles.legendItemRow}>
                  <div style={{ ...styles.legendIndicatorDot, background: '#ef4444', boxShadow: '0 0 12px rgba(239,68,68,0.4)' }} />
                  <div>
                    <strong style={{ color: '#b91c1c' }}>LOST INCIDENT FLAG WARNING</strong>
                    <p style={{ color: '#64748b', margin: '2px 0 0 0', fontSize: '0.85rem' }}>Critical security exception tracker active. Terminal markers flash instantly across every guard dashboard node.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REAL-TIME ZONE COUNTER BAR */}
          {(activeTab === 'map' || activeTab === 'database') && (
            <div style={styles.availabilityBarContainer}>
              <h4 style={styles.availabilityBarTitle}>LIVE SLOTS VACANCY METRICS</h4>
              <div style={styles.availabilityGrid}>
                {['CHS', 'CCS', 'CED', 'CASS', 'COE', 'CSM', 'CEBA'].map((zone) => {
                  const { available, total } = getZoneAvailability(zone);
                  const isFull = available === 0;
                  return (
                    <div key={zone} style={{...styles.availabilityCard, borderTop: isFull ? '3px solid #b91c1c' : '3px solid #15803d'}}>
                      <span style={styles.zoneCardLabel}>{zone}</span>
                      <span style={{...styles.zoneCardValue, color: isFull ? '#b91c1c' : '#1e293b'}}>
                        {available}/{total} Left
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* UNIFIED ADMIN COMMAND CENTER LAYOUT */}
          {activeTab === 'database' && userRole === 'Admin' && (
            <div style={styles.unifiedAdminGrid}>
              <div style={styles.adminLeftColumn}>
                <div style={styles.mapWrapper}>
                  <CampusMap selectedSlot={selectedSlot} students={students} />
                </div>
                <div style={styles.slotSelectorCard}>
                  <h3 style={{ color: '#111111', fontWeight: '700', margin: 0 }}>Selected Slot Telemetry</h3>
                  <select style={styles.inputField} value={selectedSlot || ""} onChange={(e) => setSelectedSlot(e.target.value)}>
                    <option value="">Query Live Occupied Slots</option>
                    {students.map((s) => (
                      <option key={s._id} value={s.parkingSlot}>{s.parkingSlot} - {s.ownerName}</option>
                    ))}
                  </select>
                  {selectedSlot && selectedStudentInfo && (
                    <div style={styles.infoBox}>
                      <div style={styles.infoItem}><span style={styles.infoLabel}>OWNER</span><span style={styles.infoValue}>{selectedStudentInfo.ownerName}</span></div>
                      <div style={styles.infoItem}><span style={styles.infoLabel}>STUDENT ID</span><span style={{...styles.infoValue, color: '#7A1C1C', fontWeight: '700'}}>{selectedStudentInfo.studentId}</span></div>
                      <div style={styles.infoItem}><span style={styles.infoLabel}>CONTACT</span><span style={styles.infoValue}>{selectedStudentInfo.contactNumber}</span></div>
                    </div>
                  )}
                </div>
              </div>

              <div style={styles.adminRightColumn}>
                <div style={styles.tableCard}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.thRow}>
                        <th style={styles.th}>Student ID</th>
                        <th style={styles.th}>Owner</th>
                        <th style={styles.th}>Contact No.</th>
                        <th style={styles.th}>Slot</th>
                        <th style={styles.th}>Status (Toggle)</th>
                        <th style={styles.thActions}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => (
                        <tr key={s._id} style={styles.tr}>
                          <td style={styles.td}>{s.studentId}</td>
                          <td style={styles.td}>{s.ownerName}</td>
                          <td style={styles.td}>{s.contactNumber}</td>
                          <td style={styles.td}>{s.parkingSlot}</td>
                          <td style={styles.td}>
                            <button onClick={() => toggleStatus(s)} style={styles.toggleStatusBtn} title="Click to quickly toggle security status">
                              <span style={{...styles.statusBadge, color: s.status === 'SECURED' ? '#15803d' : '#b91c1c', background: s.status === 'SECURED' ? '#dcfce7' : '#fee2e2'}}>
                                {s.status}
                              </span>
                            </button>
                          </td>
                          <td style={styles.tdActions}>
                            <button onClick={() => { setEditId(s._id); setIsEditing(true); setFormData(s); setActiveTab('add'); }} style={styles.actionBtnEdit}><Edit3 size={16} /></button>
                            <button onClick={() => deleteStudent(s._id)} style={styles.actionBtnDelete}><Trash2 size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STANDARD PUBLIC MAP TAB VIEW (For Student Logins Only) */}
          {activeTab === 'map' && userRole !== 'Admin' && (
            <div style={styles.mapGrid}>
              <div style={styles.mapWrapper}>
                <CampusMap selectedSlot={selectedSlot} students={students} />
              </div>
              <div style={styles.slotSelectorCard}>
                <h3 style={{ color: '#111111', fontWeight: '700' }}>Currently Parked</h3>
                <select style={styles.inputField} value={selectedSlot || ""} onChange={(e) => setSelectedSlot(e.target.value)}>
                  <option value="">View Occupied Slots</option>
                  {students.map((s) => (
                    <option key={s._id} value={s.parkingSlot}>{s.parkingSlot} - {s.ownerName}</option>
                  ))}
                </select>
                {selectedSlot && selectedStudentInfo && (
                  <div style={styles.infoBox}>
                    <div style={styles.infoItem}><span style={styles.infoLabel}>OWNER</span><span style={styles.infoValue}>{selectedStudentInfo.ownerName}</span></div>
                    <div style={styles.infoItem}><span style={styles.infoLabel}>STUDENT ID</span><span style={{...styles.infoValue, color: '#7A1C1C', fontWeight: '700'}}>{selectedStudentInfo.studentId}</span></div>
                    <div style={styles.infoItem}><span style={styles.infoLabel}>CONTACT</span><span style={styles.infoValue}>{selectedStudentInfo.contactNumber}</span></div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STUDENT ONLY TAB: USER GUIDE */}
          {activeTab === 'guide' && userRole !== 'Admin' && (
            <div style={styles.guideContainer}>
              <div style={styles.guideHeaderCard}>
                <BookOpen size={36} color="#7A1C1C" />
                <div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#1e293b', margin: 0 }}>IIT-Link Student Navigation Guide</h2>
                  <p style={{ color: '#64748b', margin: '4px 0 0 0', fontSize: '0.95rem' }}>Learn how to interact with the real-time asset mapping system.</p>
                </div>
              </div>

              <div style={styles.guideGrid}>
                <div style={styles.guideCard}>
                  <div style={styles.guideStepNumber}>1</div>
                  <h3 style={styles.guideCardTitle}>Check Zone Vacancies</h3>
                  <p style={styles.guideCardText}>Navigate to the Parking Spots tab. The main map dashboard visualizes the core college infrastructures across campus.</p>
                </div>
                <div style={styles.guideCard}>
                  <div style={styles.guideStepNumber}>2</div>
                  <h3 style={styles.guideCardTitle}>Identify Occupied Slots</h3>
                  <p style={styles.guideCardText}>Slots holding an active vehicle are highlighted dynamically. You can review slot allocations in real-time before driving to a zone.</p>
                </div>
                <div style={styles.guideCard}>
                  <div style={styles.guideStepNumber}>3</div>
                  <h3 style={styles.guideCardTitle}>Track Your Asset Info</h3>
                  <p style={styles.guideCardText}>Use the select menu on the side panel. Choosing your specific slot number brings up your verified registration info details.</p>
                </div>
                <div style={styles.guideCard}>
                  <div style={styles.guideStepNumber}>4</div>
                  <h3 style={styles.guideCardTitle}>Incident Status Flags</h3>
                  <p style={styles.guideCardText}>If an asset status is flagged as LOST, the tracking marker flashes on the map workspace to immediately alert active guards.</p>
                </div>
              </div>
            </div>
          )}

          {/* REGISTER ENTRY PANEL (Admin Only) */}
          {activeTab === 'add' && userRole === 'Admin' && (
            <div style={styles.formCard}>
              <h2 style={{ color: '#111111', marginBottom: '20px', fontWeight: '700' }}>{isEditing ? 'Modify Safe Record' : 'Register Secure Bike'}</h2>
              <form onSubmit={handleSubmit} style={styles.formElement}>
                <div style={styles.formGrid}>
                  <input placeholder="Student ID" style={styles.inputField} value={formData.studentId} onChange={(e) => setFormData({...formData, studentId: e.target.value})} />
                  <input placeholder="Owner Name" style={styles.inputField} value={formData.ownerName} onChange={(e) => setFormData({...formData, ownerName: e.target.value})} />
                  
                  <div style={styles.selectWrapper}>
                    <select style={styles.inputField} value={formData.parkingZone} onChange={(e) => setFormData({...formData, parkingZone: e.target.value})}>
                      <option value="">Select Zone</option>
                      {['CHS', 'CCS', 'CED', 'CASS', 'COE', 'CSM', 'CEBA'].map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                  </div>
                  
                  <div style={styles.selectWrapper}>
                    <select style={{...styles.inputField, borderColor: slotConflict ? '#b91c1c' : '#cbd5e1'}} value={formData.parkingSlot} onChange={(e) => setFormData({...formData, parkingSlot: e.target.value})} disabled={!formData.parkingZone}>
                      <option value="">Select Slot</option>
                      {getSlotsByZone(formData.parkingZone).map(slot => <option key={slot} value={slot}>{slot}</option>)}
                    </select>
                    {slotConflict && (
                      <div style={styles.warningMessage}>
                        <AlertCircle size={12} /> This slot is currently occupied.
                      </div>
                    )}
                  </div>
                  
                  <div style={{ gridColumn: 'span 2' }}>
                    <input placeholder="Contact Number" style={styles.inputField} value={formData.contactNumber} onChange={(e) => setFormData({...formData, contactNumber: e.target.value})} />
                  </div>
                </div>
                <button type="submit" style={{...styles.submitBtn, opacity: slotConflict ? 0.5 : 1}} disabled={slotConflict}>
                  {isEditing ? 'UPDATE ENTRY' : 'REGISTER ENTRY'}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const styles = {
  dashboardLayout: { display: 'flex', height: '100vh', width: '100vw', background: '#f1f5f9', color: '#1e293b', overflow: 'hidden' },
  sidebar: { width: '260px', background: '#7A1C1C', display: 'flex', flexDirection: 'column', padding: '24px', boxShadow: '4px 0 10px rgba(0,0,0,0.1)' },
  sidebarTop: { display: 'flex', flexDirection: 'column', gap: '32px' },
  brand: { display: 'flex', alignItems: 'center', gap: '12px' },
  brandText: { fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', letterSpacing: '0.05em' },
  nav: { display: 'flex', flexDirection: 'column', gap: '8px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'transparent', border: 'none', color: '#fca5a5', borderRadius: '12px', cursor: 'pointer', textAlign: 'left', fontWeight: '500', transition: 'all 0.2s' },
  navItemActive: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: '#ffffff', border: 'none', color: '#7A1C1C', borderRadius: '12px', textAlign: 'left', fontWeight: '700', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
  logoutBtn: { marginTop: 'auto', background: 'transparent', border: 'none', color: '#fca5a5', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' },
  mainContent: { flex: 1, display: 'flex', flexDirection: 'column' },
  header: { height: '80px', padding: '0 40px', display: 'flex', alignItems: 'center', background: '#ffffff', borderBottom: '1px solid #e2e8f0' },
  headerTitle: { fontSize: '1.6rem', fontWeight: '800', color: '#1e293b' },
  scrollArea: { flex: 1, padding: '20px 40px 40px 40px', overflowY: 'auto' },
  welcomeCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60%', textAlign: 'center' },
  tableCard: { background: '#ffffff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thRow: { background: '#1e293b' },
  th: { padding: '14px 12px', color: '#ffffff', textAlign: 'left', fontSize: '0.9rem', fontWeight: '600' },
  thActions: { padding: '14px 12px', textAlign: 'right', color: '#ffffff', fontSize: '0.9rem', fontWeight: '600' },
  tr: { borderBottom: '1px solid #e2e8f0' },
  td: { padding: '14px 12px', color: '#334155', fontSize: '0.9rem', fontWeight: '500' },
  tdActions: { padding: '14px 12px', textAlign: 'right' },
  statusBadge: { padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold' },
  actionBtnEdit: { background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer', marginRight: '8px' },
  actionBtnDelete: { background: 'transparent', border: 'none', color: '#b91c1c', cursor: 'pointer' },
  formCard: { background: '#ffffff', padding: '32px', borderRadius: '24px', maxWidth: '600px', boxShadow: '0 4px 16px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  formElement: { display: 'flex', flexDirection: 'column', gap: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  inputField: { width: '100%', padding: '12px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '12px', color: '#1e293b', boxSizing: 'border-box', fontWeight: '500' },
  submitBtn: { background: '#7A1C1C', color: '#fff', border: 'none', padding: '14px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px', boxShadow: '0 4px 6px rgba(122,28,28,0.2)' },
  
  mapGrid: { display: 'flex', gap: '30px', height: 'auto', minHeight: '550px', alignItems: 'flex-start' },
  mapWrapper: { width: '100%', background: '#ffffff', borderRadius: '24px', padding: '15px', boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  slotSelectorCard: { background: '#ffffff', padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' },
  infoBox: { background: '#f8fafc', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0' },
  infoItem: { display: 'flex', flexDirection: 'column', marginBottom: '10px' },
  infoLabel: { fontSize: '0.65rem', color: '#64748b', fontWeight: 'bold' },
  infoValue: { fontSize: '0.95rem', color: '#1e293b' },
  selectWrapper: { display: 'flex', flexDirection: 'column', width: '100%', minHeight: '65px', position: 'relative' },
  warningMessage: { color: '#b91c1c', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '4px', position: 'absolute', bottom: '2px', left: '2px' },
  toggleStatusBtn: { background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 },

  guideContainer: { display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '850px' },
  guideHeaderCard: { background: '#ffffff', padding: '24px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' },
  guideGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  guideCard: { background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', position: 'relative', display: 'flex', flexDirection: 'column', gap: '8px' },
  guideStepNumber: { width: '28px', height: '28px', background: '#fee2e2', color: '#7A1C1C', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: '800' },
  guideCardTitle: { fontSize: '1.1rem', fontWeight: '700', color: '#1e293b', margin: 0 },
  guideCardText: { fontSize: '0.9rem', color: '#475569', margin: 0, lineHeight: '1.6' },

  availabilityBarContainer: { background: '#ffffff', padding: '20px', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '25px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' },
  availabilityBarTitle: { fontSize: '0.75rem', fontWeight: '800', color: '#64748b', letterSpacing: '0.05em', margin: '0 0 12px 0' },
  availabilityGrid: { display: 'flex', gap: '12px', flexWrap: 'wrap' },
  availabilityCard: { flex: 1, minWidth: '100px', background: '#f8fafc', padding: '12px', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderLeft: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' },
  zoneCardLabel: { fontSize: '0.8rem', fontWeight: '800', color: '#475569' },
  zoneCardValue: { fontSize: '0.95rem', fontWeight: '700' },

  unifiedAdminGrid: { display: 'flex', gap: '30px', width: '100%', alignItems: 'flex-start' },
  adminLeftColumn: { flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '340px' },
  adminRightColumn: { flex: 1.8, width: '100%', overflowX: 'auto' },

  infoPortalContainer: { display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' },
  infoHeroSection: { background: '#7A1C1C', padding: '30px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '24px', boxShadow: '0 6px 16px rgba(122,28,28,0.15)' },
  sectionHeaderTitle: { fontSize: '0.8rem', fontWeight: '800', color: '#475569', letterSpacing: '0.08em', marginTop: '15px', marginBottom: '5px' },
  infographicRow: { display: 'flex', gap: '20px', width: '100%' },
  infoStepCard: { flex: 1, background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '10px', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' },
  stepBadgeIcon: { width: '42px', height: '42px', background: '#fee2e2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  stepCardTitle: { fontSize: '1.05rem', fontWeight: '700', color: '#1e293b', margin: 0 },
  stepCardText: { fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: '1.5', fontWeight: '500' },
  legendWrapperCard: { background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' },
  legendItemRow: { display: 'flex', alignItems: 'flex-start', gap: '16px' },
  legendIndicatorDot: { width: '12px', height: '12px', borderRadius: '50%', marginTop: '5px', flexShrink: 0 }
};

export default App;