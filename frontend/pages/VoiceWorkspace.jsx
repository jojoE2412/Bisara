import { ArrowRight, AudioLines, Copy, LoaderCircle, MessageSquareText, Mic, ShieldCheck, Sparkles, Trash2, Volume2, X } from 'lucide-react'
import { waveBars } from '../features/voice/config.js'

function VoiceWorkspace({ listening, startingRecording, transcript, voiceStatus, voiceError, browserMode, clearTranscript, startListening, stopListening, speakText, copyText, notice }) {
  const statusLabel = startingRecording ? 'Menyiapkan mikrofon...' : voiceStatus === 'processing' ? 'Memproses suara...' : listening ? 'Mendengarkan...' : voiceStatus === 'done' ? 'Transkripsi selesai' : voiceStatus === 'error' ? 'Perlu perhatian' : 'Siap Mendengarkan'
  const transcriptStatus = startingRecording ? 'MENYIAPKAN' : voiceStatus === 'processing' ? 'MEMPROSES' : voiceStatus === 'done' ? 'SELESAI' : listening ? 'LIVE' : voiceStatus === 'error' ? 'PERIKSA' : 'KOSONG'
  return (
    <div className="page-content voice-page">
      <div className="page-heading"><div><span className="section-kicker">LIVE SPEECH TRANSCRIPTION</span><h1>Suara ke Teks</h1><p>Dengarkan percakapan dengan jelas, satu kata pada satu waktu.</p></div><span className="privacy-chip"><ShieldCheck size={15} /> PRIVAT & AMAN</span></div>
     
      <div className="voice-layout">
               <section className="voice-console">
         
          <div className="voice-console-header"><div><span className="console-icon"><AudioLines size={17} /></span><span><strong>Studio transkripsi</strong><small>{browserMode ? 'Pengenal suara browser · Bahasa Indonesia' : 'Whisper lokal · Bahasa Indonesia'}</small></span></div><span className={`listening-status ${listening ? 'is-listening' : ''} ${voiceStatus === 'done' ? 'is-done' : ''} ${startingRecording || voiceStatus === 'processing' ? 'is-processing' : ''}`}><i /> {startingRecording && <LoaderCircle className="voice-loading-icon" size={12} />}{statusLabel}</span></div>
          <div className={`wave-stage ${listening ? 'wave-active' : ''}`}>
            <span className="wave-stage-ring ring-one" /><span className="wave-stage-ring ring-two" />
            <span className="mic-orbit orbit-a" /><span className="mic-orbit orbit-b" />
            <button className={`mic-button ${listening ? 'listening' : ''}`} type="button" onClick={listening || startingRecording ? stopListening : startListening} disabled={voiceStatus === 'processing' && !listening} aria-label={listening ? 'Berhenti mendengarkan' : startingRecording ? 'Batalkan permintaan mikrofon' : 'Mulai mendengarkan'}>{listening ? <span className="mic-stop" /> : startingRecording ? <X size={25} /> : voiceStatus === 'processing' ? <LoaderCircle className="voice-loading-icon" size={25} /> : <Mic size={27} />}</button>
            <div className="wave-bars" aria-hidden="true">{waveBars.map((height, index) => <i key={index} style={{ '--bar-height': `${height}px`, '--bar-delay': `${(index % 12) * -0.09}s` }} />)}</div>
            <div className="wave-stage-caption"><span className="mic-hint">{startingRecording ? browserMode ? 'Menyiapkan pengenal suara...' : 'Menghubungkan backend lokal...' : voiceStatus === 'processing' ? browserMode ? 'Menyelesaikan transkripsi...' : 'Memproses segmen suara; perekaman berlanjut...' : listening ? 'Mendengarkan...' : voiceStatus === 'done' ? 'Kamu bisa mulai sesi baru kapan saja.' : 'Tekan mikrofon untuk memulai'}</span><span className="wave-locale" title="Bahasa Indonesia"><span /> id-ID</span></div>
          </div>
          <div className="voice-console-controls"><button className={`button ${listening ? 'button-stop' : 'button-primary'}`} type="button" onClick={listening || startingRecording ? stopListening : startListening} disabled={voiceStatus === 'processing' && !listening}>{listening ? <><span className="stop-square" /> Berhenti</> : startingRecording ? <><X size={15} /> Batalkan</> : voiceStatus === 'processing' ? <><LoaderCircle className="voice-loading-icon" size={15} /> Memproses suara...</> : <><Mic size={16} /> Mulai Mendengarkan</>}</button><span><ShieldCheck size={14} /> {browserMode ? 'Audio diproses oleh browser; layanan online mungkin digunakan.' : 'Audio diproses di komputer ini'}</span></div>
          <div className="voice-tips"><span><Sparkles size={16} /></span><p><strong>Untuk hasil yang lebih akurat</strong><small>Ucapkan dengan jelas dan kurangi suara latar di sekitarmu.</small></p></div>
        </section>

        <section className="transcript-panel">
          <div className="transcript-panel-header"><div><span className="transcript-panel-icon"><MessageSquareText size={17} /></span><span><strong>Hasil transkripsi</strong><small>{browserMode ? 'Transkrip Bahasa Indonesia dari pengenal browser' : 'Transkrip dari audio yang diproses lokal'}</small></span></div><span className={`transcript-state state-${startingRecording ? 'processing' : voiceStatus}`}><i /> {(startingRecording || voiceStatus === 'processing') && <LoaderCircle className="voice-loading-icon" size={12} />}{transcriptStatus}</span></div>
          {voiceError && <p className="voice-error" role="alert">{voiceError}</p>}
          {voiceStatus === 'processing' && <div className="transcript-processing" role="status"><LoaderCircle className="voice-loading-icon" size={17} /> {browserMode ? 'Menyelesaikan transkripsi suara...' : 'Whisper sedang mengubah audio menjadi teks...'}</div>}
          <div className={`transcript-content ${transcript ? 'has-transcript' : ''}`} aria-live="polite">
            {transcript ? <p>{transcript}{listening && <span className="transcript-cursor" aria-hidden="true" />}</p> : <div className="transcript-placeholder"><span className="transcript-placeholder-art"><span><MessageSquareText size={25} /></span><i /><i /><i /></span><strong>Ruang kata-katamu</strong><span>Mulai sesi untuk menampilkan transkripsi langsung di sini.</span></div>}
          </div>
          <div className="transcript-panel-footer"><span className="transcript-language"><span /> Bahasa Indonesia</span><div className="transcript-actions"><button className="button button-quiet" type="button" onClick={() => copyText(transcript)} disabled={!transcript}><Copy size={15} /> Salin</button><button className="button button-quiet danger-quiet" type="button" onClick={clearTranscript} disabled={!transcript}><Trash2 size={15} /> Hapus hasil</button></div></div>
          {transcript && voiceStatus === 'done' && <button className="listen-result" type="button" onClick={() => speakText(transcript)}><Volume2 size={15} /> Dengarkan hasilnya <ArrowRight size={14} /></button>}
          {notice && <p className="action-notice transcript-notice" role="status">{notice}</p>}
        </section>
      </div>
      <div className="workspace-footnote"><span><ShieldCheck size={14} /> {browserMode ? 'Audio ditangani browser; layanan online browser mungkin menerima audio.' : 'Audio diproses secara lokal dan tidak disimpan.'}</span><span>{browserMode ? 'SpeechRecognition' : 'Faster-Whisper'} · <button type="button" onClick={() => speakText('Transkripsi bahasa Indonesia')}>Text-to-Speech <Volume2 size={13} /></button></span></div>
    </div>
  )
}

export default VoiceWorkspace
