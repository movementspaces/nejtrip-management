import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { LogOut } from 'lucide-react';
import './styles.css';

import { tables, navSections, navIconMap, money } from './config.js';
import {
  defaultForm, normalizePayload, inputValue,
  usernameToEmail, emailToUsername,
  buildStats, formatRowLabel, displayValue,
  generateTripCode, getUniqueExpenses
} from './utils.js';

import { LoginPage }     from './components/LoginPage.jsx';
import { Modal }         from './components/Modal.jsx';
import { Toast }         from './components/Toast.jsx';
import { ExpenseForm }   from './components/ExpenseForm.jsx';
import { ExpenseModal }  from './components/ExpenseModal.jsx';
import { ExpensesPanel } from './components/ExpensesPanel.jsx';
import { ItinerarySimpleForm } from './components/ItinerarySimpleForm.jsx';
import { ItinerarySimpleEditForm } from './components/ItinerarySimpleEditForm.jsx';
import { ItinerariesPanel } from './components/ItinerariesPanel.jsx';
import { EvaluationForm } from './components/EvaluationForm.jsx';
import { EvaluationsPanel } from './components/EvaluationsPanel.jsx';
import { TablePanel }    from './components/TablePanel.jsx';
import { DashboardView } from './views/DashboardView.jsx';

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase        = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

/* Brand colours extracted from Nejtrip logo */
const BLUE   = '#1e9dbf';
const ORANGE = '#f5921e';

/* Responsive utilities */
const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;
const isTablet = () => typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth < 1024;

/* ── Inline style constants ────────────────────────────────────── */
const S = {
  shell: {
    display: 'grid',
    gridTemplateColumns: '256px minmax(0,1fr)',
    height: '100vh',
    overflow: 'hidden',
  },

  /* Sidebar */
  sidebar: {
    background: '#05202b',
    color: '#cde8ef',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '0 14px 20px',
    position: 'sticky',
    top: 0,
    height: '100vh',
    overflowY: 'auto',
    scrollbarWidth: 'none',
  },
  brand: {
    alignItems: 'center',
    borderBottom: '1px solid rgba(255,255,255,.07)',
    display: 'flex',
    marginBottom: 8,
    padding: '12px 4px 12px',
    justifyContent: 'center',
  },
  brandLogo: {
    height: 54,
    objectFit: 'contain',
    display: 'block',
  },
  sidebarGroups: { flex: 1 },
  groupTitle: {
    color: ORANGE,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '.14em',
    margin: '18px 0 6px 8px',
    textTransform: 'uppercase',
  },
  navBtn: (isActive) => ({
    alignItems: 'center',
    background: isActive ? `rgba(30,157,191,.18)` : 'transparent',
    border: 0,
    borderLeft: isActive ? `3px solid ${BLUE}` : '3px solid transparent',
    borderRadius: 10,
    color: isActive ? '#fff' : '#8bbfcc',
    display: 'flex',
    fontSize: 13,
    fontWeight: isActive ? 600 : 400,
    justifyContent: 'space-between',
    minHeight: 40,
    padding: '8px 12px',
    width: '100%',
    transition: 'background .15s, color .15s',
    cursor: 'pointer',
  }),
  navLabel: { alignItems: 'center', display: 'inline-flex', gap: 9 },
  navCount: (isActive) => ({
    background: isActive ? `rgba(30,157,191,.3)` : 'rgba(255,255,255,.08)',
    borderRadius: 999,
    color: isActive ? '#fff' : '#5a8fa0',
    fontSize: 11,
    padding: '2px 7px',
  }),
  sidebarFooter: {
    borderTop: '1px solid rgba(255,255,255,.07)',
    paddingTop: 14,
  },
  logoutBtn: {
    alignItems: 'center',
    background: 'rgba(245,146,30,.1)',
    border: `1px solid rgba(245,146,30,.2)`,
    borderRadius: 10,
    color: '#f5b96e',
    display: 'flex',
    fontWeight: 600,
    gap: 8,
    justifyContent: 'center',
    minHeight: 42,
    padding: '0 16px',
    width: '100%',
    transition: 'background .15s',
    cursor: 'pointer',
  },

  /* Content */
  content: {
    background: '#f0f4f6',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    minWidth: 0,
    padding: 24,
    height: '100vh',
    overflowY: 'auto',
  },

  /* Topbar */
  topbar: {
    alignItems: 'flex-start',
    background: '#fff',
    border: '1.5px solid #e2eaed',
    borderRadius: 18,
    boxShadow: '0 1px 4px rgba(0,0,0,.04)',
    display: 'grid',
    gap: 12,
    gridTemplateColumns: '1fr auto',
    padding: '20px 24px',
  },
  eyebrow: {
    color: BLUE,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '.1em',
    margin: '0 0 4px',
    textTransform: 'uppercase',
  },
  topH1: { color: '#0f2d38', fontSize: 'clamp(18px,2vw,26px)', lineHeight: 1.1, margin: '0 0 5px' },
  topSub: { color: '#6b7280', fontSize: 13, margin: 0 },
  topbarRight: { alignItems: 'flex-end', display: 'flex', flexDirection: 'column', gap: 10 },
  topbarRow: { alignItems: 'center', display: 'flex', gap: 10 },
  dateTag: {
    background: '#e8f7fb',
    border: `1px solid #9ddaeb`,
    borderRadius: 999,
    color: '#0f7a96',
    fontSize: 12,
    fontWeight: 600,
    padding: '6px 14px',
    whiteSpace: 'nowrap',
  },
  exportBtn: {
    background: `linear-gradient(135deg,${BLUE},#27b5d8)`,
    border: 0,
    borderRadius: 9,
    boxShadow: `0 2px 8px rgba(30,157,191,.3)`,
    color: '#fff',
    fontWeight: 700,
    minHeight: 38,
    padding: '0 18px',
    fontSize: 13,
    cursor: 'pointer',
  },
  sessionBar: {
    alignItems: 'center',
    background: '#fff8f0',
    border: `1px solid #fdd8a8`,
    borderRadius: 9,
    color: '#a85e00',
    display: 'flex',
    fontSize: 13,
    fontWeight: 600,
    gap: 8,
    padding: '7px 14px',
  },

  /* Loading splash */
  splash: {
    alignItems: 'center',
    background: '#f0f4f6',
    display: 'flex',
    justifyContent: 'center',
    minHeight: '100vh',
  },
  splashText: { color: '#9ca3af', fontSize: 14 },
};

/* ── App ───────────────────────────────────────────────────────── */
function App() {
  const [activeKey,   setActiveKey]   = useState('dashboard');
  const [records,     setRecords]     = useState({});
  const [loading,     setLoading]     = useState(false);
  const [message,     setMessage]     = useState('');
  const [toast,       setToast]       = useState(null);
  const [session,     setSession]     = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authMode,    setAuthMode]    = useState('sign-in');
  const [authForm,    setAuthForm]    = useState({ username: '', password: '' });
  const [query,       setQuery]       = useState('');
  const [editing,     setEditing]     = useState(null);
  const [form,        setForm]        = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode,   setModalMode]   = useState('add');
  const [userRole,    setUserRole]    = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [editingTrip, setEditingTrip] = useState(null); // For itinerary edit mode

  const active      = tables.find(t => t.key === activeKey) || tables[0];
  const currentRows = records[activeKey] || [];

  const stats = useMemo(() => buildStats(records), [records]);

  const relationOptions = useMemo(() => (
    tables.reduce((acc, table) => {
      acc[table.key] = (records[table.key] || []).map(row => ({
        id: row.id, label: formatRowLabel(table.key, row),
      }));
      return acc;
    }, {})
  ), [records]);

  const filteredRows = useMemo(() => {
    if (!active?.columns?.length || !query.trim()) return currentRows;
    const needle = query.toLowerCase();
    return currentRows.filter(row =>
      active.columns.some(col =>
        String(displayValue(col, row[col.name], relationOptions)).toLowerCase().includes(needle)
      )
    );
  }, [active, currentRows, query, relationOptions]);

  useEffect(() => {
    if (!active) return;
    setEditing(null);
    setForm(defaultForm(active));
    setQuery('');
    setIsModalOpen(false); // Close modal when switching menu
  }, [activeKey]);

  useEffect(() => {
    if (!supabase) { setAuthChecked(true); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthChecked(true);
      if (data.session) {
        loadUserRole(data.session);
        loadAll(data.session);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s) {
        loadUserRole(s);
        loadAll(s);
      } else {
        setRecords({});
        setUserRole(null);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  function openCreateModal() {
    setModalMode('add');
    setEditing(null);
    const newForm = defaultForm(active);
    if (active.key === 'trips') {
      // kode akan di-generate saat user pilih trip_type
      newForm.trip_code = '';
    }
    if (active.key === 'itineraries') {
      // Itinerary modal butuh trip_id untuk disave nanti
      newForm.trip_id = '';
    }
    setForm(newForm);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditing(null);
    setForm(defaultForm(active));
  }

  async function loadAll(activeSession = session) {
    if (!supabase || !activeSession) return;
    setLoading(true); setMessage('');
    try {
      const result = {};
      for (const table of tables) {
        if (table.key === 'dashboard') { result[table.key] = []; continue; }
        if (table.key === 'users') {
          // Load users from user_roles
          const { data: rolesData, error: rolesError } = await supabase.from('user_roles').select('*').order('created_at', { ascending: false });
          if (rolesError) {
            console.warn(`Tabel "user_roles" tidak ditemukan:`, rolesError.message);
            result[table.key] = [];
          } else {
            // For now, just show role and user_id - email will need to be fetched from auth separately
            result[table.key] = (rolesData || []).map((r, idx) => ({
              id: r.user_id,
              email: `User ${idx + 1}`,
              role: r.role,
              created_at: r.created_at
            }));
          }
          continue;
        }
        const { data, error } = await supabase.from(table.key).select('*').order('created_at', { ascending: false });
        if (error) {
          console.warn(`Tabel "${table.key}" tidak ditemukan:`, error.message);
          result[table.key] = [];
          continue;
        }
        result[table.key] = data || [];
      }
      // Load user roles
      const { data: rolesData } = await supabase.from('user_roles').select('role').eq('user_id', activeSession.user.id);
      if (rolesData && rolesData.length > 0) {
        result.user_roles = rolesData;
        setUserRole(rolesData[0].role);
      }
      setRecords(result);
    } catch (e) {
      setMessage(`Gagal memuat data: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function loadUserRole(activeSession = session) {
    if (!supabase || !activeSession) return;
    try {
      const { data: rolesData } = await supabase.from('user_roles').select('role').eq('user_id', activeSession.user.id).single();
      if (rolesData) {
        setUserRole(rolesData.role);
      }
    } catch (e) {
      console.warn('User roles not found:', e.message);
      setUserRole(null);
    }
  }

  async function assignRoleToUser(email, role) {
    if (!supabase || !session || userRole !== 'owner') {
      setMessage('Hanya owner yang bisa mengatur role.');
      return;
    }
    setLoading(true); setMessage('');
    try {
      setMessage('Untuk assign role, user harus sudah terdaftar. Mintalah admin untuk masukkan email + password user di database Authentication terlebih dahulu, kemudian gunakan "Kelola Role" untuk assign role.');
    } catch (e) {
      setMessage(`Gagal mengatur role: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function changePassword() {
    if (!supabase || !session) return;
    const { currentPassword, newPassword, confirmPassword } = passwordForm;
    
    if (newPassword !== confirmPassword) {
      setMessage('Password baru tidak sesuai.');
      return;
    }
    if (newPassword.length < 6) {
      setMessage('Password minimal 6 karakter.');
      return;
    }

    setLoading(true); setMessage('');
    try {
      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) throw updateError;

      setMessage('Password berhasil diubah.');
      setShowPasswordModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      setMessage(`Gagal mengubah password: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase) { setMessage('Isi env Supabase di .env.local.'); return; }
    if (!session)  { setMessage('Masuk terlebih dahulu.'); return; }

    const payload = normalizePayload(active, form);
    setLoading(true); setMessage('');
    try {
      const req = editing
        ? supabase.from(active.key).update(payload).eq('id', editing.id).select().single()
        : supabase.from(active.key).insert(payload).select().single();
      const { data, error } = await req;
      if (error) throw error;

      if (active.key === 'participants') {
        const ps = String(form.payment_status || '').toLowerCase();
        if (['lunas', 'dp 50%'].includes(ps)) {
          const { data: tripData, error: tripErr } = await supabase.from('trips').select('package_price').eq('id', form.trip_id).single();
          if (!tripErr && tripData) {
            const isDeposit = ps === 'dp 50%';
            const amount = isDeposit ? Number(tripData.package_price || 0) / 2 : Number(tripData.package_price || 0);
            const payment_type = isDeposit ? 'DP 50%' : 'Lunas';
            const { data: existing } = await supabase.from('payments').select('*').eq('participant_id', data.id);
            if (editing && existing?.length > 0) {
              const { data: upd } = await supabase.from('payments').update({ amount, payment_type }).eq('id', existing[0].id).select().single();
              if (upd) setRecords(p => ({ ...p, payments: (p.payments || []).map(r => r.id === upd.id ? upd : r) }));
            } else {
              const pp = { participant_id: data.id, payment_type, amount, payment_method: null, payment_date: new Date().toISOString().split('T')[0], proof_url: null };
              const { data: pd } = await supabase.from('payments').insert(pp).select().single();
              if (pd) setRecords(p => ({ ...p, payments: [pd, ...(p.payments || [])] }));
            }
          }
        }
      }

      await loadAll();
      closeModal();
      showToast('success', editing ? 'Data Diperbarui' : 'Data Ditambahkan', editing ? 'Data berhasil diperbarui.' : 'Data berhasil ditambahkan.');
    } catch (e) {
      showToast('error', 'Gagal Menyimpan', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(row) {
    if (!supabase || !session) return;
    if (!window.confirm(`Hapus data ${formatRowLabel(active.key, row)}?`)) return;
    setLoading(true); setMessage('');
    try {
      const { error } = await supabase.from(active.key).delete().eq('id', row.id);
      if (error) throw error;
      await loadAll();
      showToast('success', 'Data Dihapus', 'Data berhasil dihapus.');
    } catch (e) {
      showToast('error', 'Gagal Menghapus', e.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(row) {
    setEditing(row);
    setModalMode('edit');
    setForm(active.columns.reduce((acc, col) => ({ ...acc, [col.name]: inputValue(col, row[col.name]) }), {}));
    setIsModalOpen(true);
  }

  async function handleAuth(event) {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true); setMessage('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: usernameToEmail(authForm.username),
        password: authForm.password,
      });
      if (error) throw error;
      setMessage('Login berhasil.');
    } catch (e) {
      showToast('error', 'Login Gagal', e.message);
    } finally {
      setLoading(false);
    }
  }

  /* ── Render guards ── */
  if (!authChecked) {
    return (
      <div style={S.splash}>
        <p style={S.splashText}>Memeriksa sesi…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <LoginPage
        authForm={authForm} authMode={authMode} loading={loading} message={message}
        onAuth={handleAuth} onAuthFormChange={setAuthForm} onAuthModeChange={setAuthMode}
        supabase={supabase}
      />
    );
  }

  const username = emailToUsername(session.user.email);

  const showToast = (type, title, message = '') => {
    setToast({ type, title, message, duration: 3000, position: 'bottom-right' });
  };

  /* ── Main shell ── */
  return (
    <main style={S.shell}>

      {/* ── Sidebar ── */}
      <aside style={S.sidebar}>
        <div>
          {/* Brand — logo */}
          <div style={S.brand}>
            <img
              src="/logo.png"
              alt="Nejtrip"
              style={S.brandLogo}
              onError={e => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextSibling.style.display = 'block';
              }}
            />
            {/* Fallback text jika logo belum diupload */}
            <span style={{ display: 'none', color: '#fff', fontWeight: 800, fontSize: 18, letterSpacing: 1 }}>
              <span style={{ color: ORANGE }}>NEJ</span>
              <span style={{ color: BLUE }}>TRIP</span>
            </span>
          </div>

          {/* Nav */}
          <div style={S.sidebarGroups}>
            {navSections.map(section => (
              <div key={section.title}>
                <p style={S.groupTitle}>{section.title}</p>
                {section.keys.map(key => {
                  const table = tables.find(t => t.key === key);
                  if (!table) return null;
                  // Hide "Kelola User" for non-owners
                  if (key === 'users' && userRole !== 'owner') return null;
                  const Icon = navIconMap[key] || LineChart;
                  const isActive = activeKey === key;
                  return (
                    <button
                      key={key}
                      style={S.navBtn(isActive)}
                      onClick={() => setActiveKey(key)}
                      type="button"
                      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(30,157,191,.1)'; }}
                      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                    >
                      <span style={S.navLabel}><Icon size={15} />{table.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={S.sidebarFooter}>
          <button style={S.logoutBtn} onClick={() => supabase.auth.signOut()} type="button"
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,146,30,.22)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(245,146,30,.1)'}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Content ── */}
      <section style={S.content}>

        {/* Topbar */}
        <header style={S.topbar}>
          <div>
            <p style={S.eyebrow}>Welcome back</p>
            <h1 style={S.topH1}>{username}</h1>
            <p style={S.topSub}>Monitor trip, peserta, arus kas, dan pembayaran.</p>
          </div>
          <div style={S.topbarRight}>
            <div style={S.topbarRow}>
              <span style={S.dateTag}>
                {new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <div style={{ ...S.sessionBar, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>👤</span>
                <span>{username}</span>
                {userRole && (
                  <span style={{ background: userRole === 'owner' ? '#fca5a5' : '#93c5fd', color: '#1f2937', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>
                    {userRole.toUpperCase()}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  style={{ background: 'transparent', border: 'none', color: '#a85e00', cursor: 'pointer', fontSize: 12, fontWeight: 600, textDecoration: 'underline' }}
                  onClick={() => setShowPasswordModal(true)}
                  type="button"
                >
                  Ubah Password
                </button>
                {userRole === 'owner' && (
                  <button
                    style={{ background: 'transparent', border: 'none', color: '#a85e00', cursor: 'pointer', fontSize: 12, fontWeight: 600, textDecoration: 'underline' }}
                    onClick={() => setShowRoleModal(true)}
                    type="button"
                  >
                    Kelola Role
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard, Expenses, Itineraries, atau Table biasa */}
        {activeKey === 'dashboard' ? (
          <DashboardView records={records} stats={stats} />
        ) : activeKey === 'expenses' && isModalOpen ? (
          <ExpenseForm
            editing={editing}
            trips={records.trips || []}
            vendors={records.vendors || []}
            employees={records.employees || []}
            loading={loading}
            message={message}
            onSave={async (items) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                if (editing) {
                  // Edit mode: delete old then insert new
                  const { error: deleteError } = await supabase.from('expenses').delete().eq('id', editing.id);
                  if (deleteError) throw deleteError;
                }
                for (const payload of items) {
                  const { error } = await supabase.from('expenses').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                closeModal();
                setMessage(`${items.length} pengeluaran berhasil disimpan.`);
              } catch (e) {
                setMessage(`Gagal: ${e.message}`);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={closeModal}
          />
        ) : activeKey === 'expenses' ? (
          <ExpensesPanel
            expenses={filteredRows}
            trips={records.trips || []}
            vendors={records.vendors || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={openCreateModal}
            onEdit={startEdit}
            onDelete={handleDelete}
          />
        ) : activeKey === 'itineraries' && isModalOpen ? (
          <ItinerarySimpleForm
            trips={records.trips || []}
            loading={loading}
            message={message}
            onSave={async (items) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                for (const payload of items) {
                  const { error } = await supabase.from('itineraries').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                closeModal();
                setMessage('Itinerary berhasil disimpan.');
              } catch (e) {
                setMessage(`Gagal: ${e.message}`);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={closeModal}
          />
        ) : activeKey === 'evaluations' && isModalOpen ? (
          <EvaluationForm
            trips={records.trips || []}
            loading={loading}
            message={message}
            onSave={async (items) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                for (const payload of items) {
                  const { error } = await supabase.from('evaluations').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                closeModal();
                setMessage('Evaluasi berhasil disimpan.');
              } catch (e) {
                setMessage(`Gagal: ${e.message}`);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={closeModal}
          />
        ) : activeKey === 'evaluations' ? (
          <EvaluationsPanel
            evaluations={filteredRows}
            trips={records.trips || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={openCreateModal}
            onDelete={handleDelete}
          />
        ) : activeKey === 'itineraries' && editingTrip ? (
          <ItinerarySimpleEditForm
            trip={editingTrip}
            existingItineraries={filteredRows.filter(it => it.trip_id === editingTrip.id)}
            loading={loading}
            message={message}
            onSave={async ({ itemsToInsert, itemsToDelete }) => {
              if (!supabase || !session) return;
              setLoading(true); setMessage('');
              try {
                for (const id of itemsToDelete) {
                  const { error } = await supabase.from('itineraries').delete().eq('id', id);
                  if (error) throw error;
                }
                for (const payload of itemsToInsert) {
                  const { error } = await supabase.from('itineraries').insert(payload);
                  if (error) throw error;
                }
                await loadAll();
                setEditingTrip(null);
                setMessage(`Itinerary berhasil diperbarui. Send WA follow-up ke grup ${editingTrip.trip_name}`);
              } catch (e) {
                setMessage(`Gagal: ${e.message}`);
              } finally {
                setLoading(false);
              }
            }}
            onCancel={() => setEditingTrip(null)}
          />
        ) : activeKey === 'itineraries' ? (
          <ItinerariesPanel
            itineraries={filteredRows}
            trips={records.trips || []}
            query={query}
            onQueryChange={setQuery}
            onOpenCreateModal={openCreateModal}
            onDelete={handleDelete}
            onEdit={(trip) => setEditingTrip(trip)}
            onFollowUp={(trip) => {
              const waLink = `https://wa.me/?text=Halo, ada update itinerary untuk trip ${trip.trip_name}. Silakan cek aplikasi untuk detail lengkapnya.`;
              window.open(waLink, '_blank');
            }}
          />
        ) : (
          <TablePanel
            active={active} activeKey={activeKey}
            currentRows={currentRows} filteredRows={filteredRows}
            loading={loading} query={query} relationOptions={relationOptions}
            onDelete={handleDelete} onEdit={startEdit}
            onOpenCreateModal={openCreateModal} onQueryChange={setQuery}
          />
        )}

        {/* Modal — hanya untuk tables biasa (bukan expenses, itineraries, evaluations) */}
        {!['expenses', 'itineraries', 'evaluations'].includes(activeKey) && isModalOpen && (
          <Modal
            active={active} activeKey={activeKey}
            editing={editing} form={form}
            isModalOpen={isModalOpen} loading={loading}
            message={message} modalMode={modalMode}
            relationOptions={relationOptions}
            onClose={closeModal}
            onFormChange={(updater) => {
              setForm(prev => {
                const next = typeof updater === 'function' ? updater(prev) : updater;
                // Auto-generate trip_code saat trip_type atau trip_category berubah, mode tambah
                if (activeKey === 'trips' && modalMode === 'add') {
                  const typeChanged     = next.trip_type     !== prev.trip_type;
                  const categoryChanged = next.trip_category !== prev.trip_category;
                  if (typeChanged || categoryChanged) {
                    const type = typeChanged     ? next.trip_type     : prev.trip_type;
                    const cat  = categoryChanged ? next.trip_category : prev.trip_category;
                    if (type && cat) {
                      next.trip_code = generateTripCode(type, cat, records.trips || []);
                    }
                  }
                }

                // Auto-calculate profit split when trip is selected
                if (activeKey === 'profit_distributions' && next.trip_id && next.trip_id !== prev.trip_id) {
                  const tripParticipants = (records.participants || []).filter(p => p.trip_id === next.trip_id).map(p => p.id);
                  const income = (records.payments || []).filter(p => tripParticipants.includes(p.participant_id)).reduce((sum, p) => sum + Number(p.amount || 0), 0);
                  
                  const expenses = (records.expenses || []).filter(e => e.trip_id === next.trip_id);
                  const uniqueExp = getUniqueExpenses(expenses, records.trips);
                  const expenseSum = uniqueExp.reduce((sum, e) => sum + Number(e.amount || 0), 0);
                  
                  const netProfit = Math.max(0, income - expenseSum);
                  
                  next.total_income = income;
                  next.total_expense = expenseSum;
                  next.net_profit = netProfit;
                  next.emergency_fund = netProfit * 0.10;
                  next.company_cash = netProfit * 0.40;
                  next.team_bonus = netProfit * 0.20;
                  next.owner1_share = netProfit * 0.15;
                  next.owner2_share = netProfit * 0.15;
                }

                return next;
              });
            }}
            onSubmit={handleSubmit}
          />
        )}

      </section>

      {/* Password Change Modal (all users) */}
      {showPasswordModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,.3)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setShowPasswordModal(false)}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 24,
            maxWidth: 400, width: '90%', boxShadow: '0 4px 12px rgba(0,0,0,.15)'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: '#0f2d38', fontSize: 18, fontWeight: 700, margin: '0 0 16px' }}>
              Ubah Password
            </h2>
            <form onSubmit={e => {
              e.preventDefault();
              changePassword();
            }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Password Lama
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  placeholder="Masukkan password lama"
                  required
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Password Baru
                </label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  placeholder="Minimal 6 karakter"
                  required
                  minLength={6}
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  placeholder="Ulangi password baru"
                  required
                  minLength={6}
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              {message && (
                <p style={{
                  color: message.includes('berhasil') ? '#16a34a' : '#dc2626',
                  fontSize: 12, margin: 0
                }}>
                  {message}
                </p>
              )}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  style={{
                    background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 9,
                    color: '#374151', fontWeight: 600, padding: '10px 18px', cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{
                    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
                    borderRadius: 9, color: '#fff', fontWeight: 700, padding: '10px 18px',
                    cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  {loading ? 'Mengubah...' : 'Ubah Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Assignment Modal (Owner only) */}
      {userRole === 'owner' && showRoleModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,.3)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setShowRoleModal(false)}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: 24,
            maxWidth: 400, width: '90%', boxShadow: '0 4px 12px rgba(0,0,0,.15)'
          }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: '#0f2d38', fontSize: 18, fontWeight: 700, margin: '0 0 16px' }}>
              Berikan Role
            </h2>
            <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 16px' }}>
              Masukkan email user dan pilih role yang ingin diberikan.
            </p>
            <form onSubmit={e => {
              e.preventDefault();
              const email = e.currentTarget.email.value;
              const role = e.currentTarget.role.value;
              assignRoleToUser(email, role);
            }} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Email User
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="user@example.com"
                  required
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', transition: 'border-color .15s'
                  }}
                  onFocus={e => e.target.style.borderColor = BLUE}
                  onBlur={e => e.target.style.borderColor = '#d1d5db'}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#374151', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                  Role
                </label>
                <select
                  name="role"
                  required
                  style={{
                    width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                    borderRadius: 9, fontSize: 13, boxSizing: 'border-box',
                    outline: 'none', cursor: 'pointer'
                  }}
                >
                  <option value="">-- Pilih Role --</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
              </div>
              {message && (
                <p style={{
                  color: message.includes('berhasil') ? '#16a34a' : '#dc2626',
                  fontSize: 12, margin: 0
                }}>
                  {message}
                </p>
              )}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  style={{
                    background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 9,
                    color: '#374151', fontWeight: 600, padding: '10px 18px', cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  style={{
                    background: `linear-gradient(135deg,${BLUE},#27b5d8)`, border: 0,
                    borderRadius: 9, color: '#fff', fontWeight: 700, padding: '10px 18px',
                    cursor: 'pointer'
                  }}
                  disabled={loading}
                >
                  {loading ? 'Mengatur...' : 'Berikan Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
