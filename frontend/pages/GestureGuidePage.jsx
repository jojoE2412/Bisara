import { useState } from 'react'
import { Camera, Play, X } from 'lucide-react'

function GestureGuidePage({ onNavigate }) {
  const [activeVideo, setActiveVideo] = useState(null)
  const gestures = [
    { label: 'Halo', hands: '1 tangan', file: '/videos/gestures/halo.mp4' },
    { label: 'Antre', hands: '2 tangan', file: '/videos/gestures/antre.mp4' },
    { label: 'Maaf', hands: '1 tangan', file: '/videos/gestures/maaf.mp4' },
    { label: 'Sakit', hands: '1 tangan', file: '/videos/gestures/sakit.mp4' },
    { label: 'Tidak', hands: '1 tangan', file: '/videos/gestures/tidak.mp4' },
    { label: 'Ya', hands: '1 tangan', file: '/videos/gestures/ya.mp4' },
  ]

  return (
    <div className="page-content gesture-guide-page">
      <div className="page-heading">
        <div><span className="section-kicker">CONTOH INTERAKSI</span><h1>Panduan Gerakan Isyarat</h1><p>Tonton contoh gerakan sebelum melakukan take di depan kamera.</p></div>
        <button className="button button-primary" type="button" onClick={() => onNavigate('sign')}><Camera size={16} /> Mulai Isyarat</button>
      </div>

      <div className="gesture-grid">
        {gestures.map((gesture) => (
          <article className="gesture-card" key={gesture.label}>
            <button className="gesture-video-wrap gesture-local-preview" type="button" onClick={() => setActiveVideo({ file: gesture.file, title: `Contoh gerakan ${gesture.label}`, local: true })} aria-label={`Putar contoh ${gesture.label}`}>
              <video src={gesture.file} muted preload="metadata" playsInline aria-hidden="true" />
              <span className="youtube-play gesture-play"><Play size={22} fill="currentColor" /></span>
              <span className="gesture-hands">{gesture.hands}</span>
            </button>
            <div className="gesture-card-info"><span><strong>{gesture.label}</strong><small>Video gerakan isyarat BISARA</small></span></div>
          </article>
        ))}
        <article className="gesture-card gesture-youtube-card">
          <button className="gesture-video-wrap youtube-preview" type="button" onClick={() => setActiveVideo({ id: 'PDUR6gccHCI', title: 'Contoh gerakan isyarat Terima kasih' })} aria-label="Putar video Terima kasih">
            <img src="https://i.ytimg.com/vi/PDUR6gccHCI/hqdefault.jpg" alt="Preview gerakan isyarat Terima kasih" />
            <span className="youtube-play"><Play size={22} fill="currentColor" /></span>
            <span className="gesture-hands">2 tangan</span>
          </button>
          <div className="gesture-card-info"><span><strong>Terima kasih</strong><small>Video contoh dari YouTube</small></span></div>
        </article>

        <article className="gesture-card gesture-youtube-card">
          <button className="gesture-video-wrap youtube-preview" type="button" onClick={() => setActiveVideo({ id: '72fMAG0InKo', title: 'Contoh gerakan isyarat Tolong' })} aria-label="Putar video Tolong">
            <img src="https://i.ytimg.com/vi/72fMAG0InKo/hqdefault.jpg" alt="Preview gerakan isyarat Tolong" />
            <span className="youtube-play"><Play size={22} fill="currentColor" /></span>
            <span className="gesture-hands">2 tangan</span>
          </button>
          <div className="gesture-card-info"><span><strong>Tolong</strong><small>Video contoh dari YouTube</small></span></div>
        </article>
      </div>

      {activeVideo && (
        <div className="youtube-modal" role="dialog" aria-modal="true" aria-label={activeVideo.title} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveVideo(null) }}>
          <div className="youtube-modal-content">
            <button className="youtube-modal-close" type="button" aria-label="Tutup video" onClick={() => setActiveVideo(null)}><X size={18} /></button>
            <div className="youtube-modal-player">
              {activeVideo.local
                ? <video src={activeVideo.file} controls autoPlay playsInline preload="metadata" aria-label={activeVideo.title} />
                : <iframe src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&rel=0&playsinline=1`} title={activeVideo.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GestureGuidePage
