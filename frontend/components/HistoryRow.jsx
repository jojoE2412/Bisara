import { Clock3, MessageSquareText } from 'lucide-react'

function HistoryRow({ item, compact = false }) {
  return (
    <div className={`history-row ${compact ? 'compact' : ''}`}>
      <span className={`history-type ${item.kind}`}><MessageSquareText size={16} /></span>
      <span className="history-text"><strong>{item.text}</strong><small>{item.kind === 'suara' ? 'Suara ke teks' : 'Isyarat ke teks'}</small></span>
      <span className="history-time"><Clock3 size={13} /> {item.time}</span>
    </div>
  )
}

export default HistoryRow
