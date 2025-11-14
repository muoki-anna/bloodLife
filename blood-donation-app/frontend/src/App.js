import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

// Context
const AuthContext = React.createContext();

// API Service
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = {
  register: (data) => fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(res => res.json()),
  
  login: (data) => fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }).then(res => res.json()),
  
  getMe: (token) => fetch(`${API_URL}/auth/me`, {
    headers: { 'x-auth-token': token },
  }).then(res => res.json()),
  
  getDonors: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${API_URL}/donors?${query}`).then(res => res.json());
  },
  
  getRequests: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${API_URL}/requests?${query}`).then(res => res.json());
  },
  
  createRequest: (data, token) => fetch(`${API_URL}/requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': token,
    },
    body: JSON.stringify(data),
  }).then(res => res.json()),
  
  getMyRequests: (token) => fetch(`${API_URL}/requests/my-requests`, {
    headers: { 'x-auth-token': token },
  }).then(res => res.json()),
  
  updateProfile: (data, token) => fetch(`${API_URL}/donors/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': token,
    },
    body: JSON.stringify(data),
  }).then(res => res.json()),
};

// Components
function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="container nav-container">
        <div className="nav-brand">
          <span className="blood-drop">🩸</span>
          <span>BloodLife</span>
        </div>
        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/donors">Find Donors</a>
          <a href="/requests">Blood Requests</a>
          {user ? (
            <>
              <a href="/dashboard">Dashboard</a>
              <button onClick={onLogout} className="btn btn-outline">Logout</button>
            </>
          ) : (
            <>
              <a href="/login" className="btn btn-primary">Login</a>
              <a href="/register" className="btn btn-outline">Register</a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function Home() {
  const [stats, setStats] = useState({ donors: 0, requests: 0 });

  useEffect(() => {
    Promise.all([api.getDonors(), api.getRequests()])
      .then(([donors, requests]) => {
        setStats({ donors: donors.length, requests: requests.length });
      });
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-content">
          <h1 className="hero-title">Save Lives Through Blood Donation</h1>
          <p className="hero-subtitle">
            Connect donors with those in need. Every donation counts.
          </p>
          <div className="hero-buttons">
            <a href="/register" className="btn btn-primary btn-lg">Become a Donor</a>
            <a href="/requests" className="btn btn-outline btn-lg">Request Blood</a>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-number">{stats.donors}+</div>
              <div className="stat-label">Active Donors</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-number">{stats.requests}+</div>
              <div className="stat-label">Blood Requests</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">❤️</div>
              <div className="stat-number">24/7</div>
              <div className="stat-label">Available</div>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>How It Works</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-number">1</div>
              <h3>Register</h3>
              <p>Create your profile with blood type and contact information</p>
            </div>
            <div className="feature-card">
              <div className="feature-number">2</div>
              <h3>Connect</h3>
              <p>Find donors or post blood requirements</p>
            </div>
            <div className="feature-card">
              <div className="feature-number">3</div>
              <h3>Save Lives</h3>
              <p>Coordinate donations and help those in need</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Login() {
  const { login } = React.useContext(AuthContext);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.login(formData);
      if (response.token) {
        login(response.token, response.user);
        window.location.href = '/dashboard';
      } else {
        setError(response.message || 'Login failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Login to continue saving lives</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="auth-footer">
          Don't have an account? <a href="/register">Register here</a>
        </p>
      </div>
    </div>
  );
}

function Register() {
  const { login } = React.useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'donor',
    bloodType: '',
    phone: '',
    address: '',
    city: '',
    state: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.register(formData);
      if (response.token) {
        login(response.token, response.user);
        window.location.href = '/dashboard';
      } else {
        setError(response.message || 'Registration failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <h2>Join BloodLife</h2>
        <p className="auth-subtitle">Register to start saving lives</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength="6"
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Blood Type *</label>
              <select
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                required
              >
                <option value="">Select Blood Type</option>
                {bloodTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="donor">Donor</option>
                <option value="hospital">Hospital</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
}

function Donors() {
  const [donors, setDonors] = useState([]);
  const [filters, setFilters] = useState({ bloodType: '', city: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDonors();
  }, [filters]);

  const loadDonors = async () => {
    setLoading(true);
    try {
      const data = await api.getDonors(filters);
      setDonors(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Available Donors</h1>
          <p>Find blood donors in your area</p>
        </div>

        <div className="filters">
          <div className="filter-group">
            <label>Blood Type</label>
            <select
              value={filters.bloodType}
              onChange={(e) => setFilters({ ...filters, bloodType: e.target.value })}
            >
              <option value="">All Types</option>
              {bloodTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>City</label>
            <input
              type="text"
              placeholder="Enter city"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading donors...</div>
        ) : (
          <div className="cards-grid">
            {donors.length === 0 ? (
              <p className="no-data">No donors found matching your criteria</p>
            ) : (
              donors.map(donor => (
                <div key={donor._id} className="card donor-card">
                  <div className="blood-type-badge">{donor.bloodType}</div>
                  <h3>{donor.name}</h3>
                  <div className="card-info">
                    <div className="info-item">
                      <span className="icon">📍</span>
                      <span>{donor.city}, {donor.state}</span>
                    </div>
                    <div className="info-item">
                      <span className="icon">📞</span>
                      <span>{donor.phone || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <span className="icon">✉️</span>
                      <span>{donor.email}</span>
                    </div>
                  </div>
                  <div className="status-badge available">Available</div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Requests() {
  const [requests, setRequests] = useState([]);
  const [filters, setFilters] = useState({ bloodType: '', city: '', status: 'pending' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, [filters]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await api.getRequests(filters);
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const urgencyColors = {
    low: '#10b981',
    medium: '#f59e0b',
    high: '#ef4444',
    critical: '#dc2626'
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Blood Requests</h1>
          <p>Help fulfill critical blood requirements</p>
        </div>

        <div className="filters">
          <div className="filter-group">
            <label>Blood Type</label>
            <select
              value={filters.bloodType}
              onChange={(e) => setFilters({ ...filters, bloodType: e.target.value })}
            >
              <option value="">All Types</option>
              {bloodTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>City</label>
            <input
              type="text"
              placeholder="Enter city"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
          </div>
          <div className="filter-group">
            <label>Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="fulfilled">Fulfilled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading requests...</div>
        ) : (
          <div className="cards-grid">
            {requests.length === 0 ? (
              <p className="no-data">No requests found</p>
            ) : (
              requests.map(request => (
                <div key={request._id} className="card request-card">
                  <div className="card-header">
                    <div className="blood-type-badge">{request.bloodType}</div>
                    <div 
                      className="urgency-badge" 
                      style={{ backgroundColor: urgencyColors[request.urgency] }}
                    >
                      {request.urgency.toUpperCase()}
                    </div>
                  </div>
                  <h3>{request.patientName}</h3>
                  <div className="card-info">
                    <div className="info-item">
                      <span className="icon">🏥</span>
                      <span>{request.hospital}</span>
                    </div>
                    <div className="info-item">
                      <span className="icon">📍</span>
                      <span>{request.city}</span>
                    </div>
                    <div className="info-item">
                      <span className="icon">📞</span>
                      <span>{request.contactNumber}</span>
                    </div>
                    <div className="info-item">
                      <span className="icon">💉</span>
                      <span>{request.units} units needed</span>
                    </div>
                    {request.reason && (
                      <div className="info-item full-width">
                        <span className="icon">📝</span>
                        <span>{request.reason}</span>
                      </div>
                    )}
                  </div>
                  <div className="card-footer">
                    <span className="date">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </span>
                    <span className={`status-badge ${request.status}`}>
                      {request.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, token } = React.useContext(AuthContext);
  const [myRequests, setMyRequests] = useState([]);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formData, setFormData] = useState({
    bloodType: '',
    units: 1,
    urgency: 'medium',
    patientName: '',
    hospital: '',
    city: '',
    contactNumber: '',
    reason: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadMyRequests();
    }
  }, [token]);

  const loadMyRequests = async () => {
    try {
      const data = await api.getMyRequests(token);
      setMyRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createRequest(formData, token);
      setShowRequestForm(false);
      setFormData({
        bloodType: '',
        units: 1,
        urgency: 'medium',
        patientName: '',
        hospital: '',
        city: '',
        contactNumber: '',
        reason: '',
      });
      loadMyRequests();
    } catch (err) {
      console.error(err);
    }
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Welcome, {user?.name}!</h1>
          <p>Manage your blood donation activities</p>
        </div>

        <div className="dashboard-actions">
          <button 
            onClick={() => setShowRequestForm(!showRequestForm)} 
            className="btn btn-primary"
          >
            {showRequestForm ? 'Cancel' : '+ New Blood Request'}
          </button>
        </div>

        {showRequestForm && (
          <div className="form-card">
            <h2>Create Blood Request</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Blood Type *</label>
                  <select
                    value={formData.bloodType}
                    onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                    required
                  >
                    <option value="">Select</option>
                    {bloodTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Units Needed *</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.units}
                    onChange={(e) => setFormData({ ...formData, units: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Patient Name *</label>
                  <input
                    type="text"
                    value={formData.patientName}
                    onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Urgency *</label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Hospital *</label>
                  <input
                    type="text"
                    value={formData.hospital}
                    onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Contact Number *</label>
                <input
                  type="tel"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows="3"
                />
              </div>
              <button type="submit" className="btn btn-primary">Submit Request</button>
            </form>
          </div>
        )}

        <div className="requests-section">
          <h2>My Blood Requests</h2>
          {loading ? (
            <div className="loading">Loading...</div>
          ) : myRequests.length === 0 ? (
            <p className="no-data">No requests yet</p>
          ) : (
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Blood Type</th>
                    <th>Units</th>
                    <th>Hospital</th>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {myRequests.map(request => (
                    <tr key={request._id}>
                      <td>{request.patientName}</td>
                      <td><span className="blood-type-badge">{request.bloodType}</span></td>
                      <td>{request.units}</td>
                      <td>{request.hospital}</td>
                      <td><span className={`urgency-badge ${request.urgency}`}>{request.urgency}</span></td>
                      <td><span className={`status-badge ${request.status}`}>{request.status}</span></td>
                      <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token } = React.useContext(AuthContext);
  return token ? children : <Navigate to="/login" />;
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  const login = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <Router>
        <div className="App">
          <Navbar user={user} onLogout={logout} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/donors" element={<Donors />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;