import React, { useState, useEffect, useRef, useMemo } from 'react';
import TransactionForm from './TransactionForm';
import TransactionsTable, { getCleanPayee, getRefNo, getDisplayTime } from './TransactionsTable';
import DateHierarchyFilter from './DateHierarchyFilter';
import {
  Smartphone, FileText, UploadCloud, CheckCircle2, AlertCircle,
  RefreshCw, Eye, EyeOff, ShieldCheck, Mail, Key, HelpCircle,
  ChevronDown, ChevronUp, LogOut, Check, ArrowRight, ArrowLeft,
  ExternalLink, Building2, Lock, Sparkles, Clock, Settings, Copy, Download, Trash2,
  Receipt, ChevronLeft, ChevronRight, Calendar, Info, Edit3,
  X, ArrowDownLeft, ArrowUpRight, Wallet, User, Link2, CreditCard, Plus, Search
} from 'lucide-react';
import {
  getBankSyncSettings,
  getBankOverview,
  getBankAccounts,
  addBankAccount,
  deleteBankAccount,
  updateBankSyncSettings,
  uploadStatementPdf,
  syncGmailNow,
  disconnectGmail,
  deleteBankSyncConfig,
  getGoogleAuthUrl,
  connectGoogleAccount,
  isNative
} from '../services/api';

// Supported & Upcoming Indian Banks
const SUPPORTED_BANKS = [
  {
    id: 'tmb',
    name: 'Tamilnad Mercantile Bank',
    shortName: 'TMB Bank',
    active: true,
    tag: 'Supported Now',
    color: '#10b981',
    bgColor: 'rgba(16, 185, 129, 0.12)',
    badgeColor: '#10b981'
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    shortName: 'HDFC Bank',
    active: false,
    tag: 'Feature Engagement',
    color: '#3b82f6',
    bgColor: 'rgba(59, 130, 246, 0.08)',
    badgeColor: '#64748b'
  },
  {
    id: 'sbi',
    name: 'State Bank of India',
    shortName: 'SBI',
    active: false,
    tag: 'Feature Engagement',
    color: '#0284c7',
    bgColor: 'rgba(2, 132, 199, 0.08)',
    badgeColor: '#64748b'
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    shortName: 'ICICI Bank',
    active: false,
    tag: 'Feature Engagement',
    color: '#f97316',
    bgColor: 'rgba(249, 115, 22, 0.08)',
    badgeColor: '#64748b'
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    shortName: 'Axis Bank',
    active: false,
    tag: 'Feature Engagement',
    color: '#ec4899',
    bgColor: 'rgba(236, 72, 153, 0.08)',
    badgeColor: '#64748b'
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    shortName: 'Kotak Bank',
    active: false,
    tag: 'Feature Engagement',
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68, 0.08)',
    badgeColor: '#64748b'
  }
];

const UpiView = ({ refreshAllData, transactions, txLoading, handleDeleteTransaction, currentUser, balances }) => {
  const [mainTab, setMainTab] = useState('auto');
  const [subTab, setSubTab] = useState('add');
  const [bankViewMode, setBankViewMode] = useState('ledger');
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerRowsPerPage, setLedgerRowsPerPage] = useState(8);

  // Wizard state: 1 = Bank Selection, 2 = Credentials & Password
  const [wizardStep, setWizardStep] = useState(() => {
    const saved = localStorage.getItem('tmb_wizard_step');
    return saved ? parseInt(saved, 10) : 1;
  });
  const [selectedBank, setSelectedBank] = useState('tmb');
  const [hoveredBankId, setHoveredBankId] = useState(null);

  const goToStep = (step) => {
    setWizardStep(step);
    localStorage.setItem('tmb_wizard_step', String(step));
  };

  const userCacheKey = currentUser?.email || currentUser?._id || currentUser?.id || 'default';

  // Settings & Connection state (initialized instantly from localStorage cache if available)
  const cachedSettings = useMemo(() => {
    try {
      const saved = localStorage.getItem(`bank_sync_settings_cache_${userCacheKey}`) || localStorage.getItem('bank_sync_settings_cache');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [userCacheKey]);

  const cachedOverview = useMemo(() => {
    try {
      const saved = localStorage.getItem(`bank_overview_cache_${userCacheKey}`) || localStorage.getItem('bank_overview_cache');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [userCacheKey]);

  const [settingsLoading, setSettingsLoading] = useState(() => {
    if (cachedSettings) return false;
    try {
      const u = (currentUser && currentUser.email) ? currentUser : JSON.parse(localStorage.getItem('user') || '{}');
      if (u.bankSyncActive || u.hasPassword || (u.linkedBanks && u.linkedBanks.length > 0)) return false;
    } catch {}
    return true;
  });
  const [hasPassword, setHasPassword] = useState(() => {
    if (cachedSettings) return Boolean(cachedSettings?.hasPassword);
    try {
      const u = (currentUser && currentUser.email) ? currentUser : JSON.parse(localStorage.getItem('user') || '{}');
      return Boolean(u.hasPassword || u.statementPassword);
    } catch {
      return false;
    }
  });
  const [maskedPassword, setMaskedPassword] = useState(() => cachedSettings?.maskedPassword || '');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Google credentials & Bank Email
  const [googleEmail, setGoogleEmail] = useState(() => cachedSettings?.googleEmail || null);
  const [targetBankEmail, setTargetBankEmail] = useState(() => cachedSettings?.googleEmail || currentUser?.email || '');
  const [hasGoogleAuth, setHasGoogleAuth] = useState(() => {
    if (cachedSettings) return Boolean(cachedSettings?.hasGoogleAuth);
    try {
      const u = (currentUser && currentUser.email) ? currentUser : JSON.parse(localStorage.getItem('user') || '{}');
      return Boolean(u.hasGoogleAuth);
    } catch {
      return false;
    }
  });
  const [googleTokenExpired, setGoogleTokenExpired] = useState(() => Boolean(cachedSettings?.googleTokenExpired));
  const [hasGoogleCredentials, setHasGoogleCredentials] = useState(() => Boolean(cachedSettings?.hasGoogleCredentials || cachedSettings?.googleClientId));
  const [googleClientId, setGoogleClientId] = useState(() => cachedSettings?.googleClientId || '');
  const [googleClientSecret, setGoogleClientSecret] = useState('');
  const [showGuide, setShowGuide] = useState(false);

  const handlePasswordChange = (val) => {
    setPasswordInput(val);
  };

  const handleBankEmailChange = (val) => {
    setTargetBankEmail(val);
  };

  const handleClientIdChange = (val) => {
    setGoogleClientId(val);
  };

  const handleClientSecretChange = (val) => {
    setGoogleClientSecret(val);
  };

  // Status & action state
  const [isConfigured, setIsConfigured] = useState(() => {
    if (cachedSettings) {
      return Boolean(cachedSettings?.hasPassword && (cachedSettings?.hasGoogleAuth || cachedSettings?.bankSyncActive || cachedSettings?.googleTokenExpired));
    }
    try {
      const u = (currentUser && currentUser.email) ? currentUser : JSON.parse(localStorage.getItem('user') || '{}');
      if (u.bankSyncActive || u.statementPassword || u.hasPassword || (u.linkedBanks && u.linkedBanks.length > 0)) {
        return true;
      }
    } catch {}
    if (transactions && transactions.some(t => t.source === 'bank_sync' || t.source === 'statement_import')) {
      return true;
    }
    return false;
  });
  const [syncingGmail, setSyncingGmail] = useState(() => {
    return sessionStorage.getItem('is_syncing_gmail') === 'true';
  });
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [savingSetup, setSavingSetup] = useState(false);
  const [showDropzone, setShowDropzone] = useState(false);
  const [alertInfo, setAlertInfo] = useState(null);
  const [lastSyncTime, setLastSyncTime] = useState(() => cachedSettings?.lastBankSyncAt ? new Date(cachedSettings.lastBankSyncAt) : null);
  const [bankOverview, setBankOverview] = useState(() => cachedOverview || null);
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [showDailySummaries, setShowDailySummaries] = useState(true);

  // Consent & Success Animation States
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  const fileInputRef = useRef(null);
  const hasAutoSyncedRef = useRef(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 768 : false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Selected daily statement for Option 2 centered dialog inspection
  const [selectedStatement, setSelectedStatement] = useState(null);

  // Multi-account state (Combined vs Single Account filter + Add Account modal)
  const [bankAccounts, setBankAccounts] = useState(() => cachedOverview?.accounts || []);
  const [selectedAccountFilter, setSelectedAccountFilter] = useState('all'); // 'all' (Combined) or last4 string
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [newAccLast4, setNewAccLast4] = useState('');
  const [newAccPassword, setNewAccPassword] = useState('');
  const [newAccNickname, setNewAccNickname] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [addAccountError, setAddAccountError] = useState('');

  useEffect(() => {
    if (Array.isArray(bankOverview?.accounts) && bankOverview.accounts.length > 0) {
      setBankAccounts(bankOverview.accounts);
    }
  }, [bankOverview?.accounts]);

  const refreshBankAccounts = async () => {
    try {
      const res = await getBankAccounts();
      if (Array.isArray(res.data?.accounts)) {
        setBankAccounts(res.data.accounts);
      }
    } catch {}
  };

  useEffect(() => {
    if (isConfigured) {
      refreshBankAccounts();
    }
  }, [isConfigured]);

  const handleSaveNewAccount = async (e) => {
    e.preventDefault();
    setAddAccountError('');
    const cleanLast4 = newAccLast4.replace(/\D/g, '').slice(-4);
    if (cleanLast4.length !== 4) {
      setAddAccountError('Please enter the exact last 4 digits of your TMB account.');
      return;
    }
    if (!newAccPassword.trim()) {
      setAddAccountError('Statement PDF password is required.');
      return;
    }
    setSavingAccount(true);
    try {
      const res = await addBankAccount({
        bank: 'TMB Bank',
        last4: cleanLast4,
        statementPassword: newAccPassword.trim(),
        nickname: newAccNickname.trim() || undefined
      });
      await refreshBankAccounts();
      const ovRes = await getBankOverview(selectedAccountFilter);
      if (ovRes.data) setBankOverview(ovRes.data);
      setShowAddAccountModal(false);
      setNewAccLast4('');
      setNewAccPassword('');
      setNewAccNickname('');
      setAlertInfo({
        type: 'success',
        message: res.data?.message || `Added TMB account ••••${cleanLast4}! Syncing statements...`
      });
      handleSyncGmailNow({ fullSync: false });
    } catch (err) {
      setAddAccountError(err.response?.data?.message || 'Failed to add bank account.');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleRemoveAccount = async (last4) => {
    try {
      await deleteBankAccount(last4);
      if (selectedAccountFilter === last4) setSelectedAccountFilter('all');
      await refreshBankAccounts();
      const ovRes = await getBankOverview('all');
      if (ovRes.data) setBankOverview(ovRes.data);
      refreshAllData();
    } catch (err) {
      setAddAccountError(err.response?.data?.message || 'Failed to remove account.');
    }
  };

  // Dismiss modal dialog on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedStatement(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Hardware back button interception for open modals and drop panels
  useEffect(() => {
    const handleBack = (e) => {
      if (selectedStatement) {
        e.preventDefault();
        setSelectedStatement(null);
      } else if (showConsentModal) {
        e.preventDefault();
        setShowConsentModal(false);
      } else if (showBankDetails) {
        e.preventDefault();
        setShowBankDetails(false);
      } else if (showDropzone) {
        e.preventDefault();
        setShowDropzone(false);
      } else if (showGuide) {
        e.preventDefault();
        setShowGuide(false);
      }
    };
    window.addEventListener('hardwareBackPress', handleBack);
    return () => window.removeEventListener('hardwareBackPress', handleBack);
  }, [selectedStatement, showConsentModal, showBankDetails, showDropzone, showGuide]);

  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleDownloadGuidePdf = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to open the PDF printable guide.');
      return;
    }
    const originUrl = window.location.origin;
    const redirectUrl = `${window.location.origin}/google-callback`;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Google Cloud OAuth & Bank Sync Setup Guide - Cash & UPI Tracker</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              color: #1e293b;
              line-height: 1.6;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            h1 {
              color: #0f172a;
              border-bottom: 3px solid #6366f1;
              padding-bottom: 12px;
              font-size: 24px;
              margin-bottom: 6px;
            }
            .subtitle {
              color: #64748b;
              font-size: 14px;
              margin-bottom: 24px;
            }
            .step-card {
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 10px;
              padding: 16px 20px;
              margin-bottom: 16px;
              page-break-inside: avoid;
            }
            .step-title {
              font-size: 15px;
              font-weight: 700;
              color: #0f172a;
              margin-bottom: 8px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .badge {
              background: #6366f1;
              color: white;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 11px;
              font-weight: bold;
            }
            code {
              background: #e2e8f0;
              padding: 2px 6px;
              border-radius: 4px;
              font-family: monospace;
              color: #0f172a;
              font-size: 13px;
              font-weight: 600;
            }
            .url-box {
              background: #0f172a;
              color: #38bdf8;
              padding: 10px 14px;
              border-radius: 6px;
              font-family: monospace;
              font-size: 13px;
              margin: 6px 0;
              word-break: break-all;
            }
            .tip-box {
              background: #ecfdf5;
              border: 1px solid #a7f3d0;
              border-radius: 8px;
              padding: 14px 18px;
              color: #065f46;
              margin-top: 20px;
              font-size: 13px;
            }
            @media print {
              body { padding: 15px; }
            }
          </style>
        </head>
        <body>
          <h1>Google Cloud OAuth & Bank Sync Setup Guide</h1>
          <div class="subtitle">Cash & UPI Tracker • Step-by-Step Configuration</div>

          <div class="step-card">
            <div class="step-title"><span class="badge">Step 1</span> App Information (Google Auth Platform)</div>
            <p>In <strong>Google Cloud Console → Google Auth Platform → Overview / Branding</strong>:</p>
            <ul>
              <li><strong>App name:</strong> <code>Cash & UPI Tracker</code></li>
              <li><strong>User support email:</strong> Select your personal email address</li>
              <li>Click <strong>Next</strong></li>
            </ul>
          </div>

          <div class="step-card">
            <div class="step-title"><span class="badge">Step 2</span> Audience & Test Users</div>
            <ul>
              <li>Under <strong>User type</strong>, select: <strong>External</strong></li>
              <li>Under <strong>Test users</strong> (or Audience tab): Click <strong>+ ADD USERS</strong> and enter your Gmail address (<code>lourdurajsebastin350@gmail.com</code>). <em>(Or click 'Publish App' to allow any account).</em></li>
              <li>Click <strong>Next / Save</strong></li>
            </ul>
          </div>

          <div class="step-card">
            <div class="step-title"><span class="badge">Step 3</span> Contact Information</div>
            <ul>
              <li><strong>Developer contact email:</strong> Enter your email address</li>
              <li>Click <strong>Next</strong>, then review and click <strong>Create / Finish</strong></li>
            </ul>
          </div>

          <div class="step-card">
            <div class="step-title"><span class="badge">Step 4</span> Enable Gmail API</div>
            <ul>
              <li>In top search bar, type <strong>Gmail API</strong> (or APIs & Services → Library)</li>
              <li>Click on <strong>Gmail API</strong> and click the blue <strong>ENABLE</strong> button</li>
            </ul>
          </div>

          <div class="step-card">
            <div class="step-title"><span class="badge">Step 5</span> Create OAuth Web Client Credentials</div>
            <p>Go to <strong>Clients (Credentials) → + Create Credentials → OAuth client ID</strong>:</p>
            <ul>
              <li><strong>Application type:</strong> Select <strong>Web application</strong></li>
              <li><strong>Name:</strong> <code>Cash UPI Web App</code></li>
            </ul>
            
            <p><strong>Authorized JavaScript origins:</strong></p>
            <div class="url-box">${originUrl}</div>

            <p><strong>Authorized redirect URIs:</strong></p>
            <div class="url-box">${redirectUrl}</div>

            <p>Click <strong>Create</strong>. Copy your <strong>Client ID</strong> and <strong>Client Secret</strong> into the Cash & UPI Tracker app.</p>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 300);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Fetch bank sync settings on mount
  const fetchSettings = async () => {
    try {
      if (!cachedSettings) {
        setSettingsLoading(true);
      }
      const res = await getBankSyncSettings();
      const data = res.data;
      
      try {
        localStorage.setItem(`bank_sync_settings_cache_${userCacheKey}`, JSON.stringify(data));
        localStorage.setItem('bank_sync_settings_cache', JSON.stringify(data));
      } catch {}

      const pwdActive = Boolean(data.hasPassword);
      setHasPassword(pwdActive);
      setMaskedPassword(data.maskedPassword || '');
      
      const email = data.googleEmail || null;
      setGoogleEmail(email);
      setTargetBankEmail(data.googleEmail || currentUser?.email || '');

      if (data.googleClientId) {
        setGoogleClientId(data.googleClientId);
      }

      const credsActive = Boolean(data.hasGoogleCredentials || data.googleClientId);
      setHasGoogleCredentials(credsActive);

      const authActive = Boolean(data.hasGoogleAuth);
      setHasGoogleAuth(authActive);
      const tokenExpired = Boolean(data.googleTokenExpired);
      setGoogleTokenExpired(tokenExpired);

      if (data.lastBankSyncAt) {
        setLastSyncTime(new Date(data.lastBankSyncAt));
      } else {
        setLastSyncTime(null);
      }

      // Check if user is genuinely configured in DB (password saved and Google auth, active sync, or token expired awaiting re-auth)
      const userConfigured = Boolean(data.hasPassword && (data.hasGoogleAuth || data.bankSyncActive || data.googleTokenExpired));

      if (userConfigured) {
        setIsConfigured(true);

        // Fetch dynamic Customer & Branch details and Daily Statement summaries
        getBankOverview()
          .then(ovRes => {
            if (ovRes.data && (ovRes.data.accountNo || (Array.isArray(ovRes.data.dailySummaries) && ovRes.data.dailySummaries.length > 0))) {
              setBankOverview(ovRes.data);
              try {
                localStorage.setItem(`bank_overview_cache_${userCacheKey}`, JSON.stringify(ovRes.data));
                localStorage.setItem('bank_overview_cache', JSON.stringify(ovRes.data));
              } catch {}
            }
          })
          .catch(() => {});

        // Silent check for newly arrived statements on load (run once per 1 min session)
        const lastSessionSync = sessionStorage.getItem('last_auto_sync_session');
        const nowMs = Date.now();
        const shouldAutoSync = !lastSessionSync || (nowMs - Number(lastSessionSync) > 60 * 1000);

        if (data.hasGoogleAuth && !tokenExpired && data.hasPassword && shouldAutoSync) {
          sessionStorage.setItem('last_auto_sync_session', String(nowMs));
          const isInitialFullSync = !data.lastBankSyncAt;
          setSyncingGmail(true);
          syncGmailNow({ fullSync: isInitialFullSync })
            .then(syncRes => {
              if ((syncRes.data?.statementsProcessed || 0) > 0 || (syncRes.data?.addedCount || 0) > 0) {
                const now = new Date();
                setLastSyncTime(now);
                refreshAllData();
                getBankOverview()
                  .then(ovRes => {
                    if (ovRes.data && (ovRes.data.accountNo || (Array.isArray(ovRes.data.dailySummaries) && ovRes.data.dailySummaries.length > 0))) {
                      setBankOverview(ovRes.data);
                      try {
                        localStorage.setItem(`bank_overview_cache_${userCacheKey}`, JSON.stringify(ovRes.data));
                        localStorage.setItem('bank_overview_cache', JSON.stringify(ovRes.data));
                      } catch {}
                    }
                  })
                  .catch(() => {});
              }
            })
            .catch((syncErr) => {
              const isAuthIssue =
                syncErr.response?.data?.code === 'GMAIL_TOKEN_EXPIRED' ||
                syncErr.response?.data?.code === 'NOT_CONNECTED' ||
                syncErr.response?.data?.message?.toLowerCase().includes('expired') ||
                syncErr.response?.data?.message?.toLowerCase().includes('not connected') ||
                syncErr.response?.data?.message?.toLowerCase().includes('invalid_grant');

              if (isAuthIssue) {
                setGoogleTokenExpired(true);
                setHasGoogleAuth(false);
                try {
                  const currentCache = JSON.parse(localStorage.getItem('bank_sync_settings_cache') || '{}');
                  currentCache.hasGoogleAuth = false;
                  currentCache.googleTokenExpired = true;
                  localStorage.setItem('bank_sync_settings_cache', JSON.stringify(currentCache));
                  localStorage.setItem(`bank_sync_settings_cache_${userCacheKey}`, JSON.stringify(currentCache));
                } catch {}
              }
            })
            .finally(() => {
              setSyncingGmail(false);
            });
        }
      } else {
        // Only clear state if user genuinely has no password, no sync, and no credentials
        if (!data.hasPassword && !data.hasGoogleCredentials && !data.googleClientId && !data.googleTokenExpired) {
          setIsConfigured(false);
          setBankOverview(null);
          setLastSyncTime(null);
          setMaskedPassword('');
          setWizardStep(1);
          try {
            localStorage.removeItem('bank_sync_settings_cache');
            localStorage.removeItem('bank_overview_cache');
          } catch {}
        }
      }
    } catch (err) {
      console.error('Failed to load bank sync settings:', err);
    } finally {
      setSettingsLoading(false);
    }
  };

  useEffect(() => {
    // Check if returning from Google OAuth redirect (?code=...)
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      const redirectUri = window.location.origin + '/google-callback';
      window.history.replaceState({}, document.title, window.location.pathname.replace(/\/google-callback.*/, '/') || '/');
      connectGoogleAccount({ code, redirectUri })
        .then(async res => {
          setHasGoogleAuth(true);
          setGoogleTokenExpired(false);
          if (res.data?.email) {
            setGoogleEmail(res.data.email);
          }
          setIsConfigured(true);
          
          setAlertInfo({
            type: 'success',
            message: `🎉 Google account connected! Scanning your inbox for all past & current statements...`
          });

          // Trigger full inbox historical sync immediately
          try {
            setSyncingGmail(true);
            const syncRes = await syncGmailNow({ fullSync: true });
            const count = syncRes.data?.statementsProcessed || 0;
            const added = syncRes.data?.addedCount || 0;
            setAlertInfo({
              type: 'success',
              message: `🎉 Auto-Sync Active! Synced ${count} statement(s) from your inbox (+${added} transactions). Tomorrow's statements will sync automatically!`
            });
            const now = new Date();
            setLastSyncTime(now);
            refreshAllData();
          } catch (syncErr) {
            console.warn('Initial sync warning:', syncErr.message);
          } finally {
            setSyncingGmail(false);
          }
          fetchSettings();
        })
        .catch(err => {
          setAlertInfo({
            type: 'error',
            message: err.response?.data?.message || 'Failed to complete Google authorization.'
          });
          fetchSettings();
        });
    } else {
      fetchSettings();
    }
  }, [currentUser?.id]);

  useEffect(() => {
    const handleSyncUpdated = () => {
      fetchSettings();
    };
    const handleSyncStatus = () => {
      setSyncingGmail(sessionStorage.getItem('is_syncing_gmail') === 'true');
    };
    window.addEventListener('bank_sync_updated', handleSyncUpdated);
    window.addEventListener('bank_sync_status_changed', handleSyncStatus);
    return () => {
      window.removeEventListener('bank_sync_updated', handleSyncUpdated);
      window.removeEventListener('bank_sync_status_changed', handleSyncStatus);
    };
  }, []);

  // Step 2: Open Secure Consent Modal before connecting
  const handleInitiateConnect = (e) => {
    e?.preventDefault();
    if (!passwordInput.trim() && !hasPassword) {
      setAlertInfo({ type: 'error', message: 'Statement opening password is required before connecting.' });
      return;
    }
    setAlertInfo(null);
    setConsentAgreed(false);
    setShowConsentModal(true);
  };

  // Step 2 Confirmed: User ticks checkbox and clicks Authorize & Continue with Google
  const handleConfirmAuthorization = async () => {
    setSavingSetup(true);
    setAlertInfo(null);
    try {
      const payload = {};
      if (passwordInput.trim()) payload.statementPassword = passwordInput.trim();
      if (googleClientId.trim()) payload.googleClientId = googleClientId.trim();
      if (googleClientSecret.trim()) payload.googleClientSecret = googleClientSecret.trim();
      if (targetBankEmail.trim()) payload.googleEmail = targetBankEmail.trim();
      payload.bankSyncActive = true;

      await updateBankSyncSettings(payload);

      setHasPassword(true);
      if (passwordInput.trim()) {
        setMaskedPassword('••••' + passwordInput.trim().slice(-4));
      }

      // Close modal and redirect directly to Google OAuth
      setShowConsentModal(false);
      const redirectUri = isNative
        ? 'https://cash-upi-backend.onrender.com/api/bank-sync/google-callback'
        : (window.location.origin + '/google-callback');
      const res = await getGoogleAuthUrl({ redirectUri });
      if (res.data?.authUrl) {
        window.location.href = res.data.authUrl;
      } else {
        setAlertInfo({
          type: 'error',
          message: 'Could not obtain Google authentication URL. Please try again.'
        });
      }

    } catch (err) {
      setAlertInfo({
        type: 'error',
        message: err.response?.data?.message || 'Failed to initialize Google authorization.'
      });
      setShowConsentModal(false);
    } finally {
      setSavingSetup(false);
    }
  };

  // Trigger Google OAuth connection
  const handleConnectGmail = async () => {
    try {
      setAlertInfo(null);
      const redirectUri = isNative
        ? 'https://cash-upi-backend.onrender.com/api/bank-sync/google-callback'
        : (window.location.origin + '/google-callback');
      const loginHint = googleEmail || targetBankEmail || currentUser?.email;
      const res = await getGoogleAuthUrl({ redirectUri, loginHint });
      if (res.data?.authUrl) {
        window.location.href = res.data.authUrl;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Please enter and save your Google Client ID & Secret below first.';
      setAlertInfo({ type: 'error', message: msg });
      setShowGuide(true);
    }
  };

  // Disconnect Google account
  const handleDisconnectGmail = async () => {
    if (!window.confirm('Disconnect your Gmail account from bank auto-sync?')) return;
    try {
      await disconnectGmail();
      setGoogleEmail(null);
      setHasGoogleAuth(false);
      localStorage.removeItem('bank_sync_configured');
      localStorage.removeItem('bank_has_google_auth');
      localStorage.removeItem('bank_google_email');
      localStorage.removeItem('bank_has_credentials');
      localStorage.removeItem('bank_overview_cache');
      localStorage.removeItem('bank_last_sync_time');
      setIsConfigured(false);
      window.dispatchEvent(new Event('bank_sync_updated'));
      setAlertInfo({ type: 'success', message: 'Gmail disconnected.' });
    } catch (err) {
      setAlertInfo({ type: 'error', message: 'Failed to disconnect.' });
    }
  };

  // Sync Gmail Now (user-triggered or automated)
  const handleSyncGmailNow = async (options = {}) => {
    if (!hasPassword) {
      setAlertInfo({ type: 'error', message: 'Statement password is required to decrypt statements.' });
      return;
    }
    if (!hasGoogleAuth || googleTokenExpired) {
      handleConnectGmail();
      return;
    }

    setSyncingGmail(true);
    setAlertInfo(null);
    // 90-second fallback timer so long cold-start syncs can finish & refresh data
    const safetyTimer = setTimeout(() => {
      setSyncingGmail(false);
      refreshAllData();
      getBankOverview().then(ovRes => { if (ovRes.data) setBankOverview(ovRes.data); }).catch(() => {});
    }, 90000);

    try {
      const res = await syncGmailNow(options);
      const processed = res.data?.statementsProcessed || 0;
      const added = res.data?.addedCount || 0;
      const skipped = res.data?.skippedCount || 0;
      const enriched = res.data?.enrichedCount || 0;

      if (processed > 0 || added > 0 || enriched > 0) {
        const now = new Date();
        setLastSyncTime(now);
        localStorage.setItem('bank_last_sync_time', now.toISOString());
        refreshAllData();
        getBankOverview()
          .then(ovRes => {
            if (ovRes.data) {
              setBankOverview(ovRes.data);
              try {
                localStorage.setItem('bank_overview_cache', JSON.stringify(ovRes.data));
              } catch (e) {}
            }
          })
          .catch(() => {});
        setAlertInfo({
          type: 'success',
          message: enriched > 0 && added === 0
            ? `✅ AI updated ${enriched} transaction(s) with descriptions & categories!`
            : `✅ Sync complete! Processed ${processed} statement(s), added ${added} new transactions (${skipped} duplicates skipped).`
        });
      } else {
        const now = new Date();
        setLastSyncTime(now);
        setAlertInfo({
          type: 'success',
          message: res.data?.message || 'All bank statements are up to date! Waiting for the next daily statement from your bank.'
        });
      }
    } catch (err) {
      console.log('Sync check error:', err.message);
      const isAuthIssue =
        err.response?.data?.code === 'GMAIL_TOKEN_EXPIRED' ||
        err.response?.data?.code === 'NOT_CONNECTED' ||
        err.response?.data?.message?.toLowerCase().includes('expired') ||
        err.response?.data?.message?.toLowerCase().includes('not connected') ||
        err.response?.data?.message?.toLowerCase().includes('invalid_grant') ||
        err.message?.toLowerCase().includes('invalid_grant');

      if (isAuthIssue) {
        setGoogleTokenExpired(true);
        setHasGoogleAuth(false);
        try {
          const currentCache = JSON.parse(localStorage.getItem('bank_sync_settings_cache') || '{}');
          currentCache.hasGoogleAuth = false;
          currentCache.googleTokenExpired = true;
          localStorage.setItem('bank_sync_settings_cache', JSON.stringify(currentCache));
          localStorage.setItem(`bank_sync_settings_cache_${userCacheKey}`, JSON.stringify(currentCache));
        } catch {}
        setAlertInfo({
          type: 'error',
          actionText: 'Re-link Gmail Now',
          onAction: handleConnectGmail,
          message: '⚠️ Google authorization has expired (Google limits test app tokens to 7 days). Click "Re-link Gmail Now" to restore sync, and set your Google Cloud App to "Production" for permanent sync.'
        });
      } else {
        setAlertInfo({
          type: 'error',
          message: err.response?.data?.message || 'Failed to sync with Gmail. Please try again.'
        });
      }
    } finally {
      clearTimeout(safetyTimer);
      setSyncingGmail(false);
    }
  };

  // Handle PDF file selection or drag & drop
  const handleFileDrop = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setAlertInfo({ type: 'error', message: 'Please select a valid PDF file (.pdf).' });
      return;
    }

    if (!hasPassword && !passwordInput.trim()) {
      setAlertInfo({
        type: 'error',
        message: '⚠️ Statement password is required! Complete setup to unlock this PDF.'
      });
      return;
    }

    const formData = new FormData();
    formData.append('statementPdf', file);
    if (passwordInput.trim()) {
      formData.append('password', passwordInput.trim());
    }

    setUploadingPdf(true);
    setAlertInfo(null);
    try {
      const res = await uploadStatementPdf(formData);
      setAlertInfo({
        type: 'success',
        message: `✅ Success! ${res.data.message || 'Statement parsed and transactions synced.'}`
      });
      const now = new Date();
      setLastSyncTime(now);
      localStorage.setItem('bank_last_sync_time', now.toISOString());
      setHasPassword(true);
      setIsConfigured(true);
      localStorage.setItem('bank_sync_configured', 'true');
      setShowDropzone(false);
      window.dispatchEvent(new Event('bank_sync_updated'));
      if (passwordInput.trim()) {
        setMaskedPassword('••••' + passwordInput.trim().slice(-4));
        setPasswordInput('');
      }
      refreshAllData();
      getBankOverview()
        .then(ovRes => {
          if (ovRes.data) {
            setBankOverview(ovRes.data);
            try {
              localStorage.setItem('bank_overview_cache', JSON.stringify(ovRes.data));
            } catch (e) {}
          }
        })
        .catch(() => {});
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'INCORRECT_PASSWORD') {
        setAlertInfo({
          type: 'error',
          message: '❌ Incorrect PDF Password! Could not unlock statement. Please check the "About Your Password" section in your bank email.'
        });
      } else {
        setAlertInfo({
          type: 'error',
          message: data?.message || 'Failed to parse the PDF statement.'
        });
      }
    } finally {
      setUploadingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const autoTransactions = useMemo(() => {
    return transactions
      .filter(tx => {
        if (tx.wallet !== 'UPI' || tx.entryMode !== 'auto') return false;
        if (selectedAccountFilter !== 'all') {
          return Boolean(tx.accountNo && tx.accountNo.endsWith(selectedAccountFilter));
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        const timeA = new Date(a.date || a.txnDate).getTime();
        const timeB = new Date(b.date || b.txnDate).getTime();
        if (timeB !== timeA) return timeB - timeA;
        const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return createdB - createdA;
      });
  }, [transactions, selectedAccountFilter]);

  const upiTransactions = useMemo(() => {
    return transactions
      .filter(tx => {
        if (tx.wallet !== 'UPI') return false;
        if (selectedAccountFilter !== 'all') {
          return Boolean(tx.accountNo && tx.accountNo.endsWith(selectedAccountFilter));
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        const timeA = new Date(a.date || a.txnDate).getTime();
        const timeB = new Date(b.date || b.txnDate).getTime();
        if (timeB !== timeA) return timeB - timeA;
        const createdA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const createdB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return createdB - createdA;
      });
  }, [transactions, selectedAccountFilter]);

  // Local time helpers to ensure dates match the user's browser timezone (IST) and avoid UTC midnight day-shifts
  const getLocalDateKey = (dInput) => {
    if (!dInput) return '';
    const d = new Date(dInput);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getLocalMonthKey = (dInput) => {
    if (!dInput) return '';
    const d = new Date(dInput);
    if (isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  };

  const today = new Date();
  const todayLocalDateStr = getLocalDateKey(today);
  const currentLocalMonthStr = getLocalMonthKey(today);
  const currentLocalYearStr = today.getFullYear().toString();

  // Compute the live true closing balance (combined across all accounts or for the selected account)
  const effectiveLiveBalance = useMemo(() => {
    if (selectedAccountFilter !== 'all') {
      const matchedAcc = (bankAccounts || []).find(a => a.last4 === selectedAccountFilter);
      if (matchedAcc && matchedAcc.latestClosingBalance !== null && matchedAcc.latestClosingBalance !== undefined && !isNaN(matchedAcc.latestClosingBalance)) {
        return Number(matchedAcc.latestClosingBalance);
      }
      if (autoTransactions && autoTransactions.length > 0) {
        const newestWithBal = autoTransactions.find(t => t.balance !== null && t.balance !== undefined && !isNaN(t.balance));
        if (newestWithBal) return Number(newestWithBal.balance);
      }
      return 0;
    }

    if (bankOverview?.combinedClosingBalance !== null && bankOverview?.combinedClosingBalance !== undefined && !isNaN(bankOverview.combinedClosingBalance)) {
      return Number(bankOverview.combinedClosingBalance);
    }
    // 1. Live wallet balance passed down from App
    if (balances?.upi !== undefined && balances?.upi !== null && !isNaN(balances.upi) && Number(balances.upi) > 0) {
      return Number(balances.upi);
    }
    // 2. Newest auto bank transaction balance
    if (autoTransactions && autoTransactions.length > 0) {
      const newestWithBal = autoTransactions.find(t => t.balance !== null && t.balance !== undefined && !isNaN(t.balance));
      if (newestWithBal) {
        return Number(newestWithBal.balance);
      }
    }
    // 3. Newest daily summary in bankOverview
    if (bankOverview?.dailySummaries && bankOverview.dailySummaries.length > 0) {
      const topClosing = bankOverview.dailySummaries[0]?.closingBalance;
      if (topClosing !== null && topClosing !== undefined && !isNaN(topClosing)) {
        return Number(topClosing);
      }
    }
    // 4. Fallback to latestClosingBalance or balances.upi
    if (bankOverview?.latestClosingBalance !== null && bankOverview?.latestClosingBalance !== undefined && !isNaN(bankOverview.latestClosingBalance)) {
      return Number(bankOverview.latestClosingBalance);
    }
    return Number(balances?.upi || 0);
  }, [balances?.upi, autoTransactions, bankOverview, bankAccounts, selectedAccountFilter]);

  // Keep bankOverview in sync with the true live balance so cached copy is never stale
  useEffect(() => {
    if (selectedAccountFilter === 'all' && effectiveLiveBalance > 0 && bankOverview && bankOverview.latestClosingBalance !== effectiveLiveBalance) {
      const updated = { ...bankOverview, latestClosingBalance: effectiveLiveBalance };
      setBankOverview(updated);
      try {
        localStorage.setItem(`bank_overview_cache_${userCacheKey}`, JSON.stringify(updated));
        localStorage.setItem('bank_overview_cache', JSON.stringify(updated));
      } catch {}
    }
  }, [effectiveLiveBalance, bankOverview, userCacheKey]);

  // Top Table (Daily Statement Ledger) Filter State
  const [ledgerFilterType, setLedgerFilterType] = useState('all');
  const [ledgerFilterValue, setLedgerFilterValue] = useState('');
  const [userChangedLedgerMonth, setUserChangedLedgerMonth] = useState(false);

  // Bottom Table (Auto Bank & UPI Transactions) Filter State
  const [txFilterType, setTxFilterType] = useState('all');
  const [txFilterValue, setTxFilterValue] = useState('');
  const [txDirectionFilter, setTxDirectionFilter] = useState('all'); // 'all', 'debit', 'credit'
  const [txSearchQuery, setTxSearchQuery] = useState('');
  const [userChangedTxMonth, setUserChangedTxMonth] = useState(false);

  const isNoticeDismissed = useMemo(() => {
    try {
      const userDismissed = localStorage.getItem(`bank_initial_sync_dismissed_${userCacheKey}`);
      const globalDismissed = localStorage.getItem('bank_initial_sync_dismissed');
      return userDismissed === 'true' || globalDismissed === 'true';
    } catch {
      return false;
    }
  }, [userCacheKey]);

  const [showInitialNotice, setShowInitialNotice] = useState(() => !isNoticeDismissed);

  useEffect(() => {
    if (isNoticeDismissed) {
      setShowInitialNotice(false);
    }
  }, [isNoticeDismissed]);

  const handleDismissNotice = () => {
    setShowInitialNotice(false);
    try {
      localStorage.setItem(`bank_initial_sync_dismissed_${userCacheKey}`, 'true');
      localStorage.setItem('bank_initial_sync_dismissed', 'true');
    } catch {}
  };

  const handleLedgerFilterTypeChange = (newType) => {
    setLedgerFilterType(newType);
    if (newType === 'day') setLedgerFilterValue(todayLocalDateStr);
    else if (newType === 'month') setLedgerFilterValue(latestMonthWithData || currentLocalMonthStr);
    else if (newType === 'year') setLedgerFilterValue(currentLocalYearStr);
    else setLedgerFilterValue('');
  };

  const handleTxFilterTypeChange = (newType) => {
    setTxFilterType(newType);
    if (newType === 'day') setTxFilterValue(todayLocalDateStr);
    else if (newType === 'month') setTxFilterValue(latestMonthWithData || currentLocalMonthStr);
    else if (newType === 'year') setTxFilterValue(currentLocalYearStr);
    else setTxFilterValue('');
  };

  // Helper to parse statementDate / period into standardized components (DD, MM, YYYY)
  const parseSummaryDateParts = (s) => {
    if (!s) return null;
    const str = s.statementDate || (s.period ? s.period.split(' to ')[0] : '') || '';
    // DD-MM-YYYY or DD/MM/YYYY
    const dmy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (dmy) {
      const d = dmy[1].padStart(2, '0');
      const m = dmy[2].padStart(2, '0');
      const y = dmy[3];
      return { day: d, month: m, year: y, dmyStr: `${d}-${m}-${y}`, ymdStr: `${y}-${m}-${d}` };
    }
    // YYYY-MM-DD or YYYY/MM/DD
    const ymd = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (ymd) {
      const y = ymd[1];
      const m = ymd[2].padStart(2, '0');
      const d = ymd[3].padStart(2, '0');
      return { day: d, month: m, year: y, dmyStr: `${d}-${m}-${y}`, ymdStr: `${y}-${m}-${d}` };
    }
    return null;
  };

  // Helper to extract DD-MM-YYYY string from a transaction date (respecting local/IST timezone for ISO timestamps)
  const parseTxDateParts = (t) => {
    if (!t) return null;
    const raw = t.date || t.txnDate;
    if (!raw) return null;
    const str = String(raw).trim();
    const mDmy = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (mDmy) {
      return `${mDmy[1].padStart(2, '0')}-${mDmy[2].padStart(2, '0')}-${mDmy[3]}`;
    }
    const mYmd = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (mYmd) {
      return `${mYmd[3].padStart(2, '0')}-${mYmd[2].padStart(2, '0')}-${mYmd[1]}`;
    }
    const d = new Date(raw);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = String(d.getFullYear());
      return `${day}-${month}-${year}`;
    }
    return null;
  };

  // Filtered transactions for the currently clicked statement row (Option 2 dialog)
  const selectedStatementTxns = useMemo(() => {
    if (!selectedStatement) return [];
    const parts = parseSummaryDateParts(selectedStatement);
    if (!parts) return [];
    const all = transactions || upiTransactions || [];
    return all.filter(t => {
      if (t.wallet && t.wallet !== 'UPI' && t.source !== 'bank_sync' && t.source !== 'statement_import') {
        return false;
      }
      return parseTxDateParts(t) === parts.dmyStr;
    });
  }, [selectedStatement, transactions, upiTransactions]);

  // Comprehensive Daily Summaries: merges bank overview dailySummaries with transactions so no day is ever omitted
  const effectiveDailySummaries = useMemo(() => {
    const rawList = Array.isArray(bankOverview?.dailySummaries) ? [...bankOverview.dailySummaries] : [];
    const list = selectedAccountFilter === 'all'
      ? rawList
      : rawList.filter(s => !s.accountLast4 || s.accountLast4 === selectedAccountFilter);
    const dateSet = new Set();
    list.forEach(s => {
      const p = parseSummaryDateParts(s);
      if (p) dateSet.add(p.dmyStr);
    });

    // If transactions exist for days not present in dailySummaries, synthesize summaries from transactions
    if (Array.isArray(upiTransactions) && upiTransactions.length > 0) {
      const dayMap = new Map();
      upiTransactions.forEach(t => {
        const rawDate = t.date || t.txnDate;
        if (!rawDate) return;
        const d = new Date(rawDate);
        if (isNaN(d.getTime())) return;
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = String(d.getFullYear());
        const dmy = `${day}-${month}-${year}`;

        if (!dateSet.has(dmy)) {
          if (!dayMap.has(dmy)) {
            dayMap.set(dmy, {
              dateStr: dmy,
              deposits: 0,
              withdrawals: 0,
              txnCount: 0,
              balance: null
            });
          }
          const group = dayMap.get(dmy);
          group.txnCount += 1;
          const amt = Number(t.amount || 0);
          if (t.type === 'credit' || t.type === 'DEPOSIT') {
            group.deposits += amt;
          } else {
            group.withdrawals += amt;
          }
          if (t.balance !== null && t.balance !== undefined && !isNaN(t.balance)) {
            group.balance = Number(t.balance);
          }
        }
      });

      dayMap.forEach(group => {
        const closing = group.balance !== null ? group.balance : 0;
        const opening = closing - group.deposits + group.withdrawals;
        list.push({
          statementDate: group.dateStr,
          period: `${group.dateStr} to ${group.dateStr}`,
          openingBalance: Math.round(opening * 100) / 100,
          totalDeposits: Math.round(group.deposits * 100) / 100,
          totalWithdrawals: Math.round(group.withdrawals * 100) / 100,
          closingBalance: Math.round(closing * 100) / 100,
          txnCount: group.txnCount,
          updatedAt: new Date().toISOString()
        });
        dateSet.add(group.dateStr);
      });
    }

    // Sort descending (newest first)
    list.sort((a, b) => {
      const pA = parseSummaryDateParts(a);
      const pB = parseSummaryDateParts(b);
      const timeA = pA ? new Date(parseInt(pA.year, 10), parseInt(pA.month, 10) - 1, parseInt(pA.day, 10)).getTime() : 0;
      const timeB = pB ? new Date(parseInt(pB.year, 10), parseInt(pB.month, 10) - 1, parseInt(pB.day, 10)).getTime() : 0;
      return timeB - timeA;
    });

    return list;
  }, [bankOverview?.dailySummaries, upiTransactions]);

  const availableMonths = useMemo(() => {
    const monthsMap = new Map();

    // Ensure current calendar month is always present as an available option
    if (currentLocalMonthStr) {
      const [y, m] = currentLocalMonthStr.split('-');
      const sampleDate = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
      const label = sampleDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      monthsMap.set(currentLocalMonthStr, { key: currentLocalMonthStr, label });
    }

    effectiveDailySummaries.forEach(s => {
      const p = parseSummaryDateParts(s);
      if (p) {
        const monthKey = `${p.year}-${p.month}`;
        if (!monthsMap.has(monthKey)) {
          const sampleDate = new Date(parseInt(p.year, 10), parseInt(p.month, 10) - 1, 1);
          const label = sampleDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          monthsMap.set(monthKey, { key: monthKey, label });
        }
      }
    });
    upiTransactions.forEach(tx => {
      const monthKey = getLocalMonthKey(tx.date || tx.txnDate);
      if (monthKey && !monthsMap.has(monthKey)) {
        const [y, m] = monthKey.split('-');
        const sampleDate = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
        const label = sampleDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        monthsMap.set(monthKey, { key: monthKey, label });
      }
    });
    return Array.from(monthsMap.values()).sort((a, b) => b.key.localeCompare(a.key));
  }, [upiTransactions, effectiveDailySummaries, currentLocalMonthStr]);

  // Compute the newest month that actually holds statement summaries or transactions
  const latestMonthWithData = useMemo(() => {
    // 1. If current calendar month has data, use it
    const hasCurrentLedger = effectiveDailySummaries.some(s => {
      const p = parseSummaryDateParts(s);
      return p && p.year === currentLocalMonthStr.split('-')[0] && p.month === currentLocalMonthStr.split('-')[1];
    });
    const hasCurrentTx = upiTransactions.some(tx => getLocalMonthKey(tx.date || tx.txnDate) === currentLocalMonthStr);
    if (hasCurrentLedger || hasCurrentTx) return currentLocalMonthStr;

    // 2. Otherwise find the most recent month with actual data
    for (const m of availableMonths) {
      if (m.key === currentLocalMonthStr) continue;
      const [mY, mM] = m.key.split('-');
      const hasLedger = effectiveDailySummaries.some(s => {
        const p = parseSummaryDateParts(s);
        return p && p.year === mY && p.month === mM;
      });
      const hasTx = upiTransactions.some(tx => getLocalMonthKey(tx.date || tx.txnDate) === m.key);
      if (hasLedger || hasTx) return m.key;
    }
    return availableMonths[0]?.key || currentLocalMonthStr;
  }, [availableMonths, currentLocalMonthStr, effectiveDailySummaries, upiTransactions]);

  // Sync to the latest month that has records when user chooses month filter
  useEffect(() => {
    if (latestMonthWithData && !userChangedLedgerMonth && ledgerFilterType === 'month' && !ledgerFilterValue) {
      setLedgerFilterValue(latestMonthWithData);
    }
  }, [latestMonthWithData, userChangedLedgerMonth, ledgerFilterType, ledgerFilterValue]);

  useEffect(() => {
    if (latestMonthWithData && !userChangedTxMonth && txFilterType === 'month' && !txFilterValue) {
      setTxFilterValue(latestMonthWithData);
    }
  }, [latestMonthWithData, userChangedTxMonth, txFilterType, txFilterValue]);

  const effectiveLedgerMonth = ledgerFilterValue || latestMonthWithData || currentLocalMonthStr;
  const effectiveTxMonth = txFilterValue || latestMonthWithData || currentLocalMonthStr;

  const statementRangeText = useMemo(() => {
    if (!availableMonths || availableMonths.length === 0) {
      return 'Bank e-statement is fetched!';
    }
    const oldest = availableMonths[availableMonths.length - 1]?.label;
    const newest = availableMonths[0]?.label;
    if (!oldest || !newest || oldest === newest) {
      return `Bank e-statement (${newest || oldest}) is fetched!`;
    }
    return `Bank e-statement (${oldest} to ${newest}) is fetched!`;
  }, [availableMonths]);

  const filterByTxDateAndType = (list) => {
    const q = txSearchQuery.trim().toLowerCase();
    const qFiltered = q
      ? list.filter(tx => {
          const ref = (tx.refNo || '').toLowerCase();
          const note = (tx.note || '').toLowerCase();
          const cp = (tx.counterparty || '').toLowerCase();
          const desc = (tx.aiDescription || '').toLowerCase();
          const cat = (tx.category || '').toLowerCase();
          return ref.includes(q) || note.includes(q) || cp.includes(q) || desc.includes(q) || cat.includes(q);
        })
      : list;

    const dirFiltered = txDirectionFilter === 'all'
      ? qFiltered
      : qFiltered.filter(tx => (tx.type || '').toLowerCase() === txDirectionFilter);

    if (txFilterType === 'all') return dirFiltered;

    if (txFilterType === 'today') {
      return dirFiltered.filter(tx => getLocalDateKey(tx.date || tx.txnDate) === todayLocalDateStr);
    }

    if (txFilterType === 'day') {
      if (!txFilterValue) return dirFiltered;
      return dirFiltered.filter(tx => getLocalDateKey(tx.date || tx.txnDate) === txFilterValue);
    }

    if (txFilterType === 'month') {
      return dirFiltered.filter(tx => getLocalMonthKey(tx.date || tx.txnDate) === effectiveTxMonth);
    }

    if (txFilterType === 'year' || txFilterType === 'period') {
      if (!txFilterValue) return dirFiltered;
      return dirFiltered.filter(tx => {
        const d = new Date(tx.date || tx.txnDate);
        return !isNaN(d.getTime()) && d.getFullYear().toString() === String(txFilterValue);
      });
    }

    if (txFilterType === 'custom' && txFilterValue) {
      const [fromStr, toStr] = txFilterValue.split(':');
      return dirFiltered.filter(tx => {
        const dKey = getLocalDateKey(tx.date || tx.txnDate);
        return (!fromStr || dKey >= fromStr) && (!toStr || dKey <= toStr);
      });
    }

    return dirFiltered;
  };

  const displayedAutoTransactions = useMemo(() => {
    return filterByTxDateAndType(autoTransactions);
  }, [autoTransactions, txFilterType, txFilterValue, txDirectionFilter, txSearchQuery, effectiveTxMonth, todayLocalDateStr]);

  const displayedUpiTransactions = useMemo(() => {
    return filterByTxDateAndType(upiTransactions);
  }, [upiTransactions, txFilterType, txFilterValue, txDirectionFilter, txSearchQuery, effectiveTxMonth, todayLocalDateStr]);

  const displayedDailySummaries = useMemo(() => {
    const list = effectiveDailySummaries;
    if (ledgerFilterType === 'all') return list;

    if (ledgerFilterType === 'today') {
      const [y, m, d] = todayLocalDateStr.split('-');
      return list.filter(s => {
        const p = parseSummaryDateParts(s);
        return p && p.year === y && p.month === m && p.day === d;
      });
    }

    if (ledgerFilterType === 'day' && ledgerFilterValue) {
      const [y, m, d] = ledgerFilterValue.split('-');
      return list.filter(s => {
        const p = parseSummaryDateParts(s);
        return p && p.year === y && p.month === m && p.day === d;
      });
    }

    if (ledgerFilterType === 'month') {
      const [y, m] = effectiveLedgerMonth.split('-');
      return list.filter(s => {
        const p = parseSummaryDateParts(s);
        return p && p.year === y && p.month === m;
      });
    }

    if ((ledgerFilterType === 'year' || ledgerFilterType === 'period') && ledgerFilterValue) {
      const yStr = String(ledgerFilterValue).split('-')[0];
      return list.filter(s => {
        const p = parseSummaryDateParts(s);
        return p && p.year === yStr;
      });
    }

    if (ledgerFilterType === 'custom' && ledgerFilterValue) {
      const [fromStr, toStr] = ledgerFilterValue.split(':');
      return list.filter(s => {
        const p = parseSummaryDateParts(s);
        if (!p) return false;
        return (!fromStr || p.ymdStr >= fromStr) && (!toStr || p.ymdStr <= toStr);
      });
    }

    return list;
  }, [effectiveDailySummaries, ledgerFilterType, ledgerFilterValue, effectiveLedgerMonth, todayLocalDateStr]);

  const totalLedgerEntries = displayedDailySummaries.length;
  const totalLedgerPages = Math.max(1, Math.ceil(totalLedgerEntries / ledgerRowsPerPage));
  const validLedgerPage = Math.min(Math.max(1, ledgerPage), totalLedgerPages);
  const startLedgerIdx = (validLedgerPage - 1) * ledgerRowsPerPage;
  const endLedgerIdx = Math.min(startLedgerIdx + ledgerRowsPerPage, totalLedgerEntries);
  const paginatedDailySummaries = useMemo(() => {
    return displayedDailySummaries.slice(startLedgerIdx, endLedgerIdx);
  }, [displayedDailySummaries, startLedgerIdx, endLedgerIdx]);

  const renderLedgerFilterControls = () => (
    <DateHierarchyFilter
      filterType={ledgerFilterType}
      filterValue={ledgerFilterValue}
      onFilterChange={(newType, newValue) => {
        setUserChangedLedgerMonth(true);
        setLedgerFilterType(newType);
        setLedgerFilterValue(newValue);
      }}
      dailySummaries={effectiveDailySummaries}
      transactions={upiTransactions}
      defaultMonthWithData={latestMonthWithData}
    />
  );

  const renderTxFilterControls = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          minWidth: isMobile ? '100%' : '185px'
        }}
      >
        <Search size={13} style={{ position: 'absolute', left: '0.6rem', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        <input
          type="text"
          className="form-control"
          value={txSearchQuery}
          onChange={(e) => setTxSearchQuery(e.target.value)}
          placeholder="Search UTR / Payee / Category..."
          aria-label="Search transactions by UTR, Payee, or Category"
          style={{
            padding: '0.28rem 1.65rem 0.28rem 1.75rem',
            fontSize: '0.76rem',
            borderRadius: '10px',
            background: 'var(--empty-state-bg)',
            border: '1px solid var(--card-border)',
            color: 'var(--text-primary)',
            width: isMobile ? '100%' : '185px',
            height: '30px',
            boxSizing: 'border-box'
          }}
        />
        {txSearchQuery && (
          <button
            type="button"
            onClick={() => setTxSearchQuery('')}
            title="Clear search"
            style={{
              position: 'absolute',
              right: '0.45rem',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '2px',
              display: 'inline-flex'
            }}
          >
            <X size={12} />
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter transactions by type"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          background: 'var(--empty-state-bg)',
          border: '1px solid var(--card-border)',
          borderRadius: '10px',
          padding: '2px',
          gap: '2px'
        }}
      >
        {[
          { key: 'all', label: 'All' },
          { key: 'debit', label: 'Debit' },
          { key: 'credit', label: 'Credit' }
        ].map((opt) => {
          const active = txDirectionFilter === opt.key;
          const activeBg = opt.key === 'debit'
            ? 'rgba(239, 68, 68, 0.14)'
            : opt.key === 'credit'
              ? 'rgba(16, 185, 129, 0.14)'
              : 'var(--card-bg, #fff)';
          const activeColor = opt.key === 'debit'
            ? '#ef4444'
            : opt.key === 'credit'
              ? '#10b981'
              : 'var(--text-primary)';
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setTxDirectionFilter(opt.key)}
              style={{
                border: 'none',
                borderRadius: '8px',
                padding: '0.28rem 0.62rem',
                fontSize: '0.76rem',
                fontWeight: active ? 700 : 600,
                cursor: 'pointer',
                background: active ? activeBg : 'transparent',
                color: active ? activeColor : 'var(--text-secondary)',
                boxShadow: active && opt.key === 'all' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <DateHierarchyFilter
        filterType={txFilterType}
        filterValue={txFilterValue}
        onFilterChange={(newType, newValue) => {
          setUserChangedTxMonth(true);
          setTxFilterType(newType);
          setTxFilterValue(newValue);
        }}
        transactions={upiTransactions}
        dailySummaries={effectiveDailySummaries}
        defaultMonthWithData={latestMonthWithData}
      />
    </div>
  );

  const renderBankDetailsCard = () => {
    if (!bankOverview?.customerDetails) return null;
    return (
      <div
        className="data-card glass animate-fade-in"
        style={{
          padding: '1.25rem 1.5rem',
          border: '1px solid var(--card-border)',
          borderRadius: '14px',
          background: 'var(--card-bg)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
            <Building2 size={16} style={{ color: 'var(--accent-primary, #6366f1)', flexShrink: 0 }} />
            <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>
              Verified Bank Account & Branch Credentials (from E-Statement)
            </strong>
          </div>
          <button
            onClick={() => setShowBankDetails(false)}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}
            title="Close bank details"
          >
            Close ✕
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '1.25rem' }}>
          {/* Left: Customer Details */}
          <div style={{ background: 'var(--empty-state-bg)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-secondary, #7c3aed)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <User size={14} /> Customer Account Details
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Customer ID:</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{bankOverview.customerDetails.customerId || '—'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Account Holder:</span>
                <strong style={{ color: 'var(--text-primary)' }}>{bankOverview.customerDetails.name || '—'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Account No:</span>
                <span style={{ color: 'var(--success, #10b981)', fontWeight: 700, fontFamily: 'monospace' }}>{bankOverview.accountNo || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>A/c Type:</span>
                <span style={{ color: 'var(--text-primary)' }}>{bankOverview.customerDetails.accountType || 'Saving Account'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Registered Tel:</span>
                <span style={{ color: 'var(--text-primary)' }}>{bankOverview.customerDetails.mobile || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Registered Email:</span>
                <span style={{ color: 'var(--text-primary)' }}>{bankOverview.customerDetails.email || '—'}</span>
              </div>
            </div>
          </div>

          {/* Right: Branch Details */}
          {bankOverview.branchDetails && (
            <div style={{ background: 'var(--empty-state-bg)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-primary, #2563eb)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Building2 size={14} /> Home Branch Information
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.82rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Branch Name:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{bankOverview.branchDetails.branchName} (Code: {bankOverview.branchDetails.branchCode})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>IFSC Code:</span>
                  <span style={{ color: 'var(--accent-primary, #2563eb)', fontWeight: 700, fontFamily: 'monospace' }}>{bankOverview.branchDetails.ifsc || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>MICR Code:</span>
                  <span style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{bankOverview.branchDetails.micr || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Branch Address:</span>
                  <span style={{ color: 'var(--text-primary)', textAlign: 'right', maxWidth: '200px', fontSize: '0.78rem' }}>{bankOverview.branchDetails.address || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Branch Email:</span>
                  <span style={{ color: 'var(--text-primary)' }}>{bankOverview.branchDetails.email || '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Customer Care:</span>
                  <span style={{ color: 'var(--success, #10b981)', fontWeight: 700 }}>{bankOverview.branchDetails.customerCare || '+91-9842461461'}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderDropzoneDrawer = () => (
    <div
      className="data-card glass animate-fade-in"
      style={{
        padding: '1.5rem',
        border: '2px dashed var(--accent-primary)',
        borderRadius: '14px',
        textAlign: 'center',
        cursor: 'pointer',
        background: uploadingPdf ? 'rgba(99,102,241,0.06)' : 'var(--card-bg)'
      }}
      onClick={() => fileInputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFileDrop(e.dataTransfer.files[0]);
        }
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        accept=".pdf,application/pdf"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileDrop(e.target.files[0]);
          }
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
        <UploadCloud size={28} style={{ color: 'var(--accent-primary)' }} />
        <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>
          {uploadingPdf ? 'Decrypting & Importing Bank Statement...' : 'Drop Today\'s TMB E-Statement PDF Here to Sync Instantly'}
        </strong>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Auto-decrypts with your saved password and inserts transactions without waiting for tomorrow's email.
        </span>
      </div>
    </div>
  );

  return (
    <div style={{ marginTop: '1rem' }}>
      {/* Non-blocking subtle syncing indicator if initial profile is fetching */}
      {settingsLoading && !cachedSettings && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          padding: '0.45rem 0.9rem',
          borderRadius: '8px',
          background: 'rgba(99, 102, 241, 0.08)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          color: 'var(--accent-primary, #6366f1)',
          fontSize: '0.82rem',
          marginBottom: '1rem',
          width: 'fit-content'
        }}>
          <RefreshCw size={14} className="animate-spin" />
          <span>Verifying bank profile...</span>
        </div>
      )}
      {/* Main Mode Switcher */}
      <div style={{ display: 'flex', gap: isMobile ? '0.5rem' : '1rem', marginBottom: isMobile ? '0.75rem' : '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: isMobile ? '0.5rem' : '0.75rem', width: '100%', boxSizing: 'border-box' }}>
        <button
          className="btn"
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.45rem',
            background: mainTab === 'auto' ? 'var(--accent-primary, #6366f1)' : 'var(--empty-state-bg)',
            color: mainTab === 'auto' ? '#fff' : 'var(--text-primary)',
            fontWeight: 600,
            fontSize: isMobile ? '0.82rem' : '0.9rem',
            padding: isMobile ? '0.55rem 0.5rem' : '0.65rem 1.25rem',
            whiteSpace: 'nowrap',
            borderRadius: '10px'
          }}
          onClick={() => setMainTab('auto')}
        >
          <Building2 size={16} />
          <span>{isMobile ? 'Bank Auto-Sync' : 'Auto-Tracker-UPI (Bank Sync)'}</span>
          {isConfigured && (
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: googleTokenExpired ? '#f59e0b' : '#10b981',
                boxShadow: googleTokenExpired ? '0 0 8px #f59e0b' : '0 0 8px #10b981',
                display: 'inline-block'
              }}
              title={googleTokenExpired ? 'Gmail Session Expired – Re-link Required' : 'Bank Sync Active'}
            />
          )}
        </button>
        <button
          className="btn"
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.45rem',
            background: mainTab === 'manual' ? 'var(--accent-primary, #6366f1)' : 'var(--empty-state-bg)',
            color: mainTab === 'manual' ? '#fff' : 'var(--text-primary)',
            fontWeight: 600,
            fontSize: isMobile ? '0.82rem' : '0.9rem',
            padding: isMobile ? '0.55rem 0.5rem' : '0.65rem 1.25rem',
            whiteSpace: 'nowrap',
            borderRadius: '10px'
          }}
          onClick={() => setMainTab('manual')}
        >
          <Edit3 size={15} />
          <span>Manual Entry</span>
        </button>
      </div>

      {/* ─── AUTO TAB: PROFESSIONAL BANK SYNC ─── */}
      {mainTab === 'auto' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Alert Message Box */}
          {alertInfo && (
            <div style={{
              padding: '0.85rem 1.25rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              background: alertInfo.type === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
              border: `1px solid ${alertInfo.type === 'error' ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`,
              color: alertInfo.type === 'error' ? '#ef4444' : '#10b981',
              fontSize: '0.9rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                {alertInfo.type === 'error' ? <AlertCircle size={18} style={{ flexShrink: 0 }} /> : <CheckCircle2 size={18} style={{ flexShrink: 0 }} />}
                <span>{alertInfo.message}</span>
                {alertInfo.actionText && (
                  <button
                    onClick={alertInfo.onAction}
                    style={{
                      background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                      color: '#fff',
                      border: 'none',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      marginLeft: '0.5rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      boxShadow: '0 2px 8px rgba(239, 68, 68, 0.35)'
                    }}
                  >
                    {alertInfo.actionText} →
                  </button>
                )}
              </div>
              <button
                onClick={() => setAlertInfo(null)}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.25rem' }}
              >
                ×
              </button>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════
              STATE A: CONFIGURED BANK ACCOUNT
              Mobile: Sleek modern Fintech Bank Card (Apple Wallet / Revolut style)
              Desktop: Single synchronized horizontal status row
          ══════════════════════════════════════════════════════════════ */}
          {isConfigured && (
            isMobile ? (
              /* ─── MOBILE CLEAN FINTECH BANK CARD ─── */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', width: '100%' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #1e1b4b 0%, #1e293b 55%, #0f172a 100%)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '16px',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                  boxShadow: '0 10px 28px -4px rgba(15, 23, 42, 0.45)',
                  position: 'relative',
                  overflow: 'hidden',
                  width: '100%',
                  boxSizing: 'border-box'
                }}>
                  {/* Background Radial Glow */}
                  <div style={{
                    position: 'absolute',
                    top: '-25px',
                    right: '-25px',
                    width: '120px',
                    height: '120px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%)',
                    pointerEvents: 'none'
                  }} />

                  {/* Top Row: Bank Name + Pulse Indicator & Masked Account */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '9px',
                        background: 'rgba(56, 189, 248, 0.18)',
                        color: '#38bdf8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid rgba(56, 189, 248, 0.3)'
                      }}>
                        <Building2 size={17} />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#ffffff', letterSpacing: '0.2px' }}>
                            TMB Bank
                          </span>
                          <span
                            className={(!googleTokenExpired && hasGoogleAuth) ? "pulse-dot-green" : "pulse-dot-orange"}
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              background: (!googleTokenExpired && hasGoogleAuth) ? '#34d399' : '#fbbf24',
                              boxShadow: (!googleTokenExpired && hasGoogleAuth) ? '0 0 8px #34d399' : '0 0 8px #fbbf24'
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '0.7rem', color: (!googleTokenExpired && hasGoogleAuth) ? '#34d399' : '#fbbf24', fontWeight: 600 }}>
                          {(!googleTokenExpired && hasGoogleAuth) ? 'Live Sync Active' : 'Re-link Required'}
                        </span>
                      </div>
                    </div>

                    {/* Compact Minimal A/C box */}
                    {bankOverview?.accountNo && (
                      <div style={{
                        fontSize: '0.72rem',
                        fontFamily: 'monospace',
                        color: 'rgba(255, 255, 255, 0.85)',
                        background: 'rgba(255, 255, 255, 0.08)',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: '1px solid rgba(255, 255, 255, 0.18)',
                        letterSpacing: '0.5px',
                        fontWeight: 500
                      }}>
                        •••• {bankOverview.accountNo.replace(/^X+/, '') || bankOverview.accountNo.slice(-5)}
                      </div>
                    )}
                  </div>

                  {/* Center: Available Balance */}
                  <div style={{ padding: '0.15rem 0' }}>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255, 255, 255, 0.72)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.25rem', fontWeight: 600 }}>
                      Available Balance
                    </div>
                    <div style={{
                      fontSize: '2.1rem',
                      fontWeight: 800,
                      color: '#ffffff',
                      letterSpacing: '-0.5px',
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: '4px',
                      lineHeight: 1.1
                    }}>
                      <span style={{ fontSize: '1.4rem', color: '#38bdf8', fontWeight: 700 }}>₹</span>
                      <span>{effectiveLiveBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  {/* Footer Row: Timestamp + Refresh & Clean Icon-Only Action Buttons */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    paddingTop: '0.65rem',
                    fontSize: '0.74rem',
                    color: 'rgba(255, 255, 255, 0.75)'
                  }}>
                    {/* Left: Strictly single-line timestamp */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', minWidth: 0, whiteSpace: 'nowrap' }}>
                      <Clock size={12} style={{ color: '#34d399', flexShrink: 0 }} />
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.72rem' }}>
                        {lastSyncTime
                          ? `Today, ${lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Auto-sync active'}
                      </span>
                      <button
                        onClick={() => {
                          if (googleTokenExpired || !hasGoogleAuth) {
                            handleConnectGmail();
                          } else {
                            handleSyncGmailNow({ fullSync: false });
                          }
                        }}
                        disabled={syncingGmail}
                        style={{
                          background: 'rgba(255, 255, 255, 0.08)',
                          border: '1px solid rgba(255, 255, 255, 0.15)',
                          color: '#38bdf8',
                          cursor: syncingGmail ? 'not-allowed' : 'pointer',
                          width: '26px',
                          height: '26px',
                          borderRadius: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginLeft: '0.2rem',
                          flexShrink: 0
                        }}
                        title="Sync Gmail now"
                      >
                        <RefreshCw size={12} style={{ animation: syncingGmail ? 'spin 1s linear infinite' : 'none' }} />
                      </button>
                    </div>

                    {/* Right: Icon-only buttons for Info/Details and Drop Statement (no clumsy text) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                      {bankOverview?.customerDetails && (
                        <button
                          onClick={() => setShowBankDetails(b => !b)}
                          style={{
                            background: showBankDetails ? 'var(--accent-primary, #6366f1)' : 'rgba(255, 255, 255, 0.08)',
                            color: '#ffffff',
                            border: '1px solid rgba(255, 255, 255, 0.18)',
                            borderRadius: '7px',
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                          }}
                          title={showBankDetails ? "Hide Branch Details" : "Show Branch Details"}
                        >
                          <Info size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => setShowDropzone(d => !d)}
                        style={{
                          background: showDropzone ? 'var(--accent-primary, #6366f1)' : 'rgba(255, 255, 255, 0.08)',
                          color: '#ffffff',
                          border: '1px solid rgba(255, 255, 255, 0.18)',
                          borderRadius: '7px',
                          width: '28px',
                          height: '28px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                        title={showDropzone ? "Close PDF Drop" : "Upload / Drop Statement PDF"}
                      >
                        <UploadCloud size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 1. If Bank Details Open -> Show directly below Bank Card BEFORE Toggle */}
                {showBankDetails && renderBankDetailsCard()}

                {/* 2. If Dropzone Open -> Show directly below Bank Card BEFORE Toggle */}
                {showDropzone && renderDropzoneDrawer()}

                {/* 50/50 Mobile Segmented Control directly below card */}
                <div
                  className="swift-bar-container"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    background: 'var(--empty-state-bg, rgba(255, 255, 255, 0.05))',
                    padding: '3px',
                    borderRadius: '25px',
                    border: '1px solid var(--card-border, rgba(255, 255, 255, 0.1))',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setBankViewMode('ledger')}
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '0.55rem 0.5rem',
                      borderRadius: '20px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: 'none',
                      transition: 'all 0.2s ease',
                      background: bankViewMode === 'ledger' ? '#2563eb' : 'transparent',
                      color: bankViewMode === 'ledger' ? '#ffffff' : 'var(--text-secondary)',
                      boxShadow: bankViewMode === 'ledger' ? '0 1px 4px rgba(37, 99, 235, 0.25)' : 'none',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <span>Daily Statement</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBankViewMode('transactions')}
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '0.55rem 0.5rem',
                      borderRadius: '20px',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: 'none',
                      transition: 'all 0.2s ease',
                      background: bankViewMode === 'transactions' ? '#2563eb' : 'transparent',
                      color: bankViewMode === 'transactions' ? '#ffffff' : 'var(--text-secondary)',
                      boxShadow: bankViewMode === 'transactions' ? '0 1px 4px rgba(37, 99, 235, 0.25)' : 'none',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <span>All Transactions</span>
                  </button>
                </div>
              </div>
            ) : (
              /* ─── DESKTOP FULL-WIDTH SYNCHRONIZED CARD (Space-Between & Centered) ─── */
              <div className="data-card glass animate-fade-in" style={{
                padding: '1.1rem 1.6rem',
                borderRadius: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '0.9rem',
                boxShadow: '0 2px 14px rgba(0,0,0,0.04)',
                width: '100%',
                boxSizing: 'border-box'
              }}>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.9rem',
                    width: '100%'
                  }}
                >
                  {/* Row 1: Status Badges (Left) & Last Sync (Right) with space-between */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      gap: '0.75rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    {/* Left Group: Status Badges */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        flexWrap: 'wrap',
                        minWidth: 0
                      }}
                    >
                      {/* 1. Main Bank Sync Status Indicator */}
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        <span
                          className={(!googleTokenExpired && hasGoogleAuth) ? "pulse-dot-green" : "pulse-dot-orange"}
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: (!googleTokenExpired && hasGoogleAuth) ? '#10b981' : '#f59e0b',
                            flexShrink: 0
                          }}
                        />
                        <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                          {googleTokenExpired
                            ? 'Gmail Session Expired'
                            : hasGoogleAuth
                              ? 'TMB Bank Auto-Sync Active'
                              : hasGoogleCredentials
                                ? 'Google Credentials Saved'
                                : 'TMB Bank Statement Active'}
                        </strong>
                      </div>

                      {/* 2. Connection Health Indicator Badge */}
                      {googleTokenExpired ? (
                        <button
                          onClick={handleConnectGmail}
                          className="btn"
                          style={{
                            fontSize: '0.74rem',
                            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                            color: '#fff',
                            padding: '0.2rem 0.65rem',
                            borderRadius: '20px',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            boxShadow: '0 2px 8px rgba(239,68,68,0.3)'
                          }}
                          title="Google refresh token expired after 7-day limit in test mode. Click to re-authorize and resume sync."
                        >
                          <AlertCircle size={11} />
                          Session Expired – Re-link Gmail →
                        </button>
                      ) : (hasGoogleAuth && !googleTokenExpired) ? (
                        <span
                          style={{
                            fontSize: '0.76rem',
                            background: 'rgba(16, 185, 129, 0.12)',
                            color: '#10b981',
                            border: '1px solid rgba(16, 185, 129, 0.25)',
                            padding: '0.22rem 0.65rem',
                            borderRadius: '20px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            flexShrink: 0
                          }}
                          title="Google Cloud OAuth authorization is active and verified"
                        >
                          <Link2 size={12} style={{ flexShrink: 0 }} />
                          Gmail Linked
                        </span>
                      ) : hasGoogleCredentials ? (
                        <button
                          onClick={handleConnectGmail}
                          className="btn"
                          style={{
                            fontSize: '0.74rem',
                            background: 'linear-gradient(135deg, #4285f4, #2563eb)',
                            color: '#fff',
                            padding: '0.2rem 0.65rem',
                            borderRadius: '20px',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            boxShadow: '0 2px 8px rgba(66,133,244,0.3)'
                          }}
                          title="Click to authorize with Google so statements can be read from Gmail"
                        >
                          <ExternalLink size={11} />
                          Click to Authorize Gmail →
                        </button>
                      ) : null}

                      {/* 3. Connected Bank Email Badge */}
                      {(googleEmail || targetBankEmail) && (
                        <span
                          style={{
                            fontSize: '0.76rem',
                            background: 'rgba(59,130,246,0.1)',
                            color: '#3b82f6',
                            border: '1px solid rgba(59, 130, 246, 0.22)',
                            padding: '0.22rem 0.65rem',
                            borderRadius: '20px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            whiteSpace: 'nowrap',
                            maxWidth: '160px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            flexShrink: 1,
                            fontWeight: 500
                          }}
                          title={`Bank registered email: ${googleEmail || targetBankEmail}`}
                        >
                          <Mail size={12} style={{ flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {googleEmail || targetBankEmail}
                          </span>
                        </span>
                      )}

                      {/* 4. Masked Bank Account Number */}
                      {bankOverview?.accountNo && (
                        <span
                          style={{
                            fontSize: '0.76rem',
                            background: 'rgba(99, 102, 241, 0.1)',
                            color: '#818cf8',
                            border: '1px solid rgba(99, 102, 241, 0.25)',
                            padding: '0.22rem 0.65rem',
                            borderRadius: '20px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            flexShrink: 0
                          }}
                          title="Masked TMB Savings Account Number"
                        >
                          <CreditCard size={12} style={{ flexShrink: 0 }} />
                          A/C •••• {bankOverview.accountNo.replace(/^X+/, '') || bankOverview.accountNo.slice(-5)}
                        </span>
                      )}

                      {/* 5. Live Statement Closing Balance */}
                      <span
                        style={{
                          fontSize: '0.76rem',
                          background: 'rgba(56, 189, 248, 0.12)',
                          color: '#0284c7',
                          border: '1px solid rgba(56, 189, 248, 0.25)',
                          padding: '0.22rem 0.65rem',
                          borderRadius: '20px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          flexShrink: 0
                        }}
                        title="Live statement Closing Balance synchronized with wallet"
                      >
                        <Wallet size={12} style={{ flexShrink: 0 }} />
                        Balance: ₹{effectiveLiveBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Right Group: Multi-Account Filter, Add Account & Timestamp */}
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', flexShrink: 0 }}>
                      {bankAccounts.length > 0 && (
                        <select
                          className="form-control"
                          value={selectedAccountFilter}
                          onChange={(e) => setSelectedAccountFilter(e.target.value)}
                          title="Filter by bank account or view combined"
                          style={{
                            width: 'auto',
                            padding: '0.24rem 1.6rem 0.24rem 0.65rem',
                            borderRadius: '20px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: 'var(--empty-state-bg, #f8fafc)',
                            border: '1px solid var(--card-border, #e2e8f0)',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            height: 'auto'
                          }}
                        >
                          <option value="all">
                            {bankAccounts.length > 1 ? `All Accounts (${bankAccounts.length} Combined)` : `TMB ••••${bankAccounts[0].last4}`}
                          </option>
                          {bankAccounts.length > 1 && bankAccounts.map(acc => (
                            <option key={acc.last4} value={acc.last4}>
                              {acc.nickname || `TMB ••••${acc.last4}`}
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        onClick={() => { setAddAccountError(''); setShowAddAccountModal(true); }}
                        className="btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          background: 'rgba(16, 185, 129, 0.1)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                          color: '#10b981',
                          padding: '0.24rem 0.72rem',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          cursor: 'pointer'
                        }}
                      >
                        <Plus size={12} />
                        <span>Add Account</span>
                      </button>

                      {lastSyncTime && (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            background: 'rgba(16, 185, 129, 0.08)',
                            border: '1px solid rgba(16, 185, 129, 0.22)',
                            color: 'var(--text-secondary)',
                            padding: '0.24rem 0.7rem',
                            borderRadius: '20px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            whiteSpace: 'nowrap',
                            flexShrink: 0
                          }}
                          title="Last time bank statements were checked"
                        >
                          <Clock size={12} style={{ color: '#10b981', flexShrink: 0 }} />
                          <span>
                            Last sync: {lastSyncTime.toLocaleDateString() === new Date().toLocaleDateString() ? 'Today' : lastSyncTime.toLocaleDateString()} at {lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            onClick={() => {
                              if (googleTokenExpired || !hasGoogleAuth) {
                                handleConnectGmail();
                              } else {
                                handleSyncGmailNow({ fullSync: false });
                              }
                            }}
                            disabled={syncingGmail}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: (googleTokenExpired || !hasGoogleAuth) ? '#ef4444' : '#10b981',
                              cursor: syncingGmail ? 'not-allowed' : 'pointer',
                              padding: '2px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '4px',
                              transition: 'all 0.2s ease',
                              marginLeft: '0.15rem'
                            }}
                            title={googleTokenExpired ? "Gmail authorization expired. Click to re-link." : "Check Gmail for new statements now"}
                          >
                            <RefreshCw size={12} style={{ animation: syncingGmail ? 'spin 1s linear infinite' : 'none' }} />
                          </button>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Action Buttons (Left) & Swift Bar Switcher (Right) with space-between */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexDirection: 'row',
                      gap: '1rem',
                      width: '100%',
                      flexWrap: 'wrap'
                    }}
                  >
                    {/* Left Group: Action Buttons */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        flexWrap: 'wrap'
                      }}
                    >
                      {(bankOverview?.customerDetails || isConfigured) && (
                        <button
                          onClick={() => setShowBankDetails(b => !b)}
                          className="btn"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.45rem',
                            background: showBankDetails ? 'var(--accent-primary, #2563eb)' : 'var(--empty-state-bg, #f8fafc)',
                            border: '1px solid var(--card-border, #e2e8f0)',
                            color: showBankDetails ? '#fff' : 'var(--text-primary)',
                            padding: '0.45rem 1.1rem',
                            borderRadius: '20px',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                            cursor: 'pointer',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                          }}
                        >
                          <Building2 size={14} style={{ color: showBankDetails ? '#fff' : 'var(--text-secondary)' }} />
                          <span>Bank & Branch Details</span>
                          <ChevronDown size={13} style={{ color: showBankDetails ? '#fff' : 'var(--text-secondary)', transform: showBankDetails ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                        </button>
                      )}

                      <button
                        onClick={() => setShowDropzone(d => !d)}
                        className="btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          background: showDropzone ? 'var(--accent-primary, #2563eb)' : 'var(--empty-state-bg, #f8fafc)',
                          border: '1px solid var(--card-border, #e2e8f0)',
                          color: showDropzone ? '#fff' : 'var(--text-primary)',
                          padding: '0.45rem 1.1rem',
                          borderRadius: '20px',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          cursor: 'pointer',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                        }}
                      >
                        <UploadCloud size={14} style={{ color: showDropzone ? '#fff' : 'var(--text-secondary)' }} />
                        <span>{showDropzone ? 'Close PDF Drop' : 'Drop Statement'}</span>
                      </button>
                    </div>

                    {/* Right Group: Swift Bar Toggle */}
                    <div
                      className="swift-bar-container"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        background: 'var(--empty-state-bg, #f1f5f9)',
                        padding: '3px',
                        borderRadius: '25px',
                        border: '1px solid var(--card-border, #e2e8f0)',
                        flexShrink: 0
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setBankViewMode('ledger')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          padding: '0.45rem 1.35rem',
                          borderRadius: '20px',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: 'none',
                          transition: 'all 0.2s ease',
                          background: bankViewMode === 'ledger' ? '#2563eb' : 'transparent',
                          color: bankViewMode === 'ledger' ? '#ffffff' : 'var(--text-secondary, #64748b)',
                          boxShadow: bankViewMode === 'ledger' ? '0 1px 4px rgba(37, 99, 235, 0.25)' : 'none',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <span>Daily Statement</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBankViewMode('transactions')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                          padding: '0.45rem 1.35rem',
                          borderRadius: '20px',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: 'none',
                          transition: 'all 0.2s ease',
                          background: bankViewMode === 'transactions' ? '#2563eb' : 'transparent',
                          color: bankViewMode === 'transactions' ? '#ffffff' : 'var(--text-secondary, #64748b)',
                          boxShadow: bankViewMode === 'transactions' ? '0 1px 4px rgba(37, 99, 235, 0.25)' : 'none',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <span>All Transactions</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Desktop Bank Details and Dropzone drawers (immediately following the top bar) */}
          {!isMobile && showBankDetails && renderBankDetailsCard()}
          {!isMobile && showDropzone && renderDropzoneDrawer()}

          {/* ══════════════════════════════════════════════════════════════
              LOADING SKELETON (While checking bank sync status)
          ══════════════════════════════════════════════════════════════ */}
          {settingsLoading && !isConfigured && (
            <div className="data-card glass animate-fade-in" style={{ padding: '2.5rem 1.5rem', textAlign: 'center', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
              <div style={{ display: 'inline-block', width: '28px', height: '28px', border: '3px solid var(--card-border)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', marginBottom: '0.75rem' }} />
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
                Connecting to Bank Sync Hub...
              </p>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════
              STATE B: STEP-BY-STEP SETUP WIZARD (When Not Configured)
          ══════════════════════════════════════════════════════════════ */}
          {!settingsLoading && !isConfigured && (
            <div className="data-card glass animate-fade-in" style={{ padding: 'clamp(1rem, 3vw, 2rem)', border: '1px solid var(--card-border)' }}>

              {/* Wizard Steps Navigation Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: 'clamp(1.25rem, 3vw, 2rem)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: wizardStep >= 1 ? 'var(--accent-primary)' : 'var(--empty-state-bg)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    flexShrink: 0
                  }}>
                    {wizardStep > 1 ? <Check size={16} /> : '1'}
                  </div>
                  <span style={{ fontWeight: wizardStep === 1 ? 700 : 500, color: wizardStep === 1 ? 'var(--text-primary)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Select Bank
                  </span>
                </div>

                <div style={{ flex: '0 1 48px', minWidth: '16px', height: 2, background: wizardStep > 1 ? 'var(--accent-primary)' : 'var(--card-border)', margin: '0 0.35rem' }} />

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: wizardStep === 2 ? 'var(--accent-primary)' : 'var(--empty-state-bg)',
                    color: wizardStep === 2 ? '#fff' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}>
                    2
                  </div>
                  <span style={{ fontWeight: wizardStep === 2 ? 700 : 500, color: wizardStep === 2 ? 'var(--text-primary)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Credentials & Setup
                  </span>
                </div>
              </div>

              {/* ────────────────────────────────────────────────────────
                  STEP 1: FEATURE CONTENT & SELECT BANK
              ──────────────────────────────────────────────────────── */}
              {wizardStep === 1 && (
                <div className="animate-fade-in">
                  {/* Feature Content Overview */}
                  <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2rem auto' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      background: 'rgba(16,185,129,0.12)',
                      color: '#10b981',
                      padding: '0.3rem 0.8rem',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      marginBottom: '0.75rem'
                    }}>
                      <Sparkles size={14} /> Automated Bank Reconciliation Engine
                    </div>
                    <h2 style={{ margin: '0 0 0.5rem 0', fontSize: '1.45rem', color: 'var(--text-primary)' }}>
                      Connect Your Bank for Real-Time UPI & Bank Sync
                    </h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                      Syncs 100% of credits, debits, family transfers, and UPI payments directly from official daily e-statements. No manual spreadsheets, no missing SMS.
                    </p>
                  </div>

                  {/* Bank Selection Notice */}
                  <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      Select Your Bank:
                    </span>
                    <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>
                      ⚡ Tamilnad Mercantile Bank (TMB) Ready for Live Sync
                    </span>
                  </div>

                  {/* Bank Cards Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 175px), 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {SUPPORTED_BANKS.map((b) => {
                      const isSelected = selectedBank === b.id;
                      const isHovered = hoveredBankId === b.id;

                      return (
                        <div
                          key={b.id}
                          onClick={() => {
                            if (b.active) setSelectedBank(b.id);
                          }}
                          onMouseEnter={() => setHoveredBankId(b.id)}
                          onMouseLeave={() => setHoveredBankId(null)}
                          style={{
                            position: 'relative',
                            padding: '1.25rem 1rem',
                            borderRadius: '14px',
                            border: isSelected
                              ? `2px solid ${b.color}`
                              : '1px solid var(--card-border)',
                            background: isSelected
                              ? b.bgColor
                              : b.active
                              ? 'var(--card-bg)'
                              : 'rgba(255,255,255,0.02)',
                            cursor: b.active ? 'pointer' : 'not-allowed',
                            opacity: b.active ? 1 : 0.65,
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.6rem'
                          }}
                        >
                          {/* Top Tag */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{
                              width: 38,
                              height: 38,
                              borderRadius: '10px',
                              background: b.bgColor,
                              color: b.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.95rem'
                            }}>
                              <Building2 size={20} />
                            </div>

                            <span style={{
                              fontSize: '0.72rem',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '20px',
                              fontWeight: 600,
                              background: b.active ? 'rgba(16,185,129,0.15)' : 'rgba(100,116,139,0.15)',
                              color: b.active ? '#10b981' : '#94a3b8',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.3rem'
                            }}>
                              {!b.active && <Lock size={10} />}
                              {b.tag}
                            </span>
                          </div>

                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                              {b.shortName}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                              {b.name}
                            </div>
                          </div>

                          {/* Active Checkmark or Tooltip Indicator */}
                          {isSelected && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#10b981', fontSize: '0.8rem', fontWeight: 600, marginTop: '0.25rem' }}>
                              <CheckCircle2 size={14} /> Selected for Sync
                            </div>
                          )}

                          {/* Hover Tooltip for Upcoming Banks */}
                          {!b.active && isHovered && (
                            <div style={{
                              position: 'absolute',
                              bottom: '-32px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              background: '#0f172a',
                              color: '#f8fafc',
                              padding: '0.35rem 0.65rem',
                              borderRadius: '6px',
                              fontSize: '0.72rem',
                              whiteSpace: 'nowrap',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                              zIndex: 10
                            }}>
                              🚀 Feature Engagement: Coming in next update!
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Proceed Button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => goToStep(2)}
                      className="btn"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'var(--accent-primary)',
                        color: '#fff',
                        padding: '0.75rem 1.75rem',
                        borderRadius: '10px',
                        fontSize: '0.95rem',
                        fontWeight: 600,
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      Click to Proceed with TMB Bank <ArrowRight size={17} />
                    </button>
                  </div>

                  {/* UPI Transactions Table Below Bank Selection */}
                  {upiTransactions.length > 0 && (
                    <div style={{ marginTop: '2.5rem' }}>
                      <TransactionsTable
                        title="UPI Transaction History"
                        badge={`Showing ${displayedUpiTransactions.length} transaction(s)`}
                        transactions={displayedUpiTransactions}
                        loading={txLoading}
                        onDelete={handleDeleteTransaction}
                        onEditComplete={refreshAllData}
                        filterElement={renderTxFilterControls()}
                        isBankSyncTable={false}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ────────────────────────────────────────────────────────
                  STEP 2: CREDENTIALS & SETUP GUIDE
              ──────────────────────────────────────────────────────── */}
              {wizardStep === 2 && (
                <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                  
                  {/* Selected Bank Banner */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    background: 'rgba(16,185,129,0.08)',
                    border: '1px solid rgba(16,185,129,0.25)',
                    borderRadius: '12px',
                    padding: '0.85rem 1.25rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                      <Building2 size={20} color="#10b981" style={{ flexShrink: 0 }} />
                      <div>
                        <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>Configuring Tamilnad Mercantile Bank (TMB)</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Daily statement sync via automated Gmail reader</div>
                      </div>
                    </div>
                    <button
                      onClick={() => goToStep(1)}
                      style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
                    >
                      Change Bank
                    </button>
                  </div>

                  {/* Form Container */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))', gap: 'clamp(1.25rem, 3vw, 2rem)' }}>

                    {/* Section 1: Statement Opening Password */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1', padding: '0.5rem', borderRadius: '10px' }}>
                          <Key size={18} />
                        </div>
                        <div>
                          <h4 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>E-Statement Opening Password</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Used by backend to decrypt daily PDF attachments</span>
                        </div>
                      </div>

                      {/* Instruction Notice */}
                      <div style={{
                        background: 'rgba(245,158,11,0.08)',
                        border: '1px solid rgba(245,158,11,0.25)',
                        borderRadius: '10px',
                        padding: '0.85rem 1rem',
                        fontSize: '0.84rem',
                        color: 'var(--text-primary)',
                        lineHeight: 1.5
                      }}>
                        <strong style={{ color: '#f59e0b' }}>📩 Check Your Bank Email for the Password:</strong><br />
                        Open your daily bank email and check the <em>"About Your Password"</em> section for your account's exact password format (for example: first 4 letters of PAN + last 4 digits of phone number). Enter that exact password below.
                      </div>

                      {hasPassword && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#10b981' }}>
                          <CheckCircle2 size={14} /> Currently saved password: <strong>{maskedPassword}</strong>
                        </div>
                      )}

                      <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                          Enter Password
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordInput}
                            onChange={(e) => handlePasswordChange(e.target.value)}
                            placeholder={hasPassword ? 'Enter new password to change...' : 'e.g. LOUR0005'}
                            style={{
                              width: '100%',
                              padding: '0.7rem 2.5rem 0.7rem 0.9rem',
                              borderRadius: '8px',
                              border: '1px solid var(--card-border)',
                              background: 'var(--empty-state-bg)',
                              color: 'var(--text-primary)',
                              fontSize: '0.92rem'
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(p => !p)}
                            style={{
                              position: 'absolute',
                              right: '10px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer'
                            }}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Gmail Cloud Credentials */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444', padding: '0.5rem', borderRadius: '10px' }}>
                          <Mail size={18} />
                        </div>
                        <div>
                          <h4 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Google Cloud Credentials</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Enables automatic inbox scanning for statements</span>
                        </div>
                      </div>

                      {/* Direct Inputs */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                            Bank Registered Gmail Address
                          </label>
                          <input
                            type="email"
                            value={targetBankEmail}
                            onChange={(e) => handleBankEmailChange(e.target.value)}
                            placeholder="e.g. infantrichart06@gmail.com (where TMB sends emails)"
                            style={{
                              width: '100%',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '8px',
                              border: '1px solid var(--card-border)',
                              background: 'var(--empty-state-bg)',
                              color: 'var(--text-primary)',
                              fontSize: '0.85rem'
                            }}
                          />
                          <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.25rem', lineHeight: 1.4 }}>
                            Enter the specific email that receives your bank's daily e-statements (e.g. your dad's or secondary email).
                          </span>
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                              Google Client ID
                            </label>
                            {hasGoogleCredentials && (
                              <span style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Check size={12} /> Configured in Database
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            value={googleClientId}
                            onChange={(e) => handleClientIdChange(e.target.value)}
                            placeholder="e.g. 123456789-xyz.apps.googleusercontent.com"
                            style={{
                              width: '100%',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '8px',
                              border: '1px solid var(--card-border)',
                              background: 'var(--empty-state-bg)',
                              color: 'var(--text-primary)',
                              fontSize: '0.85rem'
                            }}
                          />
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                            <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                              Google Client Secret
                            </label>
                            {hasGoogleCredentials && (
                              <span style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Check size={12} /> Configured in Database
                              </span>
                            )}
                          </div>
                          <input
                            type="password"
                            value={googleClientSecret}
                            onChange={(e) => handleClientSecretChange(e.target.value)}
                            placeholder="e.g. GOCSPX-xxxxxxxxxxxxxx"
                            style={{
                              width: '100%',
                              padding: '0.65rem 0.85rem',
                              borderRadius: '8px',
                              border: '1px solid var(--card-border)',
                              background: 'var(--empty-state-bg)',
                              color: 'var(--text-primary)',
                              fontSize: '0.85rem'
                            }}
                          />
                        </div>
                      </div>

                      {/* Setup Guide Action & Toggle */}
                      <div style={{ marginTop: '0.25rem' }}>
                        <button
                          type="button"
                          onClick={() => setShowGuide(g => !g)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#3b82f6',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontSize: '0.82rem',
                            padding: 0,
                            fontWeight: 600
                          }}
                        >
                          <HelpCircle size={15} />
                          {showGuide ? 'Hide Setup Guide ▴' : 'Need help getting Client ID & Secret? View Full Guide ▾'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* ────────────────────────────────────────────────────────
                      FULL WIDTH BRIEF SETUP GUIDE
                  ──────────────────────────────────────────────────────── */}
                  {showGuide && (
                    <div className="animate-fade-in" style={{
                      width: '100%',
                      background: 'var(--empty-state-bg)',
                      border: '1px solid var(--card-border)',
                      borderRadius: '14px',
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1.25rem'
                    }}>
                      {/* Guide Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.75rem' }}>
                        <div>
                          <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
                            📋 Google Cloud Platform: Quick 4-Step Setup Guide
                          </strong>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Follow these exact brief steps to generate your Client ID & Secret.
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <a
                            href="https://console.cloud.google.com"
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              background: 'rgba(59,130,246,0.1)',
                              border: '1px solid rgba(59,130,246,0.25)',
                              color: '#3b82f6',
                              padding: '0.35rem 0.75rem',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              textDecoration: 'none'
                            }}
                          >
                            Open Google Cloud <ExternalLink size={12} />
                          </a>

                          <button
                            type="button"
                            onClick={handleDownloadGuidePdf}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                              color: '#fff',
                              border: 'none',
                              padding: '0.4rem 0.85rem',
                              borderRadius: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            <Download size={13} /> Download PDF
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowGuide(false)}
                            className="guide-close-btn"
                            title="Hide Setup Guide"
                          >
                            Close Guide ✕
                          </button>
                        </div>
                      </div>

                      {/* 4 Brief Step Cards (Full Width Grid) */}
                      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                        {/* Step 1 */}
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ background: 'var(--accent-primary)', color: '#fff', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700 }}>1</span>
                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>App Information</strong>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            • App name: <code className="setup-guide-code">Cash & UPI Tracker</code><br />
                            • User support email: <em>Select your email</em>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ background: 'var(--accent-primary)', color: '#fff', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700 }}>2</span>
                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>Audience & Publish</strong>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            • User type: Select <strong>External</strong><br />
                            • Add your Gmail under <strong>Test users</strong><br />
                            • 💡 <strong>Crucial:</strong> Click <strong style={{ color: '#10b981' }}>PUBLISH APP</strong> so your tokens never expire in 7 days!
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ background: 'var(--accent-primary)', color: '#fff', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700 }}>3</span>
                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>Enable Gmail API</strong>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            • Search: <strong style={{ color: 'var(--accent-primary)' }}>Gmail API</strong> in search bar<br />
                            • Click blue <strong>ENABLE</strong> button
                          </div>
                        </div>

                        {/* Step 4 */}
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <span style={{ background: 'var(--accent-primary)', color: '#fff', width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700 }}>4</span>
                            <strong style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>Create Credentials</strong>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            • Go to: <strong>Clients → Create Client</strong><br />
                            • Application type: <strong style={{ color: 'var(--accent-primary)' }}>Web application</strong>
                          </div>
                        </div>
                      </div>

                      {/* Wide Copy-Paste URLs Grid */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '1rem' }}>
                        {/* URL 1 */}
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            Authorized JavaScript origins:
                          </span>
                          <div className="url-copy-box">
                            <code className="url-copy-code">{window.location.origin}</code>
                            <button
                              type="button"
                              onClick={() => handleCopy(window.location.origin, 'origin')}
                              className="url-copy-btn"
                              style={{ color: copiedKey === 'origin' ? '#10b981' : undefined }}
                            >
                              {copiedKey === 'origin' ? <Check size={14} /> : <Copy size={14} />}
                              {copiedKey === 'origin' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>

                        {/* URL 2 */}
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '0.85rem 1rem' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            Authorized redirect URIs:
                          </span>
                          <div className="url-copy-box">
                            <code className="url-copy-code">{`${window.location.origin}/google-callback`}</code>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${window.location.origin}/google-callback`, 'redirect')}
                              className="url-copy-btn"
                              style={{ color: copiedKey === 'redirect' ? '#10b981' : undefined }}
                            >
                              {copiedKey === 'redirect' ? <Check size={14} /> : <Copy size={14} />}
                              {copiedKey === 'redirect' ? 'Copied!' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* Wizard Footer Controls */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1.25rem', borderTop: '1px solid var(--card-border)', flexWrap: 'wrap', gap: '1rem' }}>
                    <button
                      onClick={() => goToStep(1)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        background: 'none',
                        border: '1px solid var(--card-border)',
                        color: 'var(--text-secondary)',
                        padding: '0.65rem 1.25rem',
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        cursor: 'pointer'
                      }}
                    >
                      <ArrowLeft size={16} /> Back to Banks
                    </button>

                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <button
                        onClick={handleInitiateConnect}
                        disabled={savingSetup}
                        className="btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          color: '#fff',
                          padding: '0.65rem 1.5rem',
                          borderRadius: '8px',
                          fontSize: '0.92rem',
                          fontWeight: 600,
                          border: 'none',
                          cursor: savingSetup ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <Check size={16} />
                        {savingSetup ? 'Connecting...' : 'Click to Connect'}
                      </button>
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════
              AUTHENTICATED BANK OVERVIEW & STATEMENT RECONCILIATION
              Dynamic details extracted directly from the user's PDF statement
          ══════════════════════════════════════════════════════════════ */}
          {isConfigured && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }} className="animate-fade-in">

              {/* Dismissible Initial Inbox Sync Notice */}
              {showInitialNotice && isConfigured && (availableMonths.length > 0 || (bankOverview?.dailySummaries && bankOverview.dailySummaries.length > 0)) && (
                <div
                  className="data-card glass animate-fade-in"
                  style={{
                    padding: '0.9rem 1.25rem',
                    borderRadius: '12px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.85rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <CheckCircle2 size={20} style={{ color: '#10b981', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {statementRangeText} Now daily transactions will automatically fetch as they come tomorrow.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDismissNotice}
                    className="btn btn-success"
                    style={{
                      padding: '0.35rem 1.25rem',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    OK
                  </button>
                </div>
              )}

              {/* 2. DAILY STATEMENT RECONCILIATION TABLE (Shown when Ledger mode active) */}
              {bankViewMode === 'ledger' && bankOverview?.dailySummaries && bankOverview.dailySummaries.length > 0 && (
                <div
                  className="activity-card data-card glass animate-fade-in"
                  style={{
                    padding: 0,
                    overflow: 'hidden',
                    border: '1px solid var(--card-border)',
                    borderRadius: '14px'
                  }}
                >
                  <div className="activity-header data-header">
                    <div className="activity-title-group" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                      <div className="activity-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={18} style={{ color: '#10b981' }} />
                        <span style={{ fontSize: isMobile ? '0.92rem' : '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {isMobile ? 'Daily Statement' : 'Daily Statement (Day-by-Day Reconciliation)'}
                        </span>
                      </div>
                      <span className="activity-badge">
                        Showing {displayedDailySummaries.length} statement(s)
                      </span>
                    </div>
                    <div className="filter-wrapper" style={{ width: isMobile ? '100%' : 'auto' }}>
                      {renderLedgerFilterControls()}
                    </div>
                  </div>

                  <div className="transaction-table-container desktop-table-view" style={{ margin: 0 }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
                      <thead style={{ position: 'sticky', top: 0, zIndex: 20 }}>
                        <tr>
                          <th style={{ whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Statement Date</th>
                          <th style={{ textAlign: 'right', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Opening Balance</th>
                          <th style={{ textAlign: 'right', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Total Deposits (+)</th>
                          <th style={{ textAlign: 'right', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Total Withdrawals (-)</th>
                          <th style={{ textAlign: 'right', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Closing Balance</th>
                          <th style={{ textAlign: 'center', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 20, background: 'var(--table-header)' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedDailySummaries.map((summary, idx) => {
                          const isSelected = selectedStatement && (selectedStatement.statementDate || selectedStatement.period) === (summary.statementDate || summary.period);
                          return (
                            <tr
                              key={summary.period || idx}
                              onClick={() => setSelectedStatement(summary)}
                              className="statement-row-clickable"
                              style={{
                                cursor: 'pointer',
                                background: isSelected ? 'rgba(59, 130, 246, 0.12)' : undefined,
                                transition: 'background 0.15s ease'
                              }}
                              title="Click to view statement transaction breakdown"
                            >
                              <td style={{ fontWeight: '600', color: isSelected ? 'var(--accent-primary, #3b82f6)' : 'var(--text-primary)' }}>
                                {summary.statementDate || summary.period}
                              </td>
                              <td style={{ textAlign: 'right', color: 'var(--text-secondary)', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                                ₹{Number(summary.openingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td style={{ textAlign: 'right', fontWeight: '600', color: '#10b981', whiteSpace: 'nowrap' }}>
                                {summary.totalDeposits > 0 
                                  ? `+₹${Number(summary.totalDeposits).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                                  : '—'}
                              </td>
                              <td style={{ textAlign: 'right', fontWeight: '600', color: summary.totalWithdrawals > 0 ? '#ef4444' : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                {summary.totalWithdrawals > 0 
                                  ? `-₹${Number(summary.totalWithdrawals).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                                  : '—'}
                              </td>
                              <td style={{ textAlign: 'right', fontWeight: '700', color: '#38bdf8', fontSize: '13.5px', whiteSpace: 'nowrap' }}>
                                ₹{Number(summary.closingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.25rem',
                                    fontSize: '10.5px',
                                    fontWeight: '600',
                                    color: '#10b981',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    padding: '2px 6px',
                                    borderRadius: '12px'
                                  }}
                                >
                                  <CheckCircle2 size={10} /> Synced
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Touch-Friendly Daily Statement Ledger Feed */}
                  <div className="mobile-ledger-feed">
                    {paginatedDailySummaries.map((summary, idx) => {
                      const isSelected = selectedStatement && (selectedStatement.statementDate || selectedStatement.period) === (summary.statementDate || summary.period);
                      return (
                        <div
                          key={summary.period || idx}
                          onClick={() => setSelectedStatement(summary)}
                          className="mobile-ledger-card statement-card-clickable animate-fade-in"
                          style={{
                            cursor: 'pointer',
                            borderColor: isSelected ? 'var(--accent-primary, #3b82f6)' : undefined,
                            boxShadow: isSelected ? '0 0 0 1.5px var(--accent-primary, #3b82f6)' : undefined
                          }}
                        >
                        <div className="mobile-ledger-card-header">
                          <div className="mobile-ledger-date">
                            <Calendar size={14} style={{ color: 'var(--accent-primary)' }} />
                            <span>{summary.statementDate || summary.period}</span>
                          </div>
                          <span className="badge badge-success" style={{ fontSize: '11px', padding: '2px 8px' }}>
                            <CheckCircle2 size={10} style={{ marginRight: '3px' }} /> Synced
                          </span>
                        </div>

                        <div className="mobile-ledger-closing-row">
                          <span className="mobile-ledger-closing-label">Closing Balance</span>
                          <span className="mobile-ledger-closing-val">
                            ₹{Number(summary.closingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="mobile-ledger-flow-grid">
                          <div className="mobile-ledger-flow-item">
                            <span className="mobile-ledger-flow-lbl">Opening</span>
                            <span className="mobile-ledger-flow-num">
                              ₹{Number(summary.openingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </div>
                          <div className="mobile-ledger-flow-item">
                            <span className="mobile-ledger-flow-lbl">Deposits (+)</span>
                            <span className="mobile-ledger-flow-num" style={{ color: '#10b981' }}>
                              {summary.totalDeposits > 0 
                                ? `+₹${Number(summary.totalDeposits).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                                : '—'}
                            </span>
                          </div>
                          <div className="mobile-ledger-flow-item">
                            <span className="mobile-ledger-flow-lbl">Withdrawals (-)</span>
                            <span className="mobile-ledger-flow-num" style={{ color: summary.totalWithdrawals > 0 ? '#ef4444' : 'var(--text-secondary)' }}>
                              {summary.totalWithdrawals > 0 
                                ? `-₹${Number(summary.totalWithdrawals).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                                : '—'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  </div>

                  {/* Daily Statement Ledger Pagination */}
                  {totalLedgerEntries > 0 && (
                    <div
                      className="pagination-bar"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem 1rem',
                        borderTop: '1px solid var(--border)',
                        fontSize: '0.82rem',
                        color: 'var(--text-secondary)',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        background: 'var(--card-bg-subtle, transparent)',
                        margin: 0
                      }}
                    >
                      <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {startLedgerIdx + 1}–{endLedgerIdx} of {totalLedgerEntries} entries
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>Rows</span>
                          <select
                            value={ledgerRowsPerPage}
                            onChange={(e) => {
                              setLedgerRowsPerPage(Number(e.target.value));
                              setLedgerPage(1);
                            }}
                            style={{
                              background: 'var(--card-bg, #1e293b)',
                              color: 'var(--text-primary)',
                              border: '1px solid var(--border)',
                              borderRadius: '6px',
                              padding: '3px 8px',
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                              outline: 'none'
                            }}
                          >
                            <option value={8}>8</option>
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                          </select>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <button
                            type="button"
                            onClick={() => setLedgerPage(p => Math.max(1, p - 1))}
                            disabled={validLedgerPage <= 1}
                            style={{
                              background: 'transparent',
                              border: '1px solid var(--border)',
                              borderRadius: '6px',
                              width: '28px',
                              height: '28px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: validLedgerPage <= 1 ? 'not-allowed' : 'pointer',
                              opacity: validLedgerPage <= 1 ? 0.35 : 1,
                              color: 'var(--text-primary)'
                            }}
                            title="Previous Page"
                          >
                            <ChevronLeft size={16} />
                          </button>

                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', minWidth: '40px', textAlign: 'center' }}>
                            {validLedgerPage} / {totalLedgerPages}
                          </span>

                          <button
                            type="button"
                            onClick={() => setLedgerPage(p => Math.min(totalLedgerPages, p + 1))}
                            disabled={validLedgerPage >= totalLedgerPages}
                            style={{
                              background: 'transparent',
                              border: '1px solid var(--border)',
                              borderRadius: '6px',
                              width: '28px',
                              height: '28px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: validLedgerPage >= totalLedgerPages ? 'not-allowed' : 'pointer',
                              opacity: validLedgerPage >= totalLedgerPages ? 0.35 : 1,
                              color: 'var(--text-primary)'
                            }}
                            title="Next Page"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 4. STATEMENT TRANSACTIONS TABLE (Shown when All Transactions mode active) */}
              {bankViewMode === 'transactions' && (
                <TransactionsTable
                  title="All Bank & UPI Transactions"
                  badge={`Showing ${displayedAutoTransactions.length} transaction(s)`}
                  transactions={displayedAutoTransactions}
                  loading={txLoading}
                  onDelete={handleDeleteTransaction}
                  onEditComplete={refreshAllData}
                  filterElement={renderTxFilterControls()}
                  isBankSyncTable={true}
                />
              )}
            </div>
          )}

        </div>
      )}

      {/* ─── MANUAL ENTRY TAB (Preserved for Cash & Quick Add) ─── */}
      {mainTab === 'manual' && (
        <div className="main-content cash-view-content animate-fade-in">
          <div className="action-cards">
            <div className="cash-tab-toggle-group">
              <button
                className={`btn cash-tab-btn ${subTab === 'add' ? 'btn-success' : ''}`}
                style={{ flex: 1, background: subTab === 'add' ? 'var(--success)' : 'var(--empty-state-bg)', color: subTab === 'add' ? 'white' : 'var(--text-primary)' }}
                onClick={() => setSubTab('add')}
              >
                Add Money
              </button>
              <button
                className={`btn cash-tab-btn ${subTab === 'spend' ? 'btn-danger' : ''}`}
                style={{ flex: 1, background: subTab === 'spend' ? 'var(--danger)' : 'var(--empty-state-bg)', color: subTab === 'spend' ? 'white' : 'var(--text-primary)' }}
                onClick={() => setSubTab('spend')}
              >
                Spend Money
              </button>
            </div>
            <TransactionForm
              onTransactionComplete={refreshAllData}
              type={subTab === 'spend' ? 'debit' : 'credit'}
              hideToggle={true}
              fixedWallet="UPI"
            />
          </div>
          <div className="data-cards">
            <TransactionsTable
              title={`Recent Manual UPI ${subTab === 'spend' ? 'Expenses' : 'Income'}`}
              transactions={transactions.filter(tx => tx.wallet === 'UPI' && (!tx.entryMode || tx.entryMode === 'manual') && tx.type === (subTab === 'spend' ? 'debit' : 'credit'))}
              loading={txLoading}
              onDelete={handleDeleteTransaction}
              onEditComplete={refreshAllData}
              hideWallet={true}
            />
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          SECURE GMAIL ACCESS & PRIVACY CONSENT MODAL
      ══════════════════════════════════════════════════════════════ */}
      {showConsentModal && (
        <div className="consent-modal-backdrop" onClick={() => !savingSetup && setShowConsentModal(false)}>
          <div className="consent-modal-card" onClick={e => e.stopPropagation()} style={{ padding: 'clamp(1.1rem, 3vw, 2rem)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '1rem' }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                background: 'rgba(16,185,129,0.12)',
                border: '1px solid rgba(16,185,129,0.3)',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <ShieldCheck size={26} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text-primary)' }}>
                  Secure Gmail Access & Bank Sync Authorization
                </h3>
                <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Tamilnad Mercantile Bank (TMB) E-Statement Automation Protocol
                </p>
              </div>
            </div>

            {/* Information Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div className="consent-info-card">
                <span style={{ fontSize: '1.1rem' }}>🔒</span>
                <div>
                  <strong style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>Strictly Read-Only Access (`gmail.readonly`)</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    The system only searches for emails with subject <code>"TMB Daily E-Statement"</code>. It cannot compose, send, or delete any emails, nor access personal conversations.
                  </div>
                </div>
              </div>

              <div className="consent-info-card">
                <span style={{ fontSize: '1.1rem' }}>🛡️</span>
                <div>
                  <strong style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>100% Private Local Processing</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    Statements are decrypted in-memory. Your financial data stays in your personal database and is never shared, sold, or synced with external advertisers.
                  </div>
                </div>
              </div>

              <div className="consent-info-card">
                <span style={{ fontSize: '1.1rem' }}>⚡</span>
                <div>
                  <strong style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>Automated UPI & Bank Reconciliation</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    Incoming debits, credits, and live bank balance will be extracted daily so your expense charts are always up to date.
                  </div>
                </div>
              </div>

              <div className="consent-info-card">
                <span style={{ fontSize: '1.1rem' }}>🔄</span>
                <div>
                  <strong style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>Revoke Access Anytime</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.5 }}>
                    You have full sovereignty. You can disconnect bank sync or delete saved credentials at any time in one click.
                  </div>
                </div>
              </div>
            </div>

            {/* Consent Tick Box */}
            <div
              style={{
                background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.25)',
                borderRadius: '10px',
                padding: '0.85rem 1rem',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.75rem',
                cursor: 'pointer'
              }}
              onClick={() => setConsentAgreed(a => !a)}
            >
              <input
                type="checkbox"
                id="consent-check"
                checked={consentAgreed}
                onChange={e => setConsentAgreed(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: '#10b981', cursor: 'pointer', marginTop: '2px' }}
                onClick={e => e.stopPropagation()}
              />
              <label htmlFor="consent-check" style={{ fontSize: '0.84rem', color: 'var(--text-primary)', cursor: 'pointer', lineHeight: 1.5, userSelect: 'none' }}>
                <strong>I understand and authorize secure read-only Gmail access</strong> for automated TMB daily bank statement synchronization to my expense tracker.
              </label>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setShowConsentModal(false)}
                disabled={savingSetup}
                style={{
                  background: 'none',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-secondary)',
                  padding: '0.65rem 1.25rem',
                  borderRadius: '8px',
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmAuthorization}
                disabled={!consentAgreed || savingSetup}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: consentAgreed
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'rgba(100,116,139,0.3)',
                  color: consentAgreed ? '#fff' : 'rgba(255,255,255,0.4)',
                  padding: '0.65rem 1.5rem',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  border: 'none',
                  cursor: !consentAgreed || savingSetup ? 'not-allowed' : 'pointer',
                  boxShadow: consentAgreed ? '0 4px 15px rgba(16,185,129,0.3)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {savingSetup ? 'Redirecting to Google...' : 'Authorize & Continue to Google'}
                <ArrowRight size={16} />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          LOGIN SUCCESS CELEBRATION MODAL (Vibrant Green Animation)
      ══════════════════════════════════════════════════════════════ */}
      {showSuccessAnimation && (
        <div className="consent-modal-backdrop">
          <div className="success-celebration-card">
            {/* Glowing Ring with Checkmark */}
            <div className="success-glow-ring">
              <CheckCircle2 size={46} color="#10b981" />
            </div>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'rgba(16,185,129,0.15)',
              border: '1px solid rgba(16,185,129,0.3)',
              color: '#10b981',
              padding: '0.3rem 0.85rem',
              borderRadius: '20px',
              fontSize: '0.82rem',
              fontWeight: 700,
              marginBottom: '0.75rem'
            }}>
              <Sparkles size={14} /> CONNECTION & LOGIN SUCCESSFUL
            </div>

            <h2 style={{ fontSize: '1.5rem', color: '#fff', margin: '0 0 0.5rem 0', fontWeight: 800 }}>
              TMB Bank Auto-Sync Connected!
            </h2>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '0 0 1.25rem 0', lineHeight: 1.6 }}>
              Secure read-only Gmail access granted. Daily e-statements will be decrypted and synced automatically.
            </p>

            {/* Details Pills */}
            <div style={{
              background: 'rgba(15,23,42,0.5)',
              border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              fontSize: '0.82rem',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                <span className="pulse-dot-green" />
                <strong>Bank Account:</strong> Tamilnad Mercantile Bank (TMB)
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                <Mail size={13} style={{ color: '#38bdf8' }} />
                <strong>Linked Email:</strong> {targetBankEmail || googleEmail || currentUser?.email}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                <Clock size={13} style={{ color: '#10b981' }} />
                <strong>Sync Schedule:</strong> Today at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Daily 10:00 AM
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', fontSize: '0.78rem', color: '#10b981', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Sparkles size={13} /> Redirecting to live statement view...
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          OPTION 2: CENTERED STATEMENT DETAILS POPUP MODAL (Zero Emojis)
          Focused deep dive into the selected statement date's transactions
      ══════════════════════════════════════════════════════════════ */}
      {selectedStatement && (
        <div
          className="statement-modal-backdrop animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedStatement(null);
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            className="statement-modal-card animate-scale-up"
            style={{
              background: 'var(--card-bg, #1e293b)',
              border: '1px solid var(--card-border, rgba(255, 255, 255, 0.12))',
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
              maxWidth: '540px',
              width: '100%',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* 1. Modal Header */}
            <div
              style={{
                padding: '1.1rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--border)',
                gap: '0.75rem',
                background: 'var(--card-bg-subtle, rgba(255, 255, 255, 0.02))'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    background: 'rgba(59, 130, 246, 0.12)',
                    border: '1px solid rgba(59, 130, 246, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <FileText size={18} style={{ color: '#3b82f6' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {selectedStatement.statementDate || selectedStatement.period}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '11px',
                        fontWeight: 600,
                        color: '#10b981',
                        background: 'rgba(16, 185, 129, 0.1)',
                        padding: '2px 7px',
                        borderRadius: '12px'
                      }}
                    >
                      <CheckCircle2 size={11} /> Synced
                    </span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {selectedStatementTxns.length} {selectedStatementTxns.length === 1 ? 'Transaction' : 'Transactions'} Recorded
                  </span>
                </div>
              </div>

              {/* Dismiss Button */}
              <button
                type="button"
                onClick={() => setSelectedStatement(null)}
                style={{
                  background: 'var(--border, rgba(255, 255, 255, 0.08))',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'var(--text-secondary)',
                  width: 32,
                  height: 32,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.15s ease'
                }}
                title="Close dialog (Esc)"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* 2. One-Line Financial Strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                padding: '0.75rem 1.25rem',
                background: 'var(--table-header, rgba(255, 255, 255, 0.02))',
                borderBottom: '1px solid var(--border)',
                gap: '0.5rem',
                fontSize: '0.82rem',
                textAlign: 'center'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Deposits</span>
                <span style={{ fontWeight: 700, color: '#10b981' }}>
                  {selectedStatement.totalDeposits > 0 
                    ? `+₹${Number(selectedStatement.totalDeposits).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                    : '₹0.00'}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Withdrawals</span>
                <span style={{ fontWeight: 700, color: selectedStatement.totalWithdrawals > 0 ? '#ef4444' : 'var(--text-secondary)' }}>
                  {selectedStatement.totalWithdrawals > 0 
                    ? `-₹${Number(selectedStatement.totalWithdrawals).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                    : '₹0.00'}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Closing Balance</span>
                <span style={{ fontWeight: 800, color: '#38bdf8' }}>
                  ₹{Number(selectedStatement.closingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* 3. Transaction Items Feed */}
            <div
              style={{
                padding: '1rem 1.25rem',
                overflowY: 'auto',
                maxHeight: '400px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem'
              }}
            >
              {selectedStatementTxns.length > 0 ? (
                selectedStatementTxns.map((tx, idx) => {
                  const isIncome = (tx.type === 'income' || tx.type === 'deposit' || tx.type === 'credit');
                  const cleanTitle = getCleanPayee(tx);
                  const timeStr = getDisplayTime(tx);
                  const refNumber = getRefNo(tx);
                  return (
                    <div
                      key={tx._id || tx.id || idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem 0.9rem',
                        borderRadius: '10px',
                        background: 'var(--card-bg-subtle, rgba(255, 255, 255, 0.02))',
                        border: '1px solid var(--border)',
                        gap: '0.75rem'
                      }}
                    >
                      {/* Left Side: Icon & Details */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: isIncome ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                            border: `1px solid ${isIncome ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          {isIncome ? (
                            <ArrowDownLeft size={16} style={{ color: '#10b981' }} />
                          ) : (
                            <ArrowUpRight size={16} style={{ color: '#ef4444' }} />
                          )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: '2px' }}>
                          <span
                            style={{
                              fontWeight: 600,
                              fontSize: '0.88rem',
                              color: 'var(--text-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                            title={cleanTitle}
                          >
                            {cleanTitle}
                          </span>

                          {tx.aiDescription && (
                            <span
                              style={{
                                fontSize: '0.74rem',
                                color: 'var(--text-secondary)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                              title={tx.note || tx.aiDescription}
                            >
                              {tx.aiDescription}
                            </span>
                          )}

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              fontSize: '0.75rem',
                              color: 'var(--text-secondary)',
                              flexWrap: 'wrap'
                            }}
                          >
                            {timeStr && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Clock size={11} /> {timeStr}
                              </span>
                            )}
                            {refNumber && (
                              <span>• Ref: {refNumber}</span>
                            )}
                            {tx.category && (
                              <span
                                style={{
                                  fontSize: '10px',
                                  padding: '1px 5px',
                                  borderRadius: '4px',
                                  background: 'rgba(255, 255, 255, 0.06)',
                                  color: 'var(--text-secondary)'
                                }}
                              >
                                {tx.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Amount & Post-Transaction Balance */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0, gap: '2px' }}>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: '0.95rem',
                            color: isIncome ? '#10b981' : '#ef4444',
                            fontFamily: 'monospace'
                          }}
                        >
                          {isIncome ? '+' : '-'}₹{Number(tx.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        {(tx.balance !== undefined && tx.balance !== null && !isNaN(tx.balance)) && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                            Bal: ₹{Number(tx.balance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Reconciled Summary Card when no raw transactions exist for this date */
                <div
                  style={{
                    padding: '1.75rem 1.25rem',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.6rem',
                    background: 'var(--empty-state-bg, rgba(255, 255, 255, 0.01))',
                    border: '1px dashed var(--border)',
                    borderRadius: '12px'
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      background: 'rgba(16, 185, 129, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#10b981'
                    }}
                  >
                    <CheckCircle2 size={22} />
                  </div>
                  <strong style={{ fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                    Reconciled Daily Statement Record
                  </strong>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0, maxWidth: '380px', lineHeight: 1.5 }}>
                    Opening balance was ₹{Number(selectedStatement.openingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} and reconciled to ₹{Number(selectedStatement.closingBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} closing balance via bank PDF sync.
                  </p>
                </div>
              )}
            </div>

            {/* 4. Modal Footer */}
            <div
              style={{
                padding: '0.85rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                borderTop: '1px solid var(--border)',
                background: 'var(--card-bg-subtle, rgba(255, 255, 255, 0.02))',
                gap: '0.75rem'
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                <Building2 size={13} style={{ color: '#818cf8', flexShrink: 0 }} />
                <span>TMB Bank Account •••• {bankOverview?.accountNo ? (bankOverview.accountNo.replace(/^X+/, '') || bankOverview.accountNo.slice(-5)) : '300005'}</span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStatement(null)}
                className="btn"
                style={{
                  padding: '0.35rem 1.15rem',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  borderRadius: '8px',
                  background: 'var(--border, rgba(255, 255, 255, 0.1))',
                  color: 'var(--text-primary)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── ADD / MANAGE TMB BANK ACCOUNTS MODAL ─── */}
      {showAddAccountModal && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddAccountModal(false); }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            className="glass animate-fade-in"
            style={{
              width: '100%',
              maxWidth: '480px',
              maxHeight: '90dvh',
              overflowY: 'auto',
              background: 'var(--card-bg, #ffffff)',
              border: '1px solid var(--card-border, #e2e8f0)',
              borderRadius: '18px',
              padding: '1.25rem 1.35rem',
              boxShadow: '0 24px 50px rgba(0, 0, 0, 0.25)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Add / Manage Bank Accounts
                </h3>
                <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Link multiple TMB accounts from your connected Gmail inbox
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAccountModal(false)}
                style={{
                  background: 'var(--empty-state-bg)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '8px',
                  width: '28px',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Bank Selection Strip (TMB active, others Feature Enhancement) */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ fontSize: '0.76rem', marginBottom: '0.4rem', display: 'block' }}>Select Bank</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))', gap: '0.45rem' }}>
                {SUPPORTED_BANKS.map(b => (
                  <div
                    key={b.id}
                    style={{
                      padding: '0.48rem 0.6rem',
                      borderRadius: '10px',
                      border: b.active ? '1.5px solid #10b981' : '1px solid var(--card-border)',
                      background: b.active ? 'rgba(16, 185, 129, 0.08)' : 'var(--empty-state-bg)',
                      opacity: b.active ? 1 : 0.65,
                      cursor: b.active ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-primary)' }}>{b.shortName}</div>
                    <div style={{ fontSize: '0.64rem', fontWeight: 600, color: b.active ? '#10b981' : 'var(--text-muted)', marginTop: '2px' }}>
                      {b.active ? '✓ Active Now' : 'Feature Enhancement'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSaveNewAccount} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.76rem' }}>Last 4 Digits of A/c *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 0005"
                    maxLength={4}
                    value={newAccLast4}
                    onChange={(e) => setNewAccLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    style={{ fontSize: '0.84rem' }}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.76rem' }}>Nickname (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Daddy Main"
                    maxLength={24}
                    value={newAccNickname}
                    onChange={(e) => setNewAccNickname(e.target.value)}
                    style={{ fontSize: '0.84rem' }}
                  />
                </div>
              </div>

              <div>
                <label className="form-label" style={{ fontSize: '0.76rem' }}>Statement PDF Password *</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter TMB Customer ID / PDF password"
                  value={newAccPassword}
                  onChange={(e) => setNewAccPassword(e.target.value)}
                  style={{ fontSize: '0.84rem' }}
                />
              </div>

              {addAccountError && (
                <div style={{ fontSize: '0.76rem', color: '#ef4444', background: 'rgba(239, 68, 68, 0.08)', padding: '0.45rem 0.65rem', borderRadius: '8px' }}>
                  {addAccountError}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingAccount}
                style={{ padding: '0.5rem 1rem', fontSize: '0.84rem', fontWeight: 600, borderRadius: '10px' }}
              >
                {savingAccount ? 'Adding Account...' : '+ Save & Sync TMB Account'}
              </button>
            </form>

            {/* Linked Accounts List */}
            {bankAccounts.length > 0 && (
              <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--card-border)' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.45rem', textTransform: 'uppercase' }}>
                  Linked Accounts ({bankAccounts.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {bankAccounts.map(acc => (
                    <div
                      key={acc.last4}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.45rem 0.65rem',
                        borderRadius: '9px',
                        background: 'var(--empty-state-bg)',
                        border: '1px solid var(--card-border)',
                        fontSize: '0.78rem'
                      }}
                    >
                      <div>
                        <strong style={{ color: 'var(--text-primary)' }}>{acc.nickname || `TMB ••••${acc.last4}`}</strong>
                        <span style={{ color: 'var(--text-muted)', marginLeft: '0.4rem' }}>({acc.accountNo || `••••${acc.last4}`})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {acc.latestClosingBalance !== null && acc.latestClosingBalance !== undefined && (
                          <span style={{ fontWeight: 700, color: '#10b981' }}>
                            ₹{Number(acc.latestClosingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        )}
                        {bankAccounts.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAccount(acc.last4)}
                            title="Remove account"
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px', display: 'inline-flex' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default UpiView;
