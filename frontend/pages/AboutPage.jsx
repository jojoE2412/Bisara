import { ArrowRight, Hand, Headphones, HeartHandshake, ShieldCheck, Zap } from 'lucide-react'

function AboutPage({ onNavigate }) {
  return (
    <div className="page-content about-page">
      <div className="about-hero">
        <span className="about-mark"><Hand size={30} /></span><span className="section-kicker">TENTANG BISARA</span>
        <h1>MISI KAMI<br /><span>Teknologi terbaik adalah teknologi yang mendekatkan manusia.</span></h1>
        <p>BISARA membantu membuka akses komunikasi melalui fitur pengenalan gestur tangan dan transkripsi suara. Kami ingin teknologi ini menjadi alat bantu yang mudah digunakan, sambil terus belajar dari masukan para pengguna.</p>
        <p>Fitur isyarat BISARA mengenali beberapa gestur pilihan dan menampilkannya sebagai teks serta rekaman suara. Fitur ini belum menerjemahkan percakapan bahasa isyarat secara utuh. Fitur suara ke teks mengubah ucapan Bahasa Indonesia menjadi tulisan; cara pemrosesannya bergantung pada mode dan browser yang digunakan.</p>
        <div className="about-orbit"><span /><span /><span /></div>
      </div>
      <div className="about-pillars">
        <div><span><HeartHandshake size={20} /></span><strong><em>01.</em> Membantu komunikasi</strong><p>Menyediakan alat bantu yang mengubah gestur tertentu menjadi teks dan suara, serta ucapan menjadi teks.</p></div>
        <div><span><HeartHandshake size={20} /></span><strong><em>02.</em> Mendukung akses yang setara</strong><p>Mendorong pengalaman layanan dan komunikasi yang lebih mudah diakses oleh pengguna dengan kebutuhan yang beragam.</p></div>
        <div><span><Zap size={20} /></span><strong><em>03.</em> Mengembangkan teknologi inklusif</strong><p> menggunakan model pengenalan gestur dan teknologi transkripsi suara sebagai alat bantu komunikasi.</p></div>
        <div><span><ShieldCheck size={20} /></span><strong><em>04.</em> Menjelaskan penggunaan data</strong><p>Kamera diproses di perangkat. Pada mode suara di situs online, browser dapat menggunakan layanan pengenalan suara online.</p></div>
        <div><span><HeartHandshake size={20} /></span><strong><em>05.</em> Belajar bersama pengguna</strong><p>Masukan pengguna membantu BISARA memperbaiki kemudahan penggunaan, kejelasan informasi, dan dukungan gestur.</p></div>
      </div>
      <p className="about-closing">Karena bagi kami, perbedaan cara berkomunikasi bukanlah penghalang untuk saling memahami.</p>
      <div className="about-cta"><span><Headphones size={20} /></span><div><strong>Siap memulai percakapan?</strong><small>Pilih pengalaman yang paling nyaman untukmu.</small></div><button className="button button-primary" type="button" onClick={() => onNavigate('dashboard')}>Ke dashboard <ArrowRight size={15} /></button></div>
    </div>
  )
}

export default AboutPage
