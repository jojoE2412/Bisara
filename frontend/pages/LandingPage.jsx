import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Check, ChevronRight, Hand, HeartHandshake, Languages, MessageSquareText, Mic, ShieldCheck, Sparkles, Waves, X, Zap } from 'lucide-react'
import Brand from '../components/Brand.jsx'

function LandingPage({ onNavigate, onRequestLogin, mobileMenuOpen, setMobileMenuOpen }) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <Brand onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
          <nav className={`landing-links ${mobileMenuOpen ? 'open' : ''}`} aria-label="Navigasi halaman">
            <a href="#fitur" onClick={() => setMobileMenuOpen(false)}>Fitur</a>
            <a href="#cara-kerja" onClick={() => setMobileMenuOpen(false)}>Cara kerja</a>
            <a href="#tentang" onClick={() => setMobileMenuOpen(false)}>Tentang kami</a>
          </nav>
          <button className="button button-dark landing-signin" type="button" onClick={() => onRequestLogin('dashboard')}>Masuk ke aplikasi <ArrowRight size={16} /></button>
          <button className="icon-button landing-menu-button" type="button" aria-label="Buka navigasi" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={20} /> : <span className="menu-lines" />}
          </button>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-glow landing-glow-one" /><div className="landing-glow landing-glow-two" />
          <div className="landing-container hero-layout">
            <div className="hero-copy">
              <span className="hero-badge"><span className="badge-spark"><Sparkles size={13} /></span> BAHASA YANG MENGHUBUNGKAN KITA</span>
              <h1>Komunikasi<br />Tanpa Batas,<br /><span>Untuk Semua.</span></h1>
              <p className="hero-description">BISARA menyatukan bahasa isyarat, suara, dan teks lewat fitur aksesibilitas digital—agar setiap percakapan terasa dekat dan dipahami.</p>
              <div className="hero-actions">
                <button className="button button-hero" type="button" onClick={() => onRequestLogin('dashboard')}>Mulai Sekarang <ArrowRight size={17} /></button>
                <a className="hero-secondary-link" href="#cara-kerja"><span><ArrowDown size={16} /></span> Lihat cara kerja</a>
              </div>
              <div className="hero-trust"><span className="trust-avatars"><i /><i /><i /></span><span>Dibuat untuk percakapan yang lebih inklusif</span><ShieldCheck size={15} /></div>
            </div>
            <div className="hero-visual" aria-label="Ilustrasi komunikasi bahasa isyarat">
              <div className="hero-visual-glow" />
              <div className="visual-orbit orbit-large" /><div className="visual-orbit orbit-small" />
              <div className="visual-corner corner-tl" /><div className="visual-corner corner-br" />
              <div className="visual-interface">
                <div className="visual-interface-top"><span><i /> BISARA VISION</span><span>VISUAL PREVIEW</span></div>
                <div className="visual-hand-stage">
                  <div className="visual-halo halo-one" /><div className="visual-halo halo-two" />
                  <div className="visual-hand"><Hand size={126} strokeWidth={1.1} /></div>
                  <span className="visual-spark spark-a"><Sparkles size={17} /></span>
                  <span className="visual-spark spark-b"><Waves size={23} /></span>
                  <span className="visual-scan-line" />
                </div>
                <div className="visual-translation"><span className="translation-glyph"><MessageSquareText size={17} /></span><span><small>CONTOH HASIL TERJEMAHAN</small><strong>“Senang bertemu denganmu.”</strong></span><span className="translation-ok"><Check size={15} /></span></div>
              </div>
              <div className="visual-float visual-float-left"><span className="float-icon-purple"><AudioLines size={17} /></span><span><small>LIVE TRANSKRIPSI</small><strong>Bahasa Indonesia</strong></span></div>
              <div className="visual-float visual-float-right"><span className="float-status"><i /><i /><i /><i /><i /></span><span>Untuk komunikasi inklusif</span></div>
              <div className="visual-note"><ShieldCheck size={14} /> Privasi selalu diutamakan</div>
            </div>
          </div>
          <div className="hero-bottom">
            <span>DIRANCANG UNTUK AKSESIBILITAS</span><i /><span>BAHASA ISYARAT</span><i /><span>SUARA & TEKS</span><i /><span>UNTUK SEMUA</span>
          </div>
        </section>

        <section className="landing-intro" id="tentang">
          <div className="landing-container intro-layout">
            <div className="intro-label"><span>01</span> MISI KAMI</div>
            <div><h2>Teknologi terbaik adalah teknologi yang mendekatkan manusia.</h2><p>BISARA membuka lebih banyak cara untuk saling memahami. Dibangun dengan fokus pada aksesibilitas, privasi, dan pengalaman yang ramah untuk semua.</p></div>
            <div className="intro-stat"><strong>01</strong><span>ruang komunikasi<br />yang inklusif</span></div>
          </div>
        </section>

        <section className="feature-section" id="fitur">
          <div className="landing-container">
            <div className="section-heading"><span className="section-kicker">KOMUNIKASI DALAM BERBAGAI BENTUK</span><h2>Satu ruang. Lebih banyak cara terhubung.</h2><p>Pilih pengalaman yang paling nyaman untukmu, lalu mulai percakapan.</p></div>
            <div className="feature-grid">
              <button className="feature-card feature-sign" type="button" onClick={() => onRequestLogin('sign')}>
                <span className="feature-card-index">01 / VISUAL INTELLIGENCE</span><span className="feature-icon"><Hand size={24} /></span><span className="feature-arrow"><ArrowUpRight size={18} /></span>
                <strong>Isyarat ke teks</strong><span className="feature-text">Terjemahkan gerakan tangan menjadi teks dan suara. Setiap ekspresi punya ruang untuk dimengerti.</span>
                <span className="feature-bottom">Mulai berisyarat <ArrowRight size={15} /></span><span className="feature-decoration"><Hand size={150} strokeWidth={.9} /></span>
              </button>
              <button className="feature-card feature-voice" type="button" onClick={() => onRequestLogin('voice')}>
                <span className="feature-card-index">02 / LIVE TRANSKRIPSI</span><span className="feature-icon"><Mic size={24} /></span><span className="feature-arrow"><ArrowUpRight size={18} /></span>
                <strong>Suara ke teks</strong><span className="feature-text">Ubah percakapan menjadi tulisan secara langsung agar semua orang bisa mengikuti.</span>
                <span className="feature-bottom">Mulai mendengarkan <ArrowRight size={15} /></span><span className="feature-decoration voice-decoration"><AudioLines size={150} strokeWidth={.9} /></span>
              </button>
            </div>
          </div>
        </section>

        <section className="steps-section" id="cara-kerja">
          <div className="landing-container steps-layout">
            <div className="steps-heading"><span className="section-kicker">TIGA LANGKAH SEDERHANA</span><h2>Mulai dari cara yang terasa paling alami.</h2><p>Tanpa pengaturan yang rumit. BISARA siap menemani percakapan sehari-hari.</p><button className="text-link" type="button" onClick={() => onRequestLogin('dashboard')}>Jelajahi dashboard <ArrowRight size={16} /></button></div>
            <div className="steps-list">
              <div className="step-item"><span className="step-number">01</span><span className="step-icon"><Languages size={19} /></span><span><strong>Pilih cara berkomunikasi</strong><small>Gunakan kamera untuk isyarat atau mikrofon untuk suara.</small></span><ChevronRight size={17} /></div>
              <div className="step-item"><span className="step-number">02</span><span className="step-icon"><Zap size={19} /></span><span><strong>Mulai percakapan</strong><small>Berisyarat atau berbicara dengan nyaman seperti biasa.</small></span><ChevronRight size={17} /></div>
              <div className="step-item"><span className="step-number">03</span><span className="step-icon"><HeartHandshake size={19} /></span><span><strong>Saling memahami</strong><small>Lihat hasilnya dan lanjutkan percakapan tanpa batas.</small></span><ChevronRight size={17} /></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-inner"><div><Brand onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} /><p>Komunikasi tanpa batas, untuk semua.</p></div><div className="footer-links"><a href="#fitur">Fitur</a><a href="#cara-kerja">Cara kerja</a><button type="button" onClick={() => onNavigate('about')}>Tentang BISARA</button></div><span className="footer-copyright">© {new Date().getFullYear()} BISARA</span></div>
      </footer>
    </div>
  )
}

export default LandingPage
