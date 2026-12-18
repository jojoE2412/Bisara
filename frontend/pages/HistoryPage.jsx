import { ArrowRight, Copy, History, Trash2 } from 'lucide-react'
import HistoryRow from '../components/HistoryRow.jsx'

function HistoryPage({ history, onNavigate, onClear, onCopy, notice }) {
  return (
    <div className="page-content history-page">
      <div className="page-heading"><div><span className="section-kicker">SEMUA PERCAKAPANMU</span><h1>Riwayat Terjemahan</h1><p>Temukan kembali kata-kata yang pernah dibagikan di BISARA.</p></div><span className="history-total">{history.length} percakapan</span></div>
      <section className="history-surface">
        <div className="history-page-toolbar"><div><span className="history-toolbar-mark"><History size={18} /></span><span><strong>Aktivitas terbaru</strong><small>Tersimpan di sesi browser ini</small></span></div>{history.length > 0 && <button className="button button-quiet danger-quiet" type="button" onClick={onClear}><Trash2 size={15} /> Hapus semua</button>}</div>
        {history.length ? <div className="history-page-list">{history.map((item) => <div className="history-page-item" key={item.id}><HistoryRow item={item} /><button className="icon-button history-copy" type="button" aria-label="Salin percakapan" onClick={() => onCopy(item.text)}><Copy size={15} /></button></div>)}</div> : <div className="history-page-empty"><span className="history-empty-art"><History size={28} /><i /><i /></span><strong>Riwayatmu dimulai dari sini.</strong><p>Hasil transkripsi suara yang selesai akan tersimpan di halaman ini.</p><button className="button button-primary" type="button" onClick={() => onNavigate('voice')}>Mulai transkripsi <ArrowRight size={15} /></button></div>}
      </section>
      {notice && <p className="action-notice" role="status">{notice}</p>}
    </div>
  )
}

export default HistoryPage
