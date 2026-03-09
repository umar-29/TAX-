import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    LayoutDashboard,
    BarChart3,
    ShieldAlert,
    Activity,
    Upload,
    Search,
    Bell,
    User,
    ChevronRight,
    TrendingUp,
    AlertTriangle,
    FileText,
    Loader2,
    LogOut,
    Check,
    Star,
    Smile,
    Settings,
    HelpCircle,
    X,
    Sparkles
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

const App = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState(null);
    const [investigations, setInvestigations] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [prediction, setPrediction] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showUpgradePage, setShowUpgradePage] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showPersonalization, setShowPersonalization] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showHelp, setShowHelp] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [paymentStatus, setPaymentStatus] = useState('idle'); // 'idle' | 'processing' | 'success'
    const [planType, setPlanType] = useState('personal'); // 'personal' | 'business'

    const [personalizationData, setPersonalizationData] = useState({
        about: '',
        instructions: '',
        enabled: true
    });

    const [settingsData, setSettingsData] = useState({
        theme: 'dark',
        language: 'English',
        dataControls: true
    });
    const [activeSettingsTab, setActiveSettingsTab] = useState('general');

    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [regUsername, setRegUsername] = useState('');
    const [regPassword, setRegPassword] = useState('');

    // Payment Page Logic
    const urlParams = new URLSearchParams(window.location.search);
    const isPaymentAction = urlParams.get('action') === 'payment';
    const initialPlanName = urlParams.get('plan');

    // Form State
    const [formData, setFormData] = useState({
        company_name: '',
        revenue: 5000000,
        deductions: 1000000,
        taxes_paid: 800000,
        cash_transactions_ratio: 0.3,
        offshore_accounts_count: 2,
        employee_count_growth: 0.05,
        reported_profit_margin: 0.15
    });

    const [globalImportance, setGlobalImportance] = useState(null);

    const [explanation, setExplanation] = useState(null);
    const [selectedCase, setSelectedCase] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [modalLoading, setModalLoading] = useState(false);
    const [modalError, setModalError] = useState(null);

    // Auth State
    const [authToken, setAuthToken] = useState(() => localStorage.getItem('token'));
    const [currentUser, setCurrentUser] = useState(() => {
        const u = localStorage.getItem('user');
        return u ? JSON.parse(u) : null;
    });
    const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState(null);

    const savePreferences = async () => {
        try {
            await axios.post(`${API_BASE}/user/preferences`, {
                personalization: personalizationData,
                settings: settingsData
            });
        } catch (err) {
            console.error("Failed to save preferences", err);
        }
    };

    const fetchPreferences = async () => {
        try {
            const res = await axios.get(`${API_BASE}/user/preferences`);
            if (res.data) {
                if (res.data.personalization) setPersonalizationData(res.data.personalization);
                if (res.data.settings) setSettingsData(res.data.settings);
            }
        } catch (err) {
            console.error("Failed to fetch preferences", err);
        }
    };

    useEffect(() => {
        if (authToken) {
            fetchPreferences();
        }
    }, [authToken]);

    useEffect(() => {
        if (authToken) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }

        // Load Razorpay script
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, [authToken]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuthToken(null);
        setCurrentUser(null);
        setAuthError(null);
        toast.info("Logged out successfully");
    };

    const handleLogin = async (e, username, password) => {
        e.preventDefault();
        setAuthLoading(true);
        setAuthError(null);
        try {
            const res = await axios.post(`${API_BASE}/auth/login`, { username, password });
            const { token, user } = res.data;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setAuthToken(token);
            setCurrentUser(user);
            fetchData(); // Refresh data
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Login failed';
            setAuthError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setAuthLoading(false);
        }
    };

    const handleRegister = async (e, username, password) => {
        e.preventDefault();
        setAuthLoading(true);
        setAuthError(null);
        try {
            await axios.post(`${API_BASE}/auth/register`, { username, password });
            setAuthMode('login');
            setAuthError(null);
            toast.success("Registration successful! Please login.");
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Registration failed';
            setAuthError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setAuthLoading(false);
        }
    };

    const fetchData = async () => {
        try {
            // 1. Core dashboard stats
            try {
                const statsRes = await axios.get(`${API_BASE}/stats`);
                const dist = statsRes.data.risk_distribution;
                const transformedDist = [
                    { name: 'Low', value: dist.low || 0, color: '#10b981' },
                    { name: 'Medium', value: dist.medium || 0, color: '#f59e0b' },
                    { name: 'High', value: dist.high || 0, color: '#ef4444' },
                    { name: 'Critical', value: dist.critical || 0, color: '#7f1d1d' }
                ];
                setStats({ ...statsRes.data, risk_distribution: transformedDist });
            } catch (err) { console.error("Stats fetch failed:", err); }

            // 2. Investigations
            try {
                const invRes = await axios.get(`${API_BASE}/investigations`);
                setInvestigations(invRes.data);
            } catch (err) { console.error("Investigations fetch failed:", err); }


            // 3. Activity
            try {
                const actRes = await axios.get(`${API_BASE}/activity`);
                setActivities(actRes.data);
            } catch (err) { console.error("Activity fetch failed:", err); }

            // 4. Global Importance (potentially slow)
            try {
                const globalImpRes = await axios.get(`${API_BASE}/global-importance`);
                setGlobalImportance(globalImpRes.data);
            } catch (err) { console.error("Global Importance fetch failed:", err); }

            setLoading(false);
        } catch (error) {
            console.error("Critical error fetching data:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const runAnalysis = async () => {
        setAnalysisLoading(true);
        setPrediction(null);
        setExplanation(null);
        try {
            const [predRes, explRes] = await Promise.all([
                axios.post(`${API_BASE}/predict`, formData),
                axios.post(`${API_BASE}/explain`, formData)
            ]);
            setPrediction(predRes.data);
            setExplanation(explRes.data);
            // Fetch updated data for dashboard
            fetchData();
        } catch (error) {
            console.error("Analysis failed:", error);
        } finally {
            setAnalysisLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formDataFile = new FormData();
        formDataFile.append('file', file);

        try {
            await axios.post(`${API_BASE}/upload`, formDataFile);
            toast.success("File uploaded and analyzed successfully!");
            fetchData();
        } catch (error) {
            console.error("File upload failed:", error);
            toast.error("File upload failed. Please check the format.");
        }
    };

    const handleResetData = async () => {
        if (!window.confirm("Are you sure you want to clear the entire dataset? This action cannot be undone.")) return;

        try {
            await axios.post(`${API_BASE}/reset-data`);
            toast.info("Dataset cleared successfully.");
            setPrediction(null);
            setExplanation(null);
            fetchData();
        } catch (error) {
            console.error("Reset failed:", error);
            toast.error("Failed to clear dataset.");
        }
    };


    const handleInvestigate = async (caseInfo) => {
        const cid = caseInfo.id.split('-')[1];
        setModalLoading(true);
        setShowModal(true);
        setSelectedCase(null);
        setExplanation(null);
        setModalError(null);

        try {
            console.log(`Investigating company ID: ${cid}`);
            // 1. Fetch full financial details from backend
            const compRes = await axios.get(`${API_BASE}/company/${cid}`);
            const companyData = compRes.data;

            // 2. Run prediction and explanation for this specific case
            const [predRes, explRes] = await Promise.all([
                axios.post(`${API_BASE}/predict`, { ...companyData, company_name: caseInfo.entity }),
                axios.post(`${API_BASE}/explain`, companyData)
            ]);

            setSelectedCase({
                ...companyData,
                entity: caseInfo.entity,
                prediction: predRes.data,
                explanation: explRes.data
            });
        } catch (error) {
            console.error("Investigation failed:", error);
            setModalError(error.response?.data?.error || error.message || "Failed to load investigation report.");
        } finally {
            setModalLoading(false);
        }
    };

    const ReportModal = () => {
        if (!showModal) return null;
        return (
            <div className="modal-overlay" onClick={() => setShowModal(false)}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>

                    {modalLoading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem', minHeight: '400px' }}>
                            <Loader2 className="animate-spin" size={48} color="var(--primary)" />
                            <h3 style={{ color: 'var(--text-muted)' }}>Running Deep AI Analysis...</h3>
                        </div>
                    ) : modalError ? (
                        <div style={{ textAlign: 'center', padding: '3rem 1rem', minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                            <AlertTriangle size={64} color="#ef4444" style={{ marginBottom: '1.5rem' }} />
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>AI ANALYSIS FAILED</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem' }}>{modalError}</p>
                            <button className="btn btn-primary" onClick={() => setShowModal(false)}>Return to Dashboard</button>
                        </div>
                    ) : selectedCase ? (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                                <div>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>{selectedCase.entity}</h2>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Case ID: TAX-{selectedCase.company_id} | Corporate SME</div>
                                </div>
                                <span className={`badge badge-${selectedCase.prediction.severity.toLowerCase()}`} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                                    {selectedCase.prediction.severity} Risk Detected
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>AI Threat Scorecard</h3>
                                    <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', textAlign: 'center', marginBottom: '1rem', border: '1px solid var(--border)' }}>
                                        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>{selectedCase.prediction.ensemble_score.toFixed(1)}%</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Composite Confidence: 94.2%</div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <div style={{ background: 'white', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>AdaBoost</div>
                                            <div style={{ fontWeight: 700 }}>{selectedCase.prediction.adaboost_score.toFixed(1)}%</div>
                                        </div>
                                        <div style={{ background: 'white', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border)' }}>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Neural Net</div>
                                            <div style={{ fontWeight: 700 }}>{selectedCase.prediction.dnn_score.toFixed(1)}%</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ height: '300px' }}>
                                    <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Key Red Flags (XAI)</h3>
                                    <ResponsiveContainer width="100%" height="80%">
                                        <BarChart layout="vertical" data={selectedCase.explanation.features.map((f, i) => ({ name: f, value: selectedCase.explanation.importance[i] })).sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 4)}>
                                            <XAxis type="number" hide />
                                            <YAxis dataKey="name" type="category" width={100} style={{ fontSize: '0.65rem' }} />
                                            <Bar dataKey="value" fill="var(--accent)" radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem' }}>
                                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '1rem' }}>Financial Summary</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                                    {[
                                        { l: 'Revenue', v: `$${(selectedCase.revenue / 1000).toFixed(0)}K` },
                                        { l: 'Taxes Paid', v: `$${(selectedCase.taxes_paid / 1000).toFixed(0)}K` },
                                        { l: 'Cash Ratio', v: selectedCase.cash_transactions_ratio.toFixed(2) },
                                        { l: 'Offshore', v: selectedCase.offshore_accounts_count }
                                    ].map((item, idx) => (
                                        <div key={idx} style={{ background: '#f1f5f9', padding: '0.75rem', borderRadius: '0.5rem' }}>
                                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.l}</div>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.v}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', padding: '1rem', background: selectedCase.prediction.ensemble_score > 60 ? '#fee2e2' : '#f0fdf4', borderRadius: '0.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <ShieldAlert color={selectedCase.prediction.ensemble_score > 60 ? '#dc2626' : '#16a34a'} />
                                <p style={{ fontSize: '0.875rem', color: selectedCase.prediction.ensemble_score > 60 ? '#991b1b' : '#166534', fontWeight: 500 }}>
                                    {selectedCase.prediction.ensemble_score > 60
                                        ? "Enforcement action recommended. Significant mismatch detected in cash-to-revenue ratios."
                                        : "Case verified. No immediate compliance flags detected at this time."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <p style={{ color: 'var(--text-muted)' }}>No case data loaded. Trigger an investigation to generate a report.</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const LoginPage = () => {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
                <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <ShieldAlert size={48} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Tax Guard AI</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Secure Analyst Portal</p>
                    </div>
                    {authError && (
                        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                            {authError}
                        </div>
                    )}
                    <form onSubmit={(e) => handleLogin(e, loginUsername, loginPassword)}>
                        <div className="form-group">
                            <label>Username</label>
                            <input type="text" value={loginUsername} onChange={e => setLoginUsername(e.target.value)} required />
                        </div>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label>Password</label>
                            <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={authLoading}>
                            {authLoading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
                        </button>
                    </form>
                    <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>New analyst? </span>
                        <a href="#" onClick={() => { setAuthMode('register'); setAuthError(null); }} style={{ color: 'var(--primary)', fontWeight: 600 }}>Create account</a>
                    </div>
                </div>
            </div>
        );
    };

    const RegisterPage = () => {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
                <div className="card" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <User size={48} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Join the Force</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Create Analyst Access</p>
                    </div>
                    {authError && (
                        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                            {authError}
                        </div>
                    )}
                    <form onSubmit={(e) => handleRegister(e, regUsername, regPassword)}>
                        <div className="form-group">
                            <label>Choose Username</label>
                            <input type="text" value={regUsername} onChange={e => setRegUsername(e.target.value)} required />
                        </div>
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label>Set Password</label>
                            <input type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={authLoading}>
                            {authLoading ? <Loader2 className="animate-spin" size={20} /> : 'Register Account'}
                        </button>
                    </form>
                    <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Already have access? </span>
                        <a href="#" onClick={() => { setAuthMode('login'); setAuthError(null); }} style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</a>
                    </div>
                </div>
            </div>
        );
    };

    const Sidebar = () => (
        <div className="sidebar">
            <div className="sidebar-header">
                <ShieldAlert size={28} />
                <span>TAX GUARD AI</span>
            </div>
            <div className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
                <LayoutDashboard size={20} /> Overview
            </div>
            <div className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
                <BarChart3 size={20} /> Analytics
            </div>
            <div className={`nav-item ${activeTab === 'investigations' ? 'active' : ''}`} onClick={() => setActiveTab('investigations')}>
                <Search size={20} /> Investigations
            </div>
            <div className={`nav-item ${activeTab === 'activity' ? 'active' : ''}`} onClick={() => setActiveTab('activity')}>
                <Activity size={20} /> Activity Feed
            </div>
            <div className={`nav-item ${activeTab === 'upload' ? 'active' : ''}`} onClick={() => setActiveTab('upload')}>
                <Upload size={20} /> Upload Data
            </div>

            <div style={{ flex: 1 }}></div>

            <div className="nav-item" onClick={handleLogout} style={{ marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <LogOut size={20} /> Log Out
            </div>
        </div>
    );

    const UserMenu = () => {
        if (!showUserMenu) return null;
        return (
            <div className="user-menu" onClick={e => e.stopPropagation()}>
                <div className="user-menu-header">
                    <div className="user-avatar-large">
                        {currentUser?.username?.substring(0, 2).toUpperCase() || 'TU'}
                    </div>
                    <div className="user-info">
                        <span className="user-name">{currentUser?.username || 'taufeeq umar'}</span>
                        <span className="user-handle">@{currentUser?.username || 'taufeequmar'}12345</span>
                    </div>
                </div>

                <div className="menu-item" onClick={() => { setShowUpgradePage(true); setShowUserMenu(false); }}>
                    <Sparkles size={18} />
                    <span>Upgrade plan</span>
                </div>

                <div className="menu-item" onClick={() => { setShowPersonalization(true); setShowUserMenu(false); }}>
                    <Smile size={18} />
                    <span>Personalization</span>
                </div>

                <div className="menu-item" onClick={() => { setShowSettings(true); setShowUserMenu(false); }}>
                    <Settings size={18} />
                    <span>Settings</span>
                </div>

                <div className="menu-item" onClick={() => { setShowHelp(true); setShowUserMenu(false); }}>
                    <HelpCircle size={18} />
                    <span>Help</span>
                    <ChevronRight size={14} className="menu-item-chevron" />
                </div>
            </div>
        );
    };

    const UpgradePage = () => {
        if (!showUpgradePage) return null;

        const personalPlans = [
            {
                name: 'Go',
                price: '0',
                desc: 'Explore tax trends and basic risk patterns',
                btnText: 'Your current plan',
                isCurrent: true,
                features: [
                    'Analyze up to 10 entities per month',
                    'Upload CSV files up to 1MB',
                    'Basic risk distribution dashboard',
                    'Manual case investigation reports',
                    'Standard AdaBoost analysis',
                    'Access to global tax evasion data'
                ]
            },
            {
                name: 'Plus',
                price: '1,999',
                desc: 'Unlock forensic-grade tax detection',
                btnText: 'Get Plus',
                isCurrent: false,
                features: [
                    'Solve complex forensic tax cases',
                    'Unlimited entity analysis and history',
                    'Advanced Neural Network (DNN) ensemble',
                    'Detailed feature importance (XAI)',
                    'Custom AI instructions for reporting',
                    'Automated severity flagging and alerts',
                    'Priority analysis queue'
                ]
            },
            {
                name: 'Pro',
                price: '19,900',
                desc: 'Enterprise-scale audit & compliance',
                btnText: 'Get Pro',
                isCurrent: false,
                features: [
                    'Master enterprise-scale tax audits',
                    'Unlimited batch processing & API Access',
                    'Custom model fine-tuning (Regional)',
                    'Offshore layering detection engine',
                    'Dedicated stakeholder analytics',
                    'Full compliance memory & tracking',
                    '24/7 priority support and training'
                ]
            }
        ];

        const businessPlans = [
            {
                name: 'Starter Business',
                price: '12,499',
                desc: 'Team access for collaborative auditing',
                btnText: 'Get Starter',
                isCurrent: false,
                features: [
                    'Access for up to 5 analysts',
                    'Shared entity investigation database',
                    '100 deep-scan analyses per month',
                    'Collaborative case reporting',
                    'Integration with project management tools',
                    'Standard team analytics dashboard'
                ]
            },
            {
                name: 'Enterprise',
                price: '49,999',
                desc: 'Customized solutions for large firms',
                btnText: 'Get Enterprise',
                isCurrent: false,
                features: [
                    'Unlimited team members & RBAC',
                    'Custom regional model fine-tuning',
                    'API & Webhook integration for automation',
                    'High-speed priority data processing',
                    'Executive-level risk summaries',
                    'Dedicated account manager',
                    'On-premise deployment options'
                ]
            },
            {
                name: 'Regulatory',
                price: '99,999',
                desc: 'Sector-wide detection for authorities',
                btnText: 'Get Regulatory',
                isCurrent: false,
                features: [
                    'Sector-wide evasion detection',
                    'National-scale data processing',
                    'Compliance audit trails & immutable logs',
                    'Advanced cross-border data tracking',
                    'Predictive macro-economic risk modeling',
                    'Multi-agency data sharing portal',
                    'Direct regulatory reporting integration'
                ]
            }
        ];

        const currentPlans = planType === 'personal' ? personalPlans : businessPlans;

        return (
            <div className="upgrade-overlay">
                <button className="close-upgrade" onClick={() => setShowUpgradePage(false)}>
                    <X size={24} />
                </button>

                <div className="upgrade-header">
                    <h2 className="upgrade-title">Upgrade your plan</h2>
                    <div className="pricing-toggle">
                        <button
                            className={`toggle-btn ${planType === 'personal' ? 'active' : ''}`}
                            onClick={() => setPlanType('personal')}
                        >
                            Personal
                        </button>
                        <button
                            className={`toggle-btn ${planType === 'business' ? 'active' : ''}`}
                            onClick={() => setPlanType('business')}
                        >
                            Business
                        </button>
                    </div>
                </div>

                <div className="pricing-grid">
                    {currentPlans.map((plan, idx) => (
                        <div key={idx} className={`pricing-card ${plan.name === 'Plus' ? 'plus' : ''}`}>
                            <h3 className="plan-name">{plan.name}</h3>
                            <div className="plan-price">
                                <span className="currency">₹</span>
                                <span>{plan.price}</span>
                                {plan.price !== '0' && (
                                    <span className="period">
                                        INR /<br />month (inclusive of GST)
                                    </span>
                                )}
                            </div>
                            <p className="plan-desc">{plan.desc}</p>

                            <button
                                className={`plan-btn ${plan.isCurrent ? 'plan-btn-current' : 'plan-btn-primary'}`}
                                onClick={() => {
                                    if (!plan.isCurrent) {
                                        window.open(`${window.location.origin}${window.location.pathname}?action=payment&plan=${plan.name}`, '_blank');
                                    }
                                }}
                            >
                                {plan.btnText}
                            </button>

                            <ul className="features-list">
                                {plan.features.map((feature, fIdx) => (
                                    <li key={fIdx} className="feature-item">
                                        <Sparkles size={16} className="feature-icon" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const PaymentModal = () => {
        if (!showPaymentModal) return null;

        const handleRazorpayPayment = async () => {
            setPaymentStatus('processing');
            try {
                // 1. Create order on backend
                const orderRes = await axios.post(`${API_BASE}/payments/create-order`, {
                    amount: selectedPlan.price.replace(/,/g, ''),
                    currency: 'INR'
                });

                const { id: order_id, amount, currency } = orderRes.data;

                // 2. Initialize Razorpay options
                const options = {
                    key: 'rzp_test_S639UCMjNTOLjs', // Same as backend
                    amount: amount,
                    currency: currency,
                    name: 'TaxGuard AI',
                    description: `Upgrade to ${selectedPlan.name} Plan`,
                    order_id: order_id,
                    handler: async (response) => {
                        try {
                            // 3. Verify payment on backend
                            const verifyRes = await axios.post(`${API_BASE}/payments/verify-payment`, {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                plan_name: selectedPlan.name
                            });

                            if (verifyRes.data.status === 'success') {
                                setPaymentStatus('success');
                                toast.success(`Successfully upgraded to ${selectedPlan.name}!`);

                                // Update local user state
                                const updatedUser = { ...currentUser, plan: selectedPlan.name };
                                setCurrentUser(updatedUser);
                                localStorage.setItem('user', JSON.stringify(updatedUser));

                                setTimeout(() => {
                                    setShowPaymentModal(false);
                                    setShowUpgradePage(false);
                                    setPaymentStatus('idle');
                                }, 2000);
                            }
                        } catch (err) {
                            toast.error("Payment verification failed!");
                            setPaymentStatus('idle');
                        }
                    },
                    prefill: {
                        name: currentUser?.username || '',
                        email: `${currentUser?.username}@example.com`
                    },
                    theme: {
                        color: '#3b82f6'
                    },
                    modal: {
                        ondismiss: () => {
                            setPaymentStatus('idle');
                        }
                    }
                };

                const rzp = new window.Razorpay(options);
                rzp.open();
            } catch (err) {
                toast.error("Failed to initiate payment!");
                setPaymentStatus('idle');
            }
        };

        return (
            <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
                <div className="modal-content payment-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
                    <button className="modal-close" onClick={() => setShowPaymentModal(false)}>&times;</button>

                    {paymentStatus === 'success' ? (
                        <div className="payment-success-view">
                            <div className="success-icon-container">
                                <Check size={48} color="white" />
                            </div>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '1.5rem 0 0.5rem' }}>Payment Successful!</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Your plan has been upgraded to {selectedPlan.name}.</p>
                            <p style={{ fontSize: '0.875rem', marginTop: '1rem' }}>You can close this tab now.</p>
                        </div>
                    ) : (
                        <div>
                            <div style={{ marginBottom: '2rem' }}>
                                <ShieldAlert size={48} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Secure Checkout</h2>
                                <p style={{ color: 'var(--text-muted)' }}>You are upgrading to the <strong>{selectedPlan?.name}</strong> plan.</p>
                            </div>

                            <div className="payment-details" style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                                <div className="detail-row">
                                    <span>Plan Name:</span>
                                    <span style={{ fontWeight: 600 }}>{selectedPlan?.name}</span>
                                </div>
                                <div className="detail-row">
                                    <span>Total Amount:</span>
                                    <span className="price-tag">₹{selectedPlan?.price}</span>
                                </div>
                                <div className="detail-row" style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #e2e8f0' }}>
                                    <span>Payment Method:</span>
                                    <span style={{ color: '#0070f3', fontWeight: 600 }}>Razorpay</span>
                                </div>
                            </div>

                            <button
                                className="btn btn-primary"
                                style={{ width: '100%', marginTop: '1.5rem', padding: '1rem' }}
                                onClick={handleRazorpayPayment}
                                disabled={paymentStatus === 'processing'}
                            >
                                {paymentStatus === 'processing' ? <Loader2 className="animate-spin" size={20} /> : 'Pay Now with Razorpay'}
                            </button>

                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
                                Payment is secured and encrypted via Razorpay.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const PersonalizationModal = () => {
        if (!showPersonalization) return null;
        return (
            <div className="modal-overlay" onClick={() => setShowPersonalization(false)}>
                <div className="modal-content personalization-modal" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h2>Custom instructions</h2>
                        <button className="modal-close" onClick={() => setShowPersonalization(false)}>&times;</button>
                    </div>
                    <div className="modal-body">
                        <p className="modal-subtitle">What would you like the AI to know about you to provide better responses?</p>
                        <textarea
                            value={personalizationData.about}
                            onChange={e => setPersonalizationData({ ...personalizationData, about: e.target.value })}
                            placeholder="e.g. I'm a tax analyst focusing on corporate compliance..."
                        />
                        <p className="modal-subtitle">How would you like the AI to respond?</p>
                        <textarea
                            value={personalizationData.instructions}
                            onChange={e => setPersonalizationData({ ...personalizationData, instructions: e.target.value })}
                            placeholder="e.g. Be concise, highlight high-risk factors first..."
                        />
                    </div>
                    <div className="modal-footer">
                        <div className="toggle-container">
                            <span>Enable for new chats</span>
                            <input
                                type="checkbox"
                                checked={personalizationData.enabled}
                                onChange={e => setPersonalizationData({ ...personalizationData, enabled: e.target.checked })}
                            />
                        </div>
                        <button className="btn btn-primary" onClick={() => { setShowPersonalization(false); savePreferences(); toast.success("Preferences saved!"); }}>Save</button>
                    </div>
                </div>
            </div>
        );
    };

    const SettingsModal = () => {
        if (!showSettings) return null;
        return (
            <div className="modal-overlay" onClick={() => setShowSettings(false)}>
                <div className="modal-content settings-modal" onClick={e => e.stopPropagation()}>
                    <div className="settings-sidebar">
                        <div className={`settings-tab ${activeSettingsTab === 'general' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('general')}>General</div>
                        <div className={`settings-tab ${activeSettingsTab === 'security' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('security')}>Security</div>
                        <div className={`settings-tab ${activeSettingsTab === 'data' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('data')}>Data controls</div>
                    </div>
                    <div className="settings-main">
                        <div className="modal-header">
                            <h2>Settings</h2>
                            <button className="modal-close" onClick={() => setShowSettings(false)}>&times;</button>
                        </div>
                        <div className="modal-body">
                            {activeSettingsTab === 'general' && (
                                <div className="settings-section" style={{ padding: '0 1.5rem 1.5rem' }}>
                                    <div className="setting-row">
                                        <span>Theme</span>
                                        <select value={settingsData.theme} onChange={e => { const newS = { ...settingsData, theme: e.target.value }; setSettingsData(newS); savePreferences(); }}>
                                            <option value="dark">Dark</option>
                                            <option value="light">Light</option>
                                            <option value="system">System</option>
                                        </select>
                                    </div>
                                    <div className="setting-row">
                                        <span>Language</span>
                                        <select value={settingsData.language} onChange={e => { const newS = { ...settingsData, language: e.target.value }; setSettingsData(newS); savePreferences(); }}>
                                            <option value="English">English</option>
                                            <option value="Spanish">Spanish</option>
                                            <option value="French">French</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                            {activeSettingsTab === 'security' && (
                                <div className="settings-section" style={{ padding: '0 1.5rem 1.5rem' }}>
                                    <div className="setting-row">
                                        <span>Two-factor authentication</span>
                                        <button className="btn btn-secondary">Enable</button>
                                    </div>
                                    <div className="setting-row">
                                        <span>Change password</span>
                                        <button className="btn btn-secondary">Update</button>
                                    </div>
                                </div>
                            )}
                            {activeSettingsTab === 'data' && (
                                <div className="settings-section" style={{ padding: '0 1.5rem 1.5rem' }}>
                                    <div className="setting-row">
                                        <span>Chat history & training</span>
                                        <input type="checkbox" checked={settingsData.dataControls} onChange={e => { const newS = { ...settingsData, dataControls: e.target.checked }; setSettingsData(newS); savePreferences(); }} />
                                    </div>
                                    <div className="setting-row border-top" style={{ marginTop: '1rem', paddingTop: '1rem' }}>
                                        <span>Delete account</span>
                                        <button className="btn btn-danger">Delete</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const HelpModal = () => {
        if (!showHelp) return null;
        return (
            <div className="modal-overlay" onClick={() => setShowHelp(false)}>
                <div className="modal-content help-modal" onClick={e => e.stopPropagation()}>
                    <div className="modal-header">
                        <h2>Help & FAQ</h2>
                        <button className="modal-close" onClick={() => setShowHelp(false)}>&times;</button>
                    </div>
                    <div className="modal-body">
                        <div className="help-section">
                            <h3>How it works</h3>
                            <p>TaxGuard AI uses advanced machine learning models (AdaBoost & DNN) to analyze company datasets and detect patterns associated with tax evasion.</p>
                        </div>
                        <div className="help-section">
                            <h3>FAQs</h3>
                            <details style={{ marginBottom: '1rem', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                                <summary style={{ fontWeight: 600, cursor: 'pointer' }}>What data formats are supported?</summary>
                                <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>Currently, we support CSV files with headers like 'revenue', 'deductions', 'taxes_paid', etc.</p>
                            </details>
                            <details style={{ border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                                <summary style={{ fontWeight: 600, cursor: 'pointer' }}>How accurate are the predictions?</summary>
                                <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>Our ensemble model currently achieves 96.2% accuracy on benchmark datasets.</p>
                            </details>
                        </div>
                        <div className="help-section" style={{ marginTop: '1.5rem' }}>
                            <h3>Keyboard Shortcuts</h3>
                            <div className="shortcut-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}><span>Search</span> <kbd style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', border: '1px solid #cbd5e1' }}>/</kbd></div>
                            <div className="shortcut-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}><span>New Chat</span> <kbd style={{ background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '0.25rem', border: '1px solid #cbd5e1' }}>Ctrl + N</kbd></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const Header = ({ title }) => (
        <div className="page-header" onClick={() => setShowUserMenu(false)}>
            <h1 className="page-title">{title}</h1>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', position: 'relative' }}>
                <Bell size={20} color="var(--text-muted)" />
                <div
                    onClick={(e) => { e.stopPropagation(); setShowUserMenu(!showUserMenu); }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'white',
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        border: '1px solid var(--border)',
                        cursor: 'pointer'
                    }}
                >
                    <User size={18} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
                        {currentUser?.username || 'Admin Officer'}
                    </span>
                </div>
                <UserMenu />
            </div>
        </div>
    );

    const Overview = () => (
        <div>
            <div className="dashboard-grid">
                <div className="kpi-card">
                    <div className="kpi-label">Total Cases Analyzed</div>
                    <div className="kpi-value">{stats?.total_cases?.toLocaleString()}</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-label">High-Risk Detections</div>
                    <div className="kpi-value" style={{ color: 'var(--error)' }}>{stats?.high_risk_detections}</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-label">Model Accuracy</div>
                    <div className="kpi-value" style={{ color: 'var(--success)' }}>{stats?.model_accuracy}%</div>
                </div>
                <div className="kpi-card">
                    <div className="kpi-label">Potential Revenue Recovery</div>
                    <div className="kpi-value">${(stats?.potential_recovery / 1000000)?.toFixed(1)}M</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                <div className="card">
                    <h2 className="card-title">Detection Trends</h2>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { month: 'Jan', value: 45 }, { month: 'Feb', value: 52 }, { month: 'Mar', value: 48 },
                                { month: 'Apr', value: 70 }, { month: 'May', value: 61 }, { month: 'Jun', value: 84 }
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Area type="monotone" dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.1} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="card">
                    <h2 className="card-title">Risk Distribution</h2>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={stats?.risk_distribution} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                    {stats?.risk_distribution?.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">Latest High-Risk Entities</h2>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Entity Name</th>
                            <th>Type</th>
                            <th>Est. Tax Gap</th>
                            <th>Risk Score</th>
                            <th>Severity</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {investigations.map(inv => (
                            <tr key={inv.id}>
                                <td>{inv.id}</td>
                                <td style={{ fontWeight: 600 }}>{inv.entity}</td>
                                <td>{inv.type}</td>
                                <td>${(inv.amount / 1000).toFixed(0)}K</td>
                                <td>{inv.risk_score}</td>
                                <td>
                                    <span className={`badge badge-${inv.severity.toLowerCase()}`}>
                                        {inv.severity}
                                    </span>
                                </td>
                                <td><button className="btn btn-primary" onClick={() => handleInvestigate(inv)} style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>View</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const Investigations = () => (
        <div>
            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h2 className="card-title">Active Cases</h2>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--text-muted)' }} />
                        <input type="text" placeholder="Search entities..." style={{ paddingLeft: '2.5rem', width: 250 }} />
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Entity</th>
                            <th>Patterns Detected</th>
                            <th>Amount</th>
                            <th>Confidence</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {investigations.map(inv => (
                            <tr key={inv.id}>
                                <td>
                                    <div style={{ fontWeight: 600 }}>{inv.entity}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.id} | {inv.type}</div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {inv.patterns.map((p, i) => (
                                            <span key={i} style={{ fontSize: '0.7rem', background: '#f1f5f9', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{p}</span>
                                        ))}
                                    </div>
                                </td>
                                <td>${(inv.amount / 1000).toFixed(0)}K</td>
                                <td>{inv.confidence}%</td>
                                <td>
                                    <span className={`badge badge-${inv.severity.toLowerCase()}`}>
                                        {inv.severity}
                                    </span>
                                </td>
                                <td><button className="btn btn-primary" onClick={() => handleInvestigate(inv)} style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>Investigate</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const ResultsView = () => (
        <div className="card" style={{ border: `2px solid ${prediction.ensemble_score > 60 ? 'var(--error)' : 'var(--primary)'}`, position: 'relative' }}>
            <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
                <span className={`badge badge-${prediction.severity.toLowerCase()}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                    {prediction.severity} Risk
                </span>
            </div>
            <h2 className="card-title">AI Analysis Results</h2>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                {prediction.ensemble_score.toFixed(1)}
                <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 400 }}> / 100</span>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Comprehensive Tax Evasion Risk Score</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>ADABOOST SCORE</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{prediction.adaboost_score.toFixed(1)}%</div>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>DNN SCORE</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{prediction.dnn_score.toFixed(1)}%</div>
                </div>
            </div>

            {explanation && (
                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Explainable AI (Feature Importance)</h3>
                    <div style={{ height: 200 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={explanation.features.map((f, i) => ({ name: f, value: Math.abs(explanation.importance[i]) }))}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={100} style={{ fontSize: '0.75rem' }} />
                                <Tooltip />
                                <Bar dataKey="value" fill="var(--accent)" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>System Recommendation</h3>
            <div style={{ padding: '1rem', background: prediction.ensemble_score > 60 ? '#fee2e2' : '#f1f5f9', borderRadius: '0.5rem', color: prediction.ensemble_score > 60 ? '#991b1b' : 'var(--text)', borderLeft: `4px solid ${prediction.ensemble_score > 60 ? '#ef4444' : '#3b82f6'}` }}>
                {prediction.ensemble_score > 60
                    ? "CRITICAL ALERT: This entity shows strong patterns of income suppression and offshore layering. Manual investigation required immediately."
                    : "COMPLIANCE CHECK: Entity behavior is within normal parameters. Periodic monitoring recommended."}
            </div>
        </div>
    );

    const UploadPage = () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 500px) 1fr', gap: '2rem' }}>
            <div className="card">
                <h2 className="card-title">Manual Data Entry</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                    <div className="form-group">
                        <label>Company Name</label>
                        <input name="company_name" value={formData.company_name} onChange={handleInputChange} type="text" placeholder="e.g. Acme Corp" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Revenue ($)</label>
                            <input name="revenue" value={formData.revenue} onChange={handleInputChange} type="number" />
                        </div>
                        <div className="form-group">
                            <label>Deductions ($)</label>
                            <input name="deductions" value={formData.deductions} onChange={handleInputChange} type="number" />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Taxes Paid ($)</label>
                            <input name="taxes_paid" value={formData.taxes_paid} onChange={handleInputChange} type="number" />
                        </div>
                        <div className="form-group">
                            <label>Cash Ratio (0-1)</label>
                            <input name="cash_transactions_ratio" value={formData.cash_transactions_ratio} onChange={handleInputChange} type="number" step="0.1" />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Offshore Accounts</label>
                            <input name="offshore_accounts_count" value={formData.offshore_accounts_count} onChange={handleInputChange} type="number" />
                        </div>
                        <div className="form-group">
                            <label>Employee Growth (%)</label>
                            <input name="employee_count_growth" value={formData.employee_count_growth} onChange={handleInputChange} type="number" step="0.01" />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Profit Margin (%)</label>
                        <input name="reported_profit_margin" value={formData.reported_profit_margin} onChange={handleInputChange} type="number" step="0.01" />
                    </div>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={runAnalysis}
                    disabled={analysisLoading}
                    style={{ width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                    {analysisLoading ? <Loader2 className="animate-spin" size={20} /> : <ShieldAlert size={20} />}
                    Run AI Analysis
                </button>

                <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
                    <div style={{ textAlign: 'center' }}>
                        <Upload size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                        <h3 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>Bulk CSV Upload</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>Upload records for batch processing</p>
                        <input type="file" onChange={handleFileUpload} accept=".csv" style={{ display: 'none' }} id="csv-upload" />
                        <label htmlFor="csv-upload" className="btn btn-primary" style={{ cursor: 'pointer', display: 'inline-block' }}>
                            Select File
                        </label>
                        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                            <button
                                onClick={handleResetData}
                                className="btn"
                                style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', width: '100%', padding: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            >
                                <AlertTriangle size={18} /> Clear Master Dataset
                            </button>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                Warning: This permanently deletes all uploaded data.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {prediction && <ResultsView />}
        </div>
    );

    const Analytics = () => (
        <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="card">
                    <h2 className="card-title">Model Performance Comparison</h2>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                                { name: 'AdaBoost', acc: 92.1, f1: 89.5 },
                                { name: 'DNN', acc: 94.5, f1: 91.2 },
                                { name: 'Ensemble', acc: 96.2, f1: 94.8 }
                            ]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="acc" name="Accuracy %" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="f1" name="F1 Score %" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="card">
                    <h2 className="card-title">Global Feature Importance (XAI)</h2>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={globalImportance ? globalImportance.features.map((f, i) => ({ name: f, value: globalImportance.importance[i] })) : []}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={100} style={{ fontSize: '0.75rem' }} />
                                <Tooltip />
                                <Bar dataKey="value" fill="var(--warning)" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            <div className="card">
                <h2 className="card-title">Training Accuracy Trend (DNN)</h2>
                <div style={{ height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[
                            { epoch: 1, acc: 72 }, { epoch: 5, acc: 81 }, { epoch: 10, acc: 89 },
                            { epoch: 15, acc: 93 }, { epoch: 20, acc: 94.5 }
                        ]}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="epoch" label={{ value: 'Epochs', position: 'insideBottom', offset: -5 }} />
                            <YAxis domain={[60, 100]} />
                            <Tooltip />
                            <Line type="monotone" dataKey="acc" stroke="var(--primary)" strokeWidth={3} dot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );

    const ActivityFeed = () => (
        <div style={{ maxWidth: 900 }}>
            {activities.map((act, idx) => (
                <div key={idx} className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                    <div style={{ background: act.type === 'Alert' ? '#fee2e2' : '#f1f5f9', color: act.type === 'Alert' ? '#991b1b' : 'var(--text-muted)', padding: '0.75rem', borderRadius: '50%' }}>
                        {act.type === 'Alert' ? <AlertTriangle size={24} /> : (act.type === 'Upload' ? <Upload size={24} /> : <Activity size={24} />)}
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text)' }}>{act.event}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{act.time}</span>
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            {act.type} event logged successfully.
                        </div>
                    </div>
                    <ChevronRight size={20} color="var(--border)" />
                </div>
            ))}
        </div>
    );

    if (isPaymentAction) {
        // Find plan details for the payment page
        const planDetails = initialPlanName === 'Plus' ? { name: 'Plus', price: '1,999' } : { name: 'Pro', price: '19,900' };

        // Temporarily set selected plan for the modal logic
        if (!selectedPlan) setSelectedPlan(planDetails);
        if (!showPaymentModal) setShowPaymentModal(true);

        return (
            <div className="payment-page-container" style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PaymentModal />
                <ToastContainer position="bottom-right" theme="colored" />
            </div>
        );
    }

    if (!authToken) {
        return authMode === 'login' ? <LoginPage /> : <RegisterPage />;
    }

    return (
        <div className="app-container">
            <ToastContainer position="top-right" autoClose={3000} theme="light" />
            {Sidebar()}
            <div className="main-content">
                {Header({ title: activeTab === 'overview' ? 'Executive Dashboard' : (activeTab.charAt(0).toUpperCase() + activeTab.slice(1)) })}
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
                        <Loader2 className="animate-spin" size={24} /> Initializing AI Engine...
                    </div>
                ) : (
                    <>
                        {activeTab === 'overview' && Overview()}
                        {activeTab === 'analytics' && Analytics()}
                        {activeTab === 'investigations' && Investigations()}
                        {activeTab === 'activity' && ActivityFeed()}
                        {activeTab === 'upload' && UploadPage()}
                        {ReportModal()}
                        {UpgradePage()}
                        {PaymentModal()}
                        {PersonalizationModal()}
                        {SettingsModal()}
                        {HelpModal()}
                    </>
                )}
            </div>
        </div>
    );
};

export default App;
