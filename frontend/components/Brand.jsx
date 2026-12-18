import { Hand } from 'lucide-react'

function Brand({ onClick, inverse = false }) {
  return (
    <button className={`brand ${inverse ? 'brand-inverse' : ''}`} type="button" onClick={onClick} aria-label="BISARA, kembali ke beranda">
      <span className="brand-mark"><Hand size={21} strokeWidth={2.2} /></span>
      <span className="brand-name">BISARA<span>.</span></span>
    </button>
  )
}

export default Brand
