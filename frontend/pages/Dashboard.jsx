import { ArrowRight, AudioLines, Hand, History, MessageSquareText, Mic, ShieldCheck, Sparkles } from 'lucide-react'
import HistoryRow from '../components/HistoryRow.jsx'

function Dashboard({ onNavigate, history }) {
  return (
    <div className="page-content dashboard-page">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> RUANG PERSONALMU</span>
          <h1>Selamat Datang<br />di <span>BISARA.</span></h1>
          <p>Teknologi yang membantu setiap percakapan terasa lebih dekat, jelas, dan dipahami.</p>
          <button className="button button-hero welcome-cta" type="button" onClick={() => onNavigate('sign')}>Mulai percakapan <ArrowRight size={16} /></button>
        </div>
        <div className="welcome-visual" aria-hidden="true">
          <div className="welcome-orbit welcome-orbit-one" /><div className="welcome-orbit welcome-orbit-two" />
          <div className="welcome-hand"><Hand size={105} strokeWidth={1.1} /></div>
          <span className="welcome-float welcome-float-one"><Sparkles size={16} /></span>
          <span className="welcome-float welcome-float-two"><MessageSquareText size={17} /></span>
          <div className="welcome-message"><span className="message-pulse" /><span><small>RUANG TERBUKA</small><strong>Mulai ceritamu hari ini.</strong></span></div>
        </div>
        <div className="welcome-orb-decoration" />
      </section>

      <div className="dashboard-section-heading"><div><span className="section-kicker">PILIH PENGALAMAN</span><h2>Bagaimana kamu ingin berkomunikasi?</h2></div><span><ShieldCheck size={15} /> Dirancang inklusif</span></div>
      <div className="dashboard-cards">
        <button className="dashboard-card sign-card" type="button" onClick={() => onNavigate('sign')}>
          <div className="dashboard-card-top"><span className="dash-icon"><Hand size={23} /></span><span className="card-index">01</span></div>
          <span className="dash-label">VISUAL · BAHASA ISYARAT</span><strong>Isyarat ke Teks</strong><p>Terjemahkan gerakan tangan menjadi teks dan suara. Bahasa tubuhmu, kini lebih mudah dipahami.</p>
          <span className="dash-card-action">Buka penerjemah <ArrowRight size={16} /></span><span className="card-decoration"><Hand size={130} strokeWidth={.9} /></span>
        </button>
        <button className="dashboard-card voice-card" type="button" onClick={() => onNavigate('voice')}>
          <div className="dashboard-card-top"><span className="dash-icon"><Mic size={23} /></span><span className="card-index">02</span></div>
          <span className="dash-label">AUDIO · TRANSKRIPSI LANGSUNG</span><strong>Suara ke Teks</strong><p>Ubah percakapan menjadi tulisan secara langsung agar setiap orang bisa ikut terhubung.</p>
          <span className="dash-card-action">Mulai transkripsi <ArrowRight size={16} /></span><span className="card-decoration voice-decoration"><AudioLines size={132} strokeWidth={.9} /></span>
        </button>
      </div>
      <section className="dashboard-bottom">
        <div className="dashboard-activity">
          <div className="activity-heading"><div><span className="section-kicker">AKTIVITAS TERBARU</span><h2>Jejak percakapan</h2></div><button type="button" onClick={() => onNavigate('history')}>Lihat semua <ArrowRight size={14} /></button></div>
          {history.length ? history.slice(0, 3).map((item) => <HistoryRow key={item.id} item={item} />) : <div className="activity-empty"><span><History size={19} /></span><p>Belum ada aktivitas. Riwayat percakapanmu akan muncul di sini.</p></div>}
        </div>
        <div className="dashboard-aside-note"><span className="aside-note-icon"><ShieldCheck size={19} /></span><span className="section-kicker">RUANG YANG AMAN</span><strong>Privasi percakapanmu tetap terjaga.</strong><p>Gunakan izin kamera dan mikrofon hanya saat kamu siap. Kendali selalu ada di tanganmu.</p></div>
      </section>
    </div>
  )
}

export default Dashboard
