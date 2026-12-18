import { useRef } from 'react'
import { ArrowRight, Camera, Check, CircleHelp, Copy, Hand, History, Info, Languages, LoaderCircle, MessageSquareText, RotateCcw, ShieldCheck, Trash2, Volume2, X } from 'lucide-react'
import HistoryRow from '../components/HistoryRow.jsx'
import { useSignRecognition } from '../features/sign/useSignRecognition.js'

function SignWorkspace({ cameraOn, cameraError, cameraFacing, videoRef, startCamera, stopCamera, switchCamera, history, notice, setNotice, onSpeak, onCopy, onPrediction }) {
  const signHistory = history.filter((item) => item.kind === 'isyarat')
  const canvasRef = useRef(null)
  const { status, error, prediction, takeProgress, startTake, cancelTake, clearPrediction } = useSignRecognition({ enabled: cameraOn, videoRef, canvasRef, onPrediction })
  const taking = ['waiting', 'checking-hands', 'recording'].includes(takeProgress?.phase)
  const predictionWarning = status === 'low-confidence' || status === 'hand-mismatch'
  const recognitionStatus = status === 'loading' ? 'MEMUAT MODEL' : status === 'waiting-for-hands' ? 'MENUNGGU TANGAN' : status === 'checking-hands' ? 'MEMASTIKAN JUMLAH TANGAN' : status === 'capturing' ? 'MEREKAM TAKE' : status === 'processing' ? 'MENGENALI TAKE' : status === 'detected' ? 'ISYARAT TERDETEKSI' : status === 'hand-mismatch' ? 'JUMLAH TANGAN BERBEDA' : status === 'low-confidence' ? 'ISYARAT BELUM JELAS' : status === 'ready' ? 'SIAP TAKE' : status === 'error' ? 'PERLU PERHATIAN' : 'MENUNGGU'

  return (
    <div className="page-content translator-page">
      <div className="page-heading"><div><span className="section-kicker">VISUAL AI TRANSLATOR</span><h1>Isyarat ke Teks</h1><p>Berisyarat dengan bebas. BISARA membantu membuka ruang untuk dipahami.</p></div><span className="privacy-chip"><ShieldCheck size={15} /> PRIVAT & AMAN</span></div>
      <div className="translator-layout">
        <section className="camera-column">
          <div className="camera-panel">
            <div className="camera-panel-top"><span className="camera-title"><span className={`status-dot ${cameraOn ? 'on' : ''}`} /> {cameraOn ? 'Kamera aktif' : 'Ruang kamera'}</span><span className="camera-top-meta"><span>BAHASA ISYARAT</span><CircleHelp size={16} /></span></div>
            <div className={`camera-view ${cameraOn ? 'camera-live' : ''} ${cameraOn && cameraFacing === 'environment' ? 'camera-back' : ''}`}>
              {cameraOn && <><video ref={videoRef} autoPlay playsInline muted aria-label="Pratinjau kamera" /><canvas ref={canvasRef} className="landmark-overlay" aria-hidden="true" />{status === 'waiting-for-hands' && <span className="camera-hand-hint">Tunjukkan tangan untuk mulai take</span>}{status === 'checking-hands' && <span className="camera-hand-hint">Tahan posisi sebentar, BISARA sedang menghitung tangan</span>}</>}
              {!cameraOn && <div className="camera-empty"><span className="camera-empty-icon"><Camera size={28} /></span><span className="camera-grid grid-one" /><span className="camera-grid grid-two" /><strong>Kamera siap saat kamu siap.</strong><p>Posisikan diri di area terang agar gerakan tangan terlihat jelas.</p><span className="camera-tip"><Check size={14} /> Wajah dan tangan dalam bingkai</span></div>}
              {cameraOn && <><span className="camera-live-tag"><i /> KAMERA AKTIF</span><span className={`camera-detection ${predictionWarning ? 'warning' : ''}`}><span className="detection-pulse" /> {recognitionStatus}</span><span className="camera-frame frame-one" /><span className="camera-frame frame-two" /></>}
              {(cameraError || error) && <p className="camera-error" role="alert">{cameraError || error}</p>}
            </div>
            <div className="take-controls">
              <div className="take-guidance"><strong>Durasi take otomatis</strong><small>Jumlah tangan saat mulai menentukan panjang take.</small></div>
              <div className="take-action">
                <button className={`button ${taking ? 'button-stop' : 'button-primary'}`} type="button" onClick={taking ? cancelTake : startTake} disabled={!cameraOn || status === 'loading' || takeProgress?.phase === 'processing'}>
                  {taking ? <><X size={15} /> Batalkan take</> : takeProgress?.phase === 'processing' ? <><LoaderCircle className="voice-loading-icon" size={15} /> Mengenali...</> : <><Camera size={15} /> Ambil take</>}
                </button>
                <small>{takeProgress?.phase === 'waiting' ? 'Menunggu tangan pertama terdeteksi' : takeProgress?.phase === 'checking-hands' ? `Menstabilkan deteksi tangan - ${takeProgress.captured}/${takeProgress.total} frame` : takeProgress?.phase === 'recording' ? `Merekam ${takeProgress.handCount} tangan - ${takeProgress.captured}/${takeProgress.total} frame` : takeProgress?.phase === 'processing' ? 'Take selesai - model sedang mengenali' : 'Tekan Ambil take untuk mulai'}</small>
              </div>
              <small className="take-mapping">1 tangan (45): Halo, Maaf, Sakit, Ya, Tidak. 2 tangan (90): Terima kasih, Tolong, Antre.</small>
            </div>
            <div className="camera-controls">
              <div className="camera-device"><span className={`device-indicator ${cameraOn ? 'active' : ''}`} /><span><strong>Kamera perangkat</strong><small>{cameraOn ? `Aktif · ${cameraFacing === 'user' ? 'kamera depan' : 'kamera belakang'}` : 'Belum terhubung'}</small></span></div>
             <div className="camera-control-actions">
               {cameraOn && <button className="button button-secondary" type="button" onClick={switchCamera}><RotateCcw size={15} /> {cameraFacing === 'user' ? 'Kamera belakang' : 'Kamera depan'}</button>}
              <button className={`button ${cameraOn ? 'button-stop' : 'button-primary'}`} type="button" onClick={cameraOn ? () => { cancelTake(); stopCamera() } : startCamera}>{cameraOn ? <><span className="stop-square" /> Matikan kamera</> : <><Camera size={16} /> Aktifkan kamera</>}</button>
             </div>
            </div>
          </div>
          <div className="camera-helper"><span className="helper-icon"><ShieldCheck size={16} /></span><p><strong>Kendali tetap di tanganmu.</strong> BISARA hanya menggunakan kamera setelah kamu mengizinkannya.</p></div>
        </section>
        <section className="translation-column">
          <div className="translation-card">
            {predictionWarning && <div className="translation-warning" role="alert"><span className="prediction-warning-icon"><Info size={19} /></span><span className="prediction-warning-copy"><small>PERINGATAN</small><strong>{status === 'hand-mismatch' ? 'Jumlah tangan berubah saat take.' : 'Gestur belum dikenali dengan yakin.'}</strong><p>{status === 'hand-mismatch' ? 'Ulangi take dan pertahankan jumlah tangan yang sama sampai selesai.' : 'Model menolak hasil yang belum cukup yakin. Ulangi gestur dengan tangan terlihat jelas di area kamera.'}</p></span></div>}
            <div className="translation-card-heading"><span className="translation-icon"><Languages size={17} /></span><span><strong>Hasil terjemahan</strong><small>{prediction ? `Keyakinan ${Math.floor(prediction.confidence * 100)}% · ${prediction.expectedHands === 2 ? 'dua tangan' : 'satu tangan'}` : cameraOn ? 'Landmark & model BISARA diproses di browser' : 'Bahasa Indonesia · teks & suara'}</small></span><span className={`live-status ${cameraOn ? 'live' : ''}`}><i /> {cameraOn ? recognitionStatus : 'MENUNGGU'}</span></div>
            {prediction ? <div className="sign-result"><span className="translation-empty-mark"><Hand size={23} /></span><strong>{prediction.text}</strong><small>{Math.floor(prediction.confidence * 100)}% keyakinan model · {prediction.shouldSpeak ? 'teks dan suara' : 'teks'}</small></div> : <div className="translation-empty"><span className="translation-empty-orbit"><span className="translation-empty-mark"><MessageSquareText size={24} /></span><i /><i /></span><strong>{cameraOn ? status === 'loading' ? 'Memuat model deteksi...' : status === 'waiting-for-hands' ? 'Menunggu tangan terdeteksi.' : status === 'capturing' ? 'Gestur sedang direkam...' : status === 'processing' ? 'Menganalisis gerakan tangan...' : status === 'stabilizing' ? 'Memastikan isyarat...' : status === 'hand-mismatch' ? 'Coba ulangi dengan jumlah tangan yang tepat.' : 'Tunjukkan isyarat di depan kamera.' : 'Aktifkan kamera untuk memulai deteksi isyarat Bahasa Indonesia.'}</strong><p>{cameraOn ? 'Landmark dan model prediksi diproses langsung di perangkat. Frame video tidak dikirim ke server.' : 'Aktifkan kamera untuk memulai deteksi isyarat Bahasa Indonesia.'}</p></div>}
            <div className="translation-actions"><button className="button button-secondary" type="button" onClick={() => prediction && onSpeak(prediction.label)} disabled={!prediction}><Volume2 size={16} /> Dengarkan</button><button className="button button-secondary" type="button" onClick={() => prediction && onCopy(prediction.text)} disabled={!prediction}><Copy size={15} /> Salin</button><button className="button button-quiet" type="button" onClick={() => { clearPrediction(); setNotice('Hasil isyarat dibersihkan.') }} disabled={!prediction}><Trash2 size={15} /> Hapus</button></div>
          </div>
          {error && <p className="action-notice" role="alert">{error}</p>}
          <div className="recent-mini"><div className="recent-mini-heading"><span><History size={15} /> Riwayat isyarat</span><button type="button" onClick={() => setNotice(signHistory.length ? 'Riwayat tersedia di halaman Riwayat Terjemahan.' : 'Belum ada hasil terjemahan.')}>Lihat semua <ArrowRight size={13} /></button></div>
            {signHistory.length ? signHistory.slice(0, 3).map((item) => <HistoryRow key={item.id} item={item} compact />) : <p className="recent-empty">Hasil terjemahan akan tersimpan di sini.</p>}
          </div>
          {notice && <p className="action-notice" role="status">{notice}</p>}
        </section>
      </div>
      <div className="workspace-footnote"><span><ShieldCheck size={14} /> Video tidak diunggah; kamera diproses di perangkat.</span><span>{import.meta.env.DEV ? 'Prediksi lokal · Model BISARA' : 'MediaPipe lokal · Firebase'}</span></div>
    </div>
  )
}

export default SignWorkspace
