import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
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
    Sparkles,
    Lock,
    Eye,
    EyeOff,
    MessageCircle,
    Send,
    Bot,
    Network,
    Phone,
    PhoneCall,
    MapPin
} from 'lucide-react';
import ForceGraph2D from 'react-force-graph-2d';
import { io } from 'socket.io-client';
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
    const [networkData, setNetworkData] = useState({ nodes: [], links: [] });
    const [alertCount, setAlertCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [prediction, setPrediction] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showUpgradePage, setShowUpgradePage] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showPersonalization, setShowPersonalization] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showHelp, setShowHelp] = useState(false);
    const [showContactModal, setShowContactModal] = useState(false);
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

    useEffect(() => {
        if (settingsData.theme === 'dark') {
            document.documentElement.classList.add('dark-theme');
        } else {
            document.documentElement.classList.remove('dark-theme');
        }
    }, [settingsData.theme]);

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
    const [jurisdictions, setJurisdictions] = useState([]);
    const [selectedJurisdiction, setSelectedJurisdiction] = useState('global');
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

            // 5. Jurisdictions
            try {
                const jurRes = await axios.get(`${API_BASE}/jurisdictions`);
                setJurisdictions(jurRes.data);
            } catch (err) { console.error("Jurisdictions fetch failed:", err); }

            // 6. Network Graph Data
            try {
                const netRes = await axios.get(`${API_BASE}/network`);
                setNetworkData(netRes.data);
            } catch (err) { console.error("Network fetch failed:", err); }

            setLoading(false);
        } catch (error) {
            console.error("Critical error fetching data:", error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ========== REAL-TIME ANOMALY ALERTS (WEBSOCKETS) ==========
    useEffect(() => {
        // API_BASE is typically 'http://localhost:5000/api', we want 'http://localhost:5000'
        const socketUrl = API_BASE.replace('/api', '');
        const socket = io(socketUrl, {
            transports: ['websocket', 'polling']
        });

        socket.on('connect', () => {
            console.log('Connected to real-time risk alert stream');
        });

        socket.on('anomaly_alert', (data) => {
            console.log("ALERT RECEIVED:", data);
            setAlertCount(prev => prev + 1);
            
            toast.error(
                <div style={{ padding: '0.25rem' }}>
                    <strong>🚨 LIVE ANOMALY DETECTED</strong>
                    <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                        Entity: <strong>{data.entity}</strong><br/>
                        Risk: {data.risk_score.toFixed(1)}% ({data.severity})
                    </div>
                </div>, 
                { autoClose: 6000, theme: "dark" }
            );
            
            // Re-fetch dashboard data to show the new case immediately
            fetchData();
        });

        return () => {
            socket.disconnect();
        };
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
            const analyzeData = { ...formData, jurisdiction: selectedJurisdiction };
            const [predRes, explRes] = await Promise.all([
                axios.post(`${API_BASE}/predict`, analyzeData),
                axios.post(`${API_BASE}/explain`, analyzeData)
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

                            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                    onClick={async () => {
                                        try {
                                            const res = await axios.get(`${API_BASE}/report/${selectedCase.company_id}`, { responseType: 'blob' });
                                            const url = window.URL.createObjectURL(new Blob([res.data]));
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `TaxGuard_Report_Entity_${selectedCase.company_id}.pdf`;
                                            a.click();
                                            window.URL.revokeObjectURL(url);
                                            toast.success("PDF Report downloaded!");
                                        } catch (err) {
                                            toast.error("Failed to generate PDF report");
                                        }
                                    }}>
                                    <FileText size={16} /> Download PDF Report
                                </button>
                                {selectedCase.prediction.ensemble_score > 60 && (
                                    <button
                                        id="contact-it-dept-btn"
                                        className="btn"
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                                            background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                                            color: 'white', border: 'none', borderRadius: '0.5rem',
                                            padding: '0.6rem 1.2rem', fontWeight: 600, cursor: 'pointer',
                                            boxShadow: '0 4px 15px rgba(220,38,38,0.4)',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                        onClick={() => setShowContactModal(true)}
                                    >
                                        <PhoneCall size={16} /> Contact Income Tax Dept.
                                    </button>
                                )}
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

    // ========== INCOME TAX DEPARTMENT CONTACT MODAL ==========
    const ContactITDeptModal = () => {
        if (!showContactModal) return null;

        const contacts = [
            {
                label: 'e-Filing & CPC Helpline',
                number: '1800-103-0025',
                telNumber: 'tel:+911800-103-0025',
                desc: 'Income tax e-filing, portal access, returns & online complaints',
                icon: <PhoneCall size={18} />,
                accent: '#22d3ee',
                bg: 'rgba(34,211,238,0.1)',
                border: 'rgba(34,211,238,0.3)'
            },
            {
                label: 'e-Filing Helpdesk (Alt)',
                number: '1800-419-0025',
                telNumber: 'tel:+911800-419-0025',
                desc: 'Alternate toll-free line for e-filing support',
                icon: <Phone size={18} />,
                accent: '#a78bfa',
                bg: 'rgba(167,139,250,0.1)',
                border: 'rgba(167,139,250,0.3)'
            },
            {
                label: 'TDS / TRACES Helpline',
                number: '1800-103-0344',
                telNumber: 'tel:+911800-103-0344',
                desc: 'Form 16, Form 26AS, TDS certificates & compliance',
                icon: <Phone size={18} />,
                accent: '#fbbf24',
                bg: 'rgba(251,191,36,0.1)',
                border: 'rgba(251,191,36,0.3)'
            },
            {
                label: 'Refund & Rectification',
                number: '1800-103-4455',
                telNumber: 'tel:+911800-103-4455',
                desc: 'CPC Bangalore — refund status, rectification requests',
                icon: <Phone size={18} />,
                accent: '#fb7185',
                bg: 'rgba(251,113,133,0.1)',
                border: 'rgba(251,113,133,0.3)'
            },
            {
                label: 'AIS / TIS Compliance',
                number: '1800-103-4215',
                telNumber: 'tel:+911800-103-4215',
                desc: 'Annual Information Statement & Taxpayer Information',
                icon: <ShieldAlert size={18} />,
                accent: '#34d399',
                bg: 'rgba(52,211,153,0.1)',
                border: 'rgba(52,211,153,0.3)'
            }
        ];

        return (
            <div
                className="modal-overlay"
                onClick={() => setShowContactModal(false)}
                style={{ zIndex: 9999 }}
            >
                <div
                    className="modal-content"
                    onClick={e => e.stopPropagation()}
                    style={{
                        maxWidth: '580px', padding: '2rem',
                        background: '#0f172a',
                        border: '1px solid rgba(148,163,184,0.15)',
                        boxShadow: '0 25px 60px rgba(0,0,0,0.6), 0 0 40px rgba(34,211,238,0.08)'
                    }}
                >
                    <button className="modal-close" onClick={() => setShowContactModal(false)} style={{ color: '#94a3b8' }}>&times;</button>

                    {/* Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{
                            width: '50px', height: '50px', borderRadius: '14px',
                            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: '0 4px 20px rgba(6,182,212,0.35)', flexShrink: 0
                        }}>
                            <PhoneCall size={24} color="white" />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>Income Tax Department</h2>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>India — Official Helpline Numbers (Verified)</p>
                        </div>
                    </div>

                    {/* Alert banner */}
                    <div style={{
                        background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '0.6rem',
                        padding: '0.65rem 1rem', marginBottom: '1.25rem',
                        display: 'flex', alignItems: 'center', gap: '0.65rem'
                    }}>
                        <AlertTriangle size={16} color="#f87171" style={{ flexShrink: 0 }} />
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#fca5a5', fontWeight: 500 }}>
                            HIGH RISK ENTITY DETECTED — Reporting to the Income Tax Department is recommended.
                        </p>
                    </div>

                    {/* Contact cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
                        {contacts.map((c, idx) => (
                            <a
                                key={idx}
                                href={c.telNumber}
                                style={{
                                    textDecoration: 'none',
                                    background: c.bg,
                                    border: `1px solid ${c.border}`,
                                    borderRadius: '0.75rem', padding: '0.85rem 1rem',
                                    display: 'flex', alignItems: 'center', gap: '0.85rem',
                                    transition: 'all 0.2s ease', cursor: 'pointer'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.background = c.bg.replace('0.1', '0.2');
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                    e.currentTarget.style.boxShadow = `0 4px 20px ${c.accent}22`;
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.background = c.bg;
                                    e.currentTarget.style.transform = 'translateX(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div style={{
                                    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
                                    background: `${c.accent}22`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: c.accent
                                }}>
                                    {c.icon}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#e2e8f0', marginBottom: '0.1rem' }}>{c.label}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{c.desc}</div>
                                </div>
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: '0.35rem',
                                    color: c.accent, fontWeight: 700, fontSize: '0.82rem',
                                    whiteSpace: 'nowrap', flexShrink: 0
                                }}>
                                    <Phone size={13} />
                                    {c.number}
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* Direct call CTA */}
                    <a
                        href="tel:+911800-103-0025"
                        style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                            width: '100%', padding: '0.75rem',
                            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                            color: 'white', border: 'none', borderRadius: '0.6rem',
                            fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
                            textDecoration: 'none',
                            boxShadow: '0 4px 20px rgba(6,182,212,0.3)',
                            transition: 'all 0.2s ease', marginBottom: '1rem'
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <PhoneCall size={18} /> Call Primary Helpline Now
                    </a>

                    {/* Footer note */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        padding: '0.65rem 0.75rem', background: 'rgba(148,163,184,0.06)', borderRadius: '0.5rem',
                        border: '1px solid rgba(148,163,184,0.1)'
                    }}>
                        <MapPin size={14} color="#64748b" />
                        <p style={{ margin: 0, fontSize: '0.72rem', color: '#64748b' }}>
                            Find nearest IT office at <a href="https://www.incometax.gov.in/iec/foportal/" target="_blank" rel="noreferrer" style={{ color: '#22d3ee', fontWeight: 600 }}>incometax.gov.in</a>
                        </p>
                    </div>
                </div>
            </div>
        );
    };

    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegPassword, setShowRegPassword] = useState(false);

    const AuthHeroLeft = () => (
        <motion.div
            className="auth-left"
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
        >
            <div className="auth-left-content">
                <div className="auth-logo">
                    <ShieldAlert size={44} />
                    <span>TAX GUARD AI</span>
                </div>
                <h1 className="auth-hero-title">Intelligent Tax<br />Evasion Detection</h1>
                <p className="auth-hero-subtitle">AI-powered forensic analysis protecting revenue integrity with ensemble machine learning and explainable intelligence.</p>
                <div className="auth-features">
                    {[
                        { icon: <ShieldAlert size={20} />, text: 'Real-time threat scoring with ensemble AI models' },
                        { icon: <BarChart3 size={20} />, text: 'Explainable AI insights for every investigation' },
                        { icon: <Activity size={20} />, text: 'Continuous monitoring of financial anomalies' },
                        { icon: <Sparkles size={20} />, text: 'Neural network + AdaBoost hybrid detection' }
                    ].map((feature, idx) => (
                        <motion.div
                            key={idx}
                            className="auth-feature-item"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 + idx * 0.15, duration: 0.5 }}
                        >
                            <div className="auth-feature-icon">{feature.icon}</div>
                            <span>{feature.text}</span>
                        </motion.div>
                    ))}
                </div>
            </div>
            <div className="auth-left-footer">
                <span>© 2026 Tax Guard AI — Secure Analyst Portal</span>
            </div>
        </motion.div>
    );

    const LoginPage = () => {
        return (
            <div className="auth-page">
                {AuthHeroLeft()}
                <motion.div
                    className="auth-right"
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                >
                    <div className="auth-card">
                        <div className="auth-card-accent"></div>
                        <div className="auth-card-header">
                            <div className="auth-card-icon">
                                <Lock size={24} />
                            </div>
                            <h2>Welcome Back</h2>
                            <p>Sign in to your analyst dashboard</p>
                        </div>
                        {authError && (
                            <div className="auth-error">
                                <AlertTriangle size={16} />
                                {authError}
                            </div>
                        )}
                        <form onSubmit={(e) => handleLogin(e, loginUsername, loginPassword)}>
                            <div className="auth-form-group">
                                <label>Username</label>
                                <div className="auth-input-wrapper">
                                    <User size={18} className="auth-input-icon" />
                                    <input type="text" placeholder="Enter your username" value={loginUsername} onChange={e => setLoginUsername(e.target.value)} required />
                                </div>
                            </div>
                            <div className="auth-form-group">
                                <label>Password</label>
                                <div className="auth-input-wrapper">
                                    <Lock size={18} className="auth-input-icon" />
                                    <input type={showLoginPassword ? 'text' : 'password'} placeholder="Enter your password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
                                    <button type="button" className="auth-eye-btn" onClick={() => setShowLoginPassword(!showLoginPassword)}>
                                        {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                            <button type="submit" className="auth-submit-btn" disabled={authLoading}>
                                {authLoading ? <Loader2 className="animate-spin" size={20} /> : 'Sign In'}
                            </button>
                        </form>
                        <div className="auth-switch">
                            <span>New analyst?</span>
                            <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('register'); setAuthError(null); }}>Create account</a>
                        </div>
                    </div>
                </motion.div>
            </div>
        );
    };

    const RegisterPage = () => {
        return (
            <div className="auth-page">
                {AuthHeroLeft()}
                <motion.div
                    className="auth-right"
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                >
                    <div className="auth-card">
                        <div className="auth-card-accent"></div>
                        <div className="auth-card-header">
                            <div className="auth-card-icon register">
                                <User size={24} />
                            </div>
                            <h2>Join the Force</h2>
                            <p>Create your analyst access</p>
                        </div>
                        {authError && (
                            <div className="auth-error">
                                <AlertTriangle size={16} />
                                {authError}
                            </div>
                        )}
                        <form onSubmit={(e) => handleRegister(e, regUsername, regPassword)}>
                            <div className="auth-form-group">
                                <label>Choose Username</label>
                                <div className="auth-input-wrapper">
                                    <User size={18} className="auth-input-icon" />
                                    <input type="text" placeholder="Pick a unique username" value={regUsername} onChange={e => setRegUsername(e.target.value)} required />
                                </div>
                            </div>
                            <div className="auth-form-group">
                                <label>Set Password</label>
                                <div className="auth-input-wrapper">
                                    <Lock size={18} className="auth-input-icon" />
                                    <input type={showRegPassword ? 'text' : 'password'} placeholder="Create a strong password" value={regPassword} onChange={e => setRegPassword(e.target.value)} required />
                                    <button type="button" className="auth-eye-btn" onClick={() => setShowRegPassword(!showRegPassword)}>
                                        {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>
                            <button type="submit" className="auth-submit-btn" disabled={authLoading}>
                                {authLoading ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
                            </button>
                        </form>
                        <div className="auth-switch">
                            <span>Already have access?</span>
                            <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('login'); setAuthError(null); }}>Sign in</a>
                        </div>
                    </div>
                </motion.div>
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
            <div className={`nav-item ${activeTab === 'network' ? 'active' : ''}`} onClick={() => setActiveTab('network')}>
                <Network size={20} /> Network Graph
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
                        {currentUser?.role === 'admin' && (
                            <div className={`settings-tab ${activeSettingsTab === 'admin' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('admin')} style={{ color: '#ef4444' }}>Admin System</div>
                        )}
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
                            {activeSettingsTab === 'admin' && currentUser?.role === 'admin' && (
                                <div className="settings-section" style={{ padding: '0 1.5rem 1.5rem' }}>
                                    <div className="setting-row">
                                        <div>
                                            <span style={{ color: '#ef4444', fontWeight: 600 }}>Clear Master Dataset</span>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>DANGER: This will delete all uploaded CSV data and reset the visualization state. This action cannot be undone.</div>
                                        </div>
                                        <button className="btn btn-danger" onClick={handleResetData}>Purge Data</button>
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
                <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => { setAlertCount(0); toast.info("Alerts marked as read"); }}>
                    <Bell size={20} color="var(--text-muted)" />
                    {alertCount > 0 && (
                        <div style={{
                            position: 'absolute', top: -5, right: -5, background: '#ef4444', color: 'white',
                            fontSize: '0.65rem', fontWeight: 700, width: 16, height: 16, borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {alertCount > 9 ? '9+' : alertCount}
                        </div>
                    )}
                </div>
                <div
                    onClick={(e) => { e.stopPropagation(); setShowUserMenu(!showUserMenu); }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'var(--surface)',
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
                {/* Total Cases Analyzed — Indigo */}
                <div className="kpi-card" style={{
                    borderLeft: '4px solid #6366f1',
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, var(--surface) 60%)',
                    boxShadow: '0 0 0 1px rgba(99,102,241,0.2), 0 4px 20px rgba(99,102,241,0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1', boxShadow: '0 0 8px #6366f1' }} />
                        <div className="kpi-label" style={{ margin: 0 }}>Total Cases Analyzed</div>
                    </div>
                    <div className="kpi-value" style={{ color: '#818cf8', textShadow: '0 0 20px rgba(129,140,248,0.5)' }}>
                        {stats?.total_cases?.toLocaleString()}
                    </div>
                </div>

                {/* High-Risk Detections — Red */}
                <div className="kpi-card" style={{
                    borderLeft: '4px solid #ef4444',
                    background: 'linear-gradient(135deg, rgba(239,68,68,0.12) 0%, var(--surface) 60%)',
                    boxShadow: '0 0 0 1px rgba(239,68,68,0.2), 0 4px 20px rgba(239,68,68,0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 8px #ef4444' }} />
                        <div className="kpi-label" style={{ margin: 0 }}>High-Risk Detections</div>
                    </div>
                    <div className="kpi-value" style={{ color: '#f87171', textShadow: '0 0 20px rgba(248,113,113,0.5)' }}>
                        {stats?.high_risk_detections}
                    </div>
                </div>

                {/* Model Accuracy — Emerald */}
                <div className="kpi-card" style={{
                    borderLeft: '4px solid #10b981',
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, var(--surface) 60%)',
                    boxShadow: '0 0 0 1px rgba(16,185,129,0.2), 0 4px 20px rgba(16,185,129,0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                        <div className="kpi-label" style={{ margin: 0 }}>Model Accuracy</div>
                    </div>
                    <div className="kpi-value" style={{ color: '#34d399', textShadow: '0 0 20px rgba(52,211,153,0.5)' }}>
                        {stats?.model_accuracy}%
                    </div>
                </div>

                {/* Potential Revenue Recovery — Amber */}
                <div className="kpi-card" style={{
                    borderLeft: '4px solid #f59e0b',
                    background: 'linear-gradient(135deg, rgba(245,158,11,0.12) 0%, var(--surface) 60%)',
                    boxShadow: '0 0 0 1px rgba(245,158,11,0.2), 0 4px 20px rgba(245,158,11,0.1)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b', boxShadow: '0 0 8px #f59e0b' }} />
                        <div className="kpi-label" style={{ margin: 0 }}>Potential Revenue Recovery</div>
                    </div>
                    <div className="kpi-value" style={{ color: '#fbbf24', textShadow: '0 0 20px rgba(251,191,36,0.5)' }}>
                        ${(stats?.potential_recovery / 1000000)?.toFixed(1)}M
                    </div>
                </div>
            </div>


            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
                <div className="card">
                    <h2 className="card-title">Detection Trends</h2>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={[
                                { month: 'Jan', detections: 45, flagged: 12 },
                                { month: 'Feb', detections: 52, flagged: 18 },
                                { month: 'Mar', detections: 48, flagged: 15 },
                                { month: 'Apr', detections: 70, flagged: 28 },
                                { month: 'May', detections: 61, flagged: 22 },
                                { month: 'Jun', detections: 84, flagged: 35 }
                            ]}>
                                <defs>
                                    <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.4} />
                                        <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.02} />
                                    </linearGradient>
                                    <linearGradient id="gradPink" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.35} />
                                        <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.02} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.15)" />
                                <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: '0.8rem' }} axisLine={{ stroke: 'rgba(148,163,184,0.2)' }} tickLine={false} />
                                <YAxis tick={{ fill: '#94a3b8', fontSize: '0.8rem' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' }}
                                    labelStyle={{ color: '#e2e8f0', fontWeight: 700 }}
                                    itemStyle={{ color: '#94a3b8' }}
                                />
                                <Area type="monotone" dataKey="detections" name="Total Detections" stroke="#22d3ee" strokeWidth={2.5} fill="url(#gradCyan)" dot={{ fill: '#22d3ee', stroke: '#0e7490', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, stroke: '#22d3ee', strokeWidth: 2, fill: '#fff' }} />
                                <Area type="monotone" dataKey="flagged" name="High-Risk Flagged" stroke="#fb7185" strokeWidth={2} fill="url(#gradPink)" dot={{ fill: '#fb7185', stroke: '#be123c', strokeWidth: 2, r: 3 }} activeDot={{ r: 5, stroke: '#fb7185', strokeWidth: 2, fill: '#fff' }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    {/* Legend */}
                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', justifyContent: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}>
                            <div style={{ width: 12, height: 3, borderRadius: 2, background: '#22d3ee' }} />
                            <span style={{ color: '#22d3ee', fontWeight: 600 }}>Total Detections</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}>
                            <div style={{ width: 12, height: 3, borderRadius: 2, background: '#fb7185' }} />
                            <span style={{ color: '#fb7185', fontWeight: 600 }}>High-Risk Flagged</span>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <h2 className="card-title">Risk Distribution</h2>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={stats?.risk_distribution} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                    {stats?.risk_distribution?.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }}
                                    itemStyle={{ color: '#e2e8f0' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    {/* Pie legend */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                        {stats?.risk_distribution?.map((entry, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem' }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: entry.color, boxShadow: `0 0 6px ${entry.color}` }} />
                                <span style={{ color: entry.color, fontWeight: 600 }}>{entry.name}: {entry.value}</span>
                            </div>
                        ))}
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

            {explanation && (() => {
                const FEAT_COLORS = ['#6366f1','#f59e0b','#10b981','#ef4444','#3b82f6','#ec4899','#14b8a6'];
                const chartData = explanation.features.map((f, i) => ({
                    name: f,
                    value: Math.abs(explanation.importance[i]),
                    color: FEAT_COLORS[i % FEAT_COLORS.length]
                }));
                const XAITooltip = ({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                        <div style={{
                            background: '#1e293b', border: `2px solid ${d.color}`,
                            borderRadius: '0.5rem', padding: '0.5rem 0.9rem',
                            boxShadow: `0 4px 15px ${d.color}44`
                        }}>
                            <div style={{ color: d.color, fontWeight: 700, fontSize: '0.8rem', marginBottom: '0.15rem' }}>{d.name}</div>
                            <div style={{ color: 'white', fontSize: '0.85rem' }}>Importance: <strong>{d.value.toFixed(4)}</strong></div>
                        </div>
                    );
                };
                return (
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Explainable AI (Feature Importance)</h3>
                        {/* Color legend */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                            {chartData.map((d, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem', fontWeight: 600 }}>
                                    <div style={{ width: 10, height: 10, borderRadius: '2px', background: d.color, flexShrink: 0 }} />
                                    <span style={{ color: d.color }}>{d.name}</span>
                                </div>
                            ))}
                        </div>
                        <div style={{ height: 220 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart layout="vertical" data={chartData} margin={{ left: 10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                    <XAxis type="number" tick={{ fontSize: '0.7rem', fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                                    <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: '0.7rem', fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<XAITooltip />} cursor={{ fill: 'rgba(99,102,241,0.06)' }} />
                                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                );
            })()}

            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>System Recommendation</h3>
            <div style={{ padding: '1rem', background: prediction.ensemble_score > 60 ? '#fee2e2' : '#f1f5f9', borderRadius: '0.5rem', color: prediction.ensemble_score > 60 ? '#991b1b' : 'var(--text)', borderLeft: `4px solid ${prediction.ensemble_score > 60 ? '#ef4444' : '#3b82f6'}` }}>
                {prediction.ensemble_score > 60
                    ? "CRITICAL ALERT: This entity shows strong patterns of income suppression and offshore layering. Manual investigation required immediately."
                    : "COMPLIANCE CHECK: Entity behavior is within normal parameters. Periodic monitoring recommended."}
            </div>
        </div>
    );

    const NetworkAnalysis = () => (
        <div className="card" style={{ height: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                    <h2 className="card-title" style={{ marginBottom: '0.25rem' }}>Entity Link Analysis</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Visualizing relationships and shared evasion behavioral patterns.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#ff4d4f' }}></div> Critical Risk
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#faad14' }}></div> High Risk
                    </div>
                </div>
            </div>
            
            <div style={{ flex: 1, border: '1px solid var(--border)', borderRadius: '0.5rem', overflow: 'hidden', background: '#0f172a' }}>
                {networkData.nodes.length > 0 ? (
                    <ForceGraph2D
                        graphData={networkData}
                        nodeLabel="name"
                        nodeColor={node => {
                            if (node.group === 4.0) return '#ff4d4f'; // Critical
                            if (node.group === 3.0) return '#faad14'; // High
                            if (node.group === 2.0) return '#1890ff'; // Medium
                            return '#52c41a'; // Low
                        }}
                        nodeRelSize={6}
                        linkColor={() => 'rgba(255,255,255,0.2)'}
                        linkWidth={link => link.type === 'strong' ? 3 : link.type === 'medium' ? 1.5 : 0.5}
                        linkDirectionalParticles={2}
                        linkDirectionalParticleSpeed={d => d.type === 'strong' ? 0.01 : 0.005}
                        d3VelocityDecay={0.3}
                        backgroundColor="#0f172a"
                        onNodeClick={node => {
                            toast.info(`Selected ${node.name} (Risk Score: ${node.risk_score.toFixed(1)}%)`);
                        }}
                    />
                ) : (
                    <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                        No network data available. Upload entities to begin link analysis.
                    </div>
                )}
            </div>
        </div>
    );

    const UploadPage = () => (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 500px) 1fr', gap: '2rem' }}>
            <div className="card">
                <h2 className="card-title">Manual Data Entry</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label>Company Name</label>
                            <input name="company_name" value={formData.company_name} onChange={handleInputChange} type="text" placeholder="e.g. Acme Corp" />
                        </div>
                        <div className="form-group">
                            <label>Tax Jurisdiction</label>
                            <select value={selectedJurisdiction} onChange={e => setSelectedJurisdiction(e.target.value)} style={{ width: '100%', padding: '0.625rem 0.875rem', borderRadius: '0.5rem', border: '1px solid var(--border)', background: 'white' }}>
                                {jurisdictions.map(j => (
                                    <option key={j.code} value={j.code}>{j.flag} {j.name}</option>
                                ))}
                            </select>
                        </div>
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
                            {act.type} logged by <strong>{act.user || 'System'}</strong>.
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
        return authMode === 'login' ? LoginPage() : RegisterPage();
    }

    // ========== AI CHATBOT COPILOT ==========
    const [chatOpen, setChatOpen] = useState(false);
    const [chatMessages, setChatMessages] = useState([
        { role: 'bot', text: "👋 I'm your **Tax Guard AI Copilot**! Ask me anything about your tax data — entity risks, summaries, comparisons, and more." }
    ]);
    const [chatInput, setChatInput] = useState('');
    const [chatLoading, setChatLoading] = useState(false);
    const chatEndRef = React.useRef(null);

    const sendChatMessage = async () => {
        if (!chatInput.trim() || chatLoading) return;
        const userMsg = chatInput.trim();
        setChatInput('');
        setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setChatLoading(true);
        try {
            const res = await axios.post(`${API_BASE}/chat`, { message: userMsg });
            setChatMessages(prev => [...prev, { role: 'bot', text: res.data.response }]);
        } catch (err) {
            setChatMessages(prev => [...prev, { role: 'bot', text: '❌ Sorry, something went wrong. Please try again.' }]);
        } finally {
            setChatLoading(false);
        }
    };

    useEffect(() => {
        if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }, [chatMessages, chatLoading]);

    const formatChatText = (text) => {
        // Simple markdown: **bold**, *italic*, \n for line breaks, • for bullets
        return text.split('\n').map((line, i) => {
            const formatted = line
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.+?)\*/g, '<em>$1</em>');
            return <div key={i} dangerouslySetInnerHTML={{ __html: formatted }} style={{ marginBottom: line === '' ? '0.5rem' : '0.15rem' }} />;
        });
    };

    const chatSuggestions = ['Dashboard summary', 'Show riskiest entities', 'What features matter most?'];

    const ChatCopilot = () => (
        <>
            {/* Floating Button */}
            <div className="chat-fab" onClick={() => setChatOpen(!chatOpen)}>
                {chatOpen ? <X size={24} /> : <MessageCircle size={24} />}
                {!chatOpen && <span className="chat-fab-badge">AI</span>}
            </div>

            {/* Chat Panel */}
            {chatOpen && (
                <div className="chat-panel">
                    <div className="chat-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Bot size={20} />
                            <span style={{ fontWeight: 700 }}>Tax Analyst Copilot</span>
                        </div>
                        <span className="chat-status-dot">● Online</span>
                    </div>
                    <div className="chat-messages">
                        {chatMessages.map((msg, idx) => (
                            <div key={idx} className={`chat-msg ${msg.role}`}>
                                {msg.role === 'bot' && <div className="chat-msg-avatar"><Bot size={14} /></div>}
                                <div className="chat-msg-bubble">
                                    {formatChatText(msg.text)}
                                </div>
                            </div>
                        ))}
                        {chatLoading && (
                            <div className="chat-msg bot">
                                <div className="chat-msg-avatar"><Bot size={14} /></div>
                                <div className="chat-msg-bubble chat-typing">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                    {chatMessages.length <= 1 && (
                        <div className="chat-suggestions">
                            {chatSuggestions.map((s, i) => (
                                <button key={i} className="chat-chip" onClick={() => { setChatInput(s); }}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="chat-input-bar">
                        <input
                            type="text"
                            placeholder="Ask about your tax data..."
                            value={chatInput}
                            onChange={e => setChatInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && sendChatMessage()}
                        />
                        <button onClick={sendChatMessage} disabled={chatLoading || !chatInput.trim()}>
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );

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
                        {activeTab === 'network' && NetworkAnalysis()}
                        {activeTab === 'upload' && UploadPage()}
                        {ReportModal()}
                        {ContactITDeptModal()}
                        {UpgradePage()}
                        {PaymentModal()}
                        {PersonalizationModal()}
                        {SettingsModal()}
                        {HelpModal()}
                    </>
                )}
            </div>
            {ChatCopilot()}
        </div>
    );
};

export default App;
