import { useCallback, useEffect, useRef, useState } from 'react'
import { onAuthStateChanged, signOut, updateProfile } from 'firebase/auth'
import { ChevronRight, HeartHandshake, X } from 'lucide-react'
import { auth } from './features/auth/firebase.js'
import { loginWithGoogle } from './features/auth/authService.js'
import { navigation, pagePaths, pathPages } from './app/navigation.js'
import { ACCOUNT_STORAGE_KEY, readSavedAccounts } from './features/auth/accountStorage.js'
import { SIGN_AUDIO_PATHS } from './features/voice/config.js'
import { speakIndonesian } from './features/voice/transcript.js'
import Login from './features/auth/Login.jsx'
import { useVoiceTranscription } from './features/voice/useVoiceTranscription.js'
import AccountCenter from './components/AccountCenter.jsx'
import Brand from './components/Brand.jsx'
import AboutPage from './pages/AboutPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import GestureGuidePage from './pages/GestureGuidePage.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import SignWorkspace from './pages/SignWorkspace.jsx'
import VoiceWorkspace from './pages/VoiceWorkspace.jsx'
import './styles/App.css'

function App() {
  const [page, setPage] = useState(() => pathPages[window.location.pathname] || 'dashboard')
  const [user, setUser] = useState(auth.currentUser)
  const [accountOpen, setAccountOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('bisara-theme') === 'dark' ? 'dark' : 'light')
  const [savedAccounts, setSavedAccounts] = useState(readSavedAccounts)
  const [nameDraft, setNameDraft] = useState('')
  const [accountBusy, setAccountBusy] = useState(false)
  const [accountMessage, setAccountMessage] = useState('')
  const [loginDestination, setLoginDestination] = useState('dashboard')
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [cameraFacing, setCameraFacing] = useState('environment')
  const [history, setHistory] = useState([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const onVoiceSessionComplete = useCallback((finalText) => {
    setHistory((items) => [{ text: finalText, time: 'Baru saja', kind: 'suara', id: Date.now() }, ...items].slice(0, 20))
  }, [])
  const {
    listening,
    startingRecording,
    transcript,
    voiceStatus,
    voiceError,
    isActive: isVoiceActive,
    startListening,
    stopListening,
    clearTranscript,
  } = useVoiceTranscription(onVoiceSessionComplete, setNotice)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const signAudioQueueRef = useRef(Promise.resolve())



  useEffect(() => {
    if (page === 'sign' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [cameraOn, page])

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('bisara-theme', theme)
  }, [theme])

  useEffect(() => {
    if (!user?.uid) return
    const account = { uid: user.uid, email: user.email || '', displayName: user.displayName || '', photoURL: user.photoURL || '' }
    setSavedAccounts((accounts) => {
      const updated = [account, ...accounts.filter((item) => item.uid !== account.uid)]
      localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [user])

  useEffect(() => {
    if (accountOpen) {
      setNameDraft(user?.displayName || '')
      setAccountMessage('')
    }
  }, [accountOpen, user])

  useEffect(() => {
    const handlePopState = () => {
      if (isVoiceActive()) stopListening()
      setPage(pathPages[window.location.pathname] || 'landing')
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [isVoiceActive, stopListening])

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  const navigate = (nextPage) => {
    if (nextPage !== 'voice' && isVoiceActive()) stopListening()
    setPage(nextPage)
    window.history.pushState({}, '', pagePaths[nextPage] || '/')
    setMobileMenuOpen(false)
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const requestLogin = (destination = 'dashboard') => {
    setLoginDestination(destination)
    navigate('login')
  }

  const playSignAudio = useCallback((label) => {
    const audioPath = SIGN_AUDIO_PATHS[label]
    if (!audioPath) {
      setNotice(`Rekaman suara untuk kata "${label}" belum disiapkan.`)
      return
    }

    const fileName = audioPath.split('/').pop()
    signAudioQueueRef.current = signAudioQueueRef.current.catch(() => {}).then(() => new Promise((resolve) => {
      const audio = new Audio(audioPath)
      let finished = false
      const finish = (message = '') => {
        if (finished) return
        finished = true
        if (message) setNotice(message)
        resolve()
      }
      audio.addEventListener('ended', () => finish(), { once: true })
      audio.addEventListener('error', () => finish(`Rekaman belum ada atau tidak bisa dibuka: public/audio/signs/${fileName}`), { once: true })
      audio.play().catch((error) => finish(error.name === 'NotAllowedError'
        ? 'Browser memblokir audio otomatis. Tekan tombol Dengarkan untuk memutar rekaman.'
        : `Audio gagal diputar. Periksa file public/audio/signs/${fileName}.`))
    }))
  }, [])

  const handleSignPrediction = useCallback(({ label, text, confidence }) => {
    playSignAudio(label)
    setHistory((items) => {
      if (items[0]?.kind === 'isyarat' && items[0]?.text === text) return items
      return [{ text, confidence, time: 'Baru saja', kind: 'isyarat', id: Date.now() }, ...items].slice(0, 20)
    })
  }, [playSignAudio])

  const startCamera = async () => {
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Browser ini belum mendukung akses kamera.')
      return
    }
    try {
     streamRef.current?.getTracks().forEach((track) => track.stop())
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: cameraFacing },
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
     if (videoRef.current) videoRef.current.srcObject = stream
    } catch (error) {
      setCameraError(error.name === 'NotAllowedError'
        ? 'Izin kamera belum diberikan. Periksa pengaturan browser Anda.'
        : 'Kamera tidak dapat diakses. Pastikan kamera terhubung dan coba lagi.')
    }
  }

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  const switchCamera = async () => {
    const nextFacing = cameraFacing === 'user' ? 'environment' : 'user'
    setCameraFacing(nextFacing)
    if (!cameraOn) return
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraOn(false)
    setCameraError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { exact: nextFacing },
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 },
        },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      if (videoRef.current) videoRef.current.srcObject = stream
    } catch (error) {
      setCameraError(error.name === 'OverconstrainedError'
        ? 'Perangkat ini tidak menyediakan kamera dengan arah tersebut.'
        : 'Kamera tidak dapat dialihkan. Coba aktifkan ulang kamera.')
    }
  }



  const copyText = async (text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setNotice('Teks berhasil disalin.')
    } catch {
      setNotice('Tidak dapat menyalin teks. Periksa izin clipboard browser.')
    }
  }

  const accountName = user?.displayName?.trim() || user?.email?.split('@')[0] || 'Pengunjung'
  const accountInitial = accountName.charAt(0).toLocaleUpperCase('id-ID')

  const saveAccountName = async (event) => {
    event.preventDefault()
    const nextName = nameDraft.trim()
    if (!auth.currentUser || !nextName) return
    setAccountBusy(true)
    setAccountMessage('')
    try {
      await updateProfile(auth.currentUser, { displayName: nextName })
      setUser({ ...auth.currentUser })
      setAccountMessage('Nama tampilan BISARA berhasil diperbarui.')
    } catch {
      setAccountMessage('Nama belum dapat diperbarui. Periksa koneksi lalu coba lagi.')
    } finally {
      setAccountBusy(false)
    }
  }

  const addGoogleAccount = async (loginHint = '') => {
    setAccountBusy(true)
    setAccountMessage('')
    try {
      await loginWithGoogle({ rememberMe: true, loginHint, forceAccountChooser: true })
      setAccountMessage('Akun Google berhasil ditambahkan.')
    } catch (error) {
      setAccountMessage(error.message || 'Tidak dapat menambahkan akun Google.')
    } finally {
      setAccountBusy(false)
    }
  }

  const handleAccountSignOut = async () => {
    setAccountBusy(true)
    try {
      await signOut(auth)
      setAccountOpen(false)
      navigate('login')
    } catch {
      setAccountMessage('Tidak dapat keluar dari akun. Coba lagi.')
    } finally {
      setAccountBusy(false)
    }
  }

  const speakText = (text) => {
    if (!speakIndonesian(text)) {
      setNotice('Voice Bahasa Indonesia belum tersedia di browser/perangkat ini. Pasang voice TTS Bahasa Indonesia (Andika), lalu coba lagi.')
    }
  }

  if (page === 'landing') {
    return <LandingPage onNavigate={navigate} onRequestLogin={requestLogin} mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} />
  }

  if (page === 'login' || page === 'register') {
    return <Login onNavigate={navigate} redirectTo={loginDestination} />
  }

  return (
    <div className={`app-shell ${theme === 'dark' ? 'theme-dark' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-brand-wrap"><Brand onClick={() => navigate('dashboard')} /><span className="brand-caption">AI ACCESSIBILITY</span></div>
        <div className="sidebar-section-label">MENU UTAMA</div>
        <nav className="side-nav" aria-label="Navigasi utama">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              className={`side-link ${page === id ? 'active' : ''}`}
              key={id}
              onClick={() => navigate(id)}
              type="button"
              aria-current={page === id ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={1.85} />
              <span>{label}</span>
              {page === id && <ChevronRight className="nav-chevron" size={16} />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <span className="promo-icon"><HeartHandshake size={18} /></span>
            <strong>Komunikasi milik semua.</strong>
            <p>Bersama membangun ruang yang lebih inklusif.</p>
          </div>
          <button className="sidebar-profile" type="button" aria-label="Buka pengelola akun dan pengaturan" onClick={() => setAccountOpen(true)}>
            {user?.photoURL ? <img className="profile-avatar" src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span className="profile-avatar">{accountInitial}</span>}
            <span className="profile-copy"><strong>{accountName}</strong><small>{user?.email || 'Belum masuk'}</small></span>
            <span className={`profile-dot ${user ? '' : 'profile-dot-off'}`} aria-label={user ? 'Akun Google aktif' : 'Belum masuk'} />
          </button>
        </div>
      </aside>

      <div className="mobile-topbar">
        <Brand onClick={() => navigate('dashboard')} />
        <button className="icon-button mobile-menu-button" type="button" aria-label="Buka navigasi" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={20} /> : <span className="menu-lines" />}
        </button>
        {mobileMenuOpen && (
          <nav className="mobile-nav" aria-label="Navigasi utama">
            {navigation.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => navigate(id)} className={page === id ? 'active' : ''}>
                <Icon size={18} /> {label}
              </button>
            ))}
          </nav>
        )}
      </div>

      <main className="workspace">
        <header className="workspace-top">
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{navigation.find((item) => item.id === page)?.label}</strong></div>
          <div className="header-actions">
            <span className="workspace-live"><span /> RUANG AMAN & PRIVAT</span>
            <button className="header-avatar account-trigger" type="button" aria-label="Buka pengelola akun" onClick={() => setAccountOpen(true)}>
              {user?.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : accountInitial}
            </button>
          </div>
        </header>

        <div className="page-transition" key={page}>
          {page === 'dashboard' && <Dashboard onNavigate={navigate} history={history} />}
          {page === 'sign' && (
            <SignWorkspace
              cameraOn={cameraOn}
              cameraError={cameraError}
              cameraFacing={cameraFacing}
              videoRef={videoRef}
              startCamera={startCamera}
              stopCamera={stopCamera}
              switchCamera={switchCamera}
              history={history}
              notice={notice}
              setNotice={setNotice}
              onSpeak={playSignAudio}
              onCopy={copyText}
              onPrediction={handleSignPrediction}
            />
          )}
          {page === 'gestures' && <GestureGuidePage onNavigate={navigate} />}
          {page === 'voice' && (
            <VoiceWorkspace
              listening={listening}
              startingRecording={startingRecording}
              transcript={transcript}
              voiceStatus={voiceStatus}
              voiceError={voiceError}
              browserMode={!import.meta.env.DEV}
              clearTranscript={clearTranscript}
              startListening={startListening}
              stopListening={stopListening}
              speakText={speakText}
              copyText={copyText}
              notice={notice}
            />
          )}
          {page === 'history' && <HistoryPage history={history} onNavigate={navigate} onClear={() => setHistory([])} onCopy={copyText} notice={notice} />}
          {page === 'about' && <AboutPage onNavigate={navigate} />}
        </div>
      </main>
      {accountOpen && <AccountCenter
        user={user}
        theme={theme}
        setTheme={setTheme}
        savedAccounts={savedAccounts}
        onAddAccount={addGoogleAccount}
        onSaveName={saveAccountName}
        onSignOut={handleAccountSignOut}
        nameDraft={nameDraft}
        setNameDraft={setNameDraft}
        busy={accountBusy}
        message={accountMessage}
        onClose={() => setAccountOpen(false)}
      />}
    </div>
  )
}

export default App
