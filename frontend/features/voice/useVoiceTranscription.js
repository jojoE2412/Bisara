import { useCallback, useEffect, useRef, useState } from 'react'
import { mergeTranscript } from './transcript.js'
import { TRANSCRIPTION_API_URL, TRANSCRIPTION_SEGMENT_MS } from './config.js'

export function useVoiceTranscription(onSessionComplete, setNotice) {
  const [listening, setListening] = useState(false)
  const [startingRecording, setStartingRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [voiceStatus, setVoiceStatus] = useState('ready')
  const [voiceError, setVoiceError] = useState('')
  const recorderRef = useRef(null)
  const browserRecognitionRef = useRef(null)
  const browserRecognitionTimerRef = useRef(null)
  const browserSpeechErrorRef = useRef(false)
  const audioStreamRef = useRef(null)
  const audioChunksRef = useRef([])
  const transcriptRef = useRef('')
  const listeningRef = useRef(false)
  const startingRef = useRef(false)
  const recordingSessionRef = useRef(0)
  const finalizedSessionRef = useRef(0)
  const pendingTranscriptionsRef = useRef(0)
  const transcriptionQueueRef = useRef(Promise.resolve())
  const transcriptionControllersRef = useRef(new Set())
  const chunkTimerRef = useRef(null)
  const isActive = useCallback(() => listeningRef.current || startingRef.current, [])

  const finishListeningSession = useCallback((sessionId) => {
    if (sessionId !== recordingSessionRef.current || listeningRef.current || pendingTranscriptionsRef.current > 0) return
    if (finalizedSessionRef.current === sessionId) return

    finalizedSessionRef.current = sessionId
    audioStreamRef.current?.getTracks().forEach((track) => track.stop())
    audioStreamRef.current = null
    const finalText = transcriptRef.current.trim()
    setListening(false)
    setVoiceStatus(finalText ? 'done' : 'ready')
    if (finalText) {
      onSessionComplete(finalText)
    }
  }, [onSessionComplete])

  const stopListening = useCallback(() => {
    if (startingRef.current) {
      browserRecognitionRef.current?.abort()
      browserRecognitionRef.current = null
      recordingSessionRef.current += 1
      startingRef.current = false
      setStartingRecording(false)
      setVoiceStatus(transcriptRef.current.trim() ? 'done' : 'ready')
      return
    }

    const sessionId = recordingSessionRef.current
    listeningRef.current = false
    setListening(false)
    if (browserRecognitionRef.current) {
      setVoiceStatus('processing')
      try { browserRecognitionRef.current.stop() } catch { finishListeningSession(sessionId) }
      return
    }
    window.clearTimeout(chunkTimerRef.current)
    chunkTimerRef.current = null
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') {
      setVoiceStatus('processing')
      recorder.stop()
    } else if (pendingTranscriptionsRef.current > 0) {
      setVoiceStatus('processing')
    } else {
      finishListeningSession(sessionId)
    }
  }, [finishListeningSession])

  const transcribeAudioSegment = (audioBlob, sessionId) => {
    if (!audioBlob.size || sessionId !== recordingSessionRef.current) return
    pendingTranscriptionsRef.current += 1
    setVoiceStatus('processing')

    const transcription = transcriptionQueueRef.current.catch(() => {}).then(async () => {
      if (sessionId !== recordingSessionRef.current) return
      const controller = new AbortController()
      transcriptionControllersRef.current.add(controller)
      const formData = new FormData()
      const extension = audioBlob.type.includes('ogg') ? 'ogg' : audioBlob.type.includes('mp4') ? 'm4a' : 'webm'
      formData.append('file', audioBlob, `bisara-${Date.now()}.${extension}`)

      try {
        const response = await fetch(`${TRANSCRIPTION_API_URL}/transcribe`, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok || !result.success) {
          throw new Error(result.detail || 'Audio gagal ditranskripsi. Coba berbicara lebih jelas.')
        }
        if (sessionId !== recordingSessionRef.current) return

        const newText = (result.text || '').trim()
        if (!newText) return
        const mergedText = mergeTranscript(transcriptRef.current, newText)
        transcriptRef.current = mergedText
        setTranscript(mergedText)
        setVoiceError('')
      } catch (error) {
        if (error.name === 'AbortError' || sessionId !== recordingSessionRef.current) return
        setVoiceError(error instanceof TypeError
          ? 'Backend lokal tidak dapat dihubungi. Pastikan FastAPI berjalan di http://127.0.0.1:8000.'
          : error.message || 'Terjadi kesalahan saat memproses segmen audio.')
      } finally {
        transcriptionControllersRef.current.delete(controller)
      }
    }).finally(() => {
      pendingTranscriptionsRef.current = Math.max(0, pendingTranscriptionsRef.current - 1)
      if (sessionId !== recordingSessionRef.current) return
      if (pendingTranscriptionsRef.current > 0) {
        setVoiceStatus('processing')
      } else if (listeningRef.current) {
        setVoiceStatus('listening')
      } else {
        finishListeningSession(sessionId)
      }
    })

    transcriptionQueueRef.current = transcription
  }

  const startRecordingSegment = (audioStream, sessionId) => {
    if (sessionId !== recordingSessionRef.current || !listeningRef.current) return
    const supportedTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4']
    const mimeType = supportedTypes.find((type) => MediaRecorder.isTypeSupported(type))
    const recorder = new MediaRecorder(audioStream, mimeType ? { mimeType } : undefined)
    audioChunksRef.current = []
    recorderRef.current = recorder
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) audioChunksRef.current.push(event.data)
    }
    recorder.onerror = () => {
      if (sessionId !== recordingSessionRef.current) return
      listeningRef.current = false
      setListening(false)
      setVoiceStatus('error')
      setVoiceError('Perekaman audio terganggu. Periksa mikrofon dan coba mulai lagi.')
      window.clearTimeout(chunkTimerRef.current)
      chunkTimerRef.current = null
      audioChunksRef.current = []
      recorderRef.current = null
      audioStream.getTracks().forEach((track) => track.stop())
      audioStreamRef.current = null
    }
    recorder.onstop = () => {
      if (recorderRef.current === recorder) recorderRef.current = null
      const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' })
      audioChunksRef.current = []
      if (sessionId !== recordingSessionRef.current) return

      if (listeningRef.current) startRecordingSegment(audioStream, sessionId)
      if (audioBlob.size > 0) {
        transcribeAudioSegment(audioBlob, sessionId)
      } else if (!listeningRef.current && pendingTranscriptionsRef.current === 0) {
        finishListeningSession(sessionId)
      }
    }

    try {
      recorder.start()
      setListening(true)
      setVoiceStatus(pendingTranscriptionsRef.current ? 'processing' : 'listening')
      chunkTimerRef.current = window.setTimeout(() => {
        chunkTimerRef.current = null
        if (recorderRef.current === recorder && recorder.state === 'recording') recorder.stop()
      }, TRANSCRIPTION_SEGMENT_MS)
    } catch (error) {
      listeningRef.current = false
      setListening(false)
      setVoiceStatus('error')
      setVoiceError(error.message || 'Perekaman audio tidak dapat dimulai.')
      audioStream.getTracks().forEach((track) => track.stop())
      audioStreamRef.current = null
    }
  }

  const startListening = async () => {
    if (listeningRef.current || startingRef.current || voiceStatus === 'processing') return

    startingRef.current = true
    const sessionId = recordingSessionRef.current + 1
    recordingSessionRef.current = sessionId
    finalizedSessionRef.current = 0
    pendingTranscriptionsRef.current = 0
    transcriptionQueueRef.current = Promise.resolve()
    setStartingRecording(true)
    setVoiceError('')
    setNotice('')
    browserSpeechErrorRef.current = false
    try {
      if (!import.meta.env.DEV) {
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
        if (!Recognition) {
          throw new Error('Fitur pengenal suara tidak didukung browser ini. Coba Chrome atau Edge versi terbaru.')
        }
        const recognition = new Recognition()
        recognition.lang = 'id-ID'
        recognition.continuous = true
        recognition.interimResults = true
        recognition.maxAlternatives = 1
        recognition.onstart = () => {
          if (sessionId !== recordingSessionRef.current) return
          listeningRef.current = true
          setListening(true)
          setVoiceStatus('listening')
        }
        recognition.onresult = (event) => {
          if (sessionId !== recordingSessionRef.current) return
          const finalParts = []
          const interimParts = []
          for (let index = 0; index < event.results.length; index += 1) {
            const result = event.results[index]
            const text = result[0]?.transcript?.trim()
            if (!text) continue
            if (result.isFinal) finalParts.push(text)
            else interimParts.push(text)
          }
          const finalText = finalParts.join(' ').trim()
          const interimText = interimParts.join(' ').trim()
          const visibleText = [finalText, interimText].filter(Boolean).join(' ').trim()
          transcriptRef.current = visibleText
          setTranscript(visibleText)
          setVoiceError('')
        }
        recognition.onerror = (event) => {
          if (sessionId !== recordingSessionRef.current || event.error === 'aborted') return
          browserSpeechErrorRef.current = true
          listeningRef.current = false
          setListening(false)
          setVoiceStatus('error')
          const errors = {
            'not-allowed': 'Izin mikrofon ditolak. Izinkan akses mikrofon pada pengaturan situs.',
            'service-not-allowed': 'Layanan pengenal suara browser tidak diizinkan. Periksa pengaturan privasi browser.',
            'language-not-supported': 'Browser tidak menyediakan pengenalan suara Bahasa Indonesia.',
            'no-speech': 'Suara belum terdeteksi. Periksa mikrofon lalu coba berbicara lagi.',
            network: 'Layanan pengenal suara browser tidak dapat dijangkau. Periksa koneksi internet.',
          }
          setVoiceError(errors[event.error] || `Pengenalan suara gagal (${event.error}). Coba browser lain atau periksa mikrofon.`)
        }
        recognition.onend = () => {
          if (browserRecognitionRef.current !== recognition || sessionId !== recordingSessionRef.current) return
          if (listeningRef.current && !browserSpeechErrorRef.current) {
            browserRecognitionTimerRef.current = window.setTimeout(() => {
              if (!listeningRef.current || browserRecognitionRef.current !== recognition) return
              try { recognition.start() } catch {
                listeningRef.current = false
                setListening(false)
                setVoiceStatus('error')
                setVoiceError('Pengenal suara berhenti. Tekan Mulai Mendengarkan untuk mencoba lagi.')
              }
            }, 250)
            return
          }
          browserRecognitionRef.current = null
          if (!browserSpeechErrorRef.current) finishListeningSession(sessionId)
        }
        browserRecognitionRef.current = recognition
        recognition.start()
        return
      }

      const healthResponse = await fetch(`${TRANSCRIPTION_API_URL}/health`)
      const health = await healthResponse.json().catch(() => ({}))
      if (!healthResponse.ok || !health.model_loaded) {
        throw new Error(health.detail || 'Backend lokal belum siap. Jalankan backend BISARA di localhost:8000.')
      }
      if (sessionId !== recordingSessionRef.current) return
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Akses mikrofon tidak tersedia. Buka BISARA melalui localhost atau HTTPS dan periksa dukungan browser.')
      }
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('Browser ini belum mendukung perekaman audio. Gunakan Chrome, Edge, atau Firefox terbaru.')
      }

      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      if (sessionId !== recordingSessionRef.current) {
        audioStream.getTracks().forEach((track) => track.stop())
        return
      }
      audioStreamRef.current = audioStream
      listeningRef.current = true
      startRecordingSegment(audioStream, sessionId)
    } catch (error) {
      if (sessionId !== recordingSessionRef.current) return
      listeningRef.current = false
      setListening(false)
      setVoiceStatus('error')
      setVoiceError(error.name === 'NotAllowedError'
        ? 'Izin mikrofon ditolak. Izinkan akses mikrofon pada pengaturan situs di browser.'
        : error.name === 'NotFoundError'
          ? 'Mikrofon tidak ditemukan. Sambungkan atau pilih perangkat mikrofon yang tersedia.'
          : import.meta.env.DEV && error instanceof TypeError
            ? 'Backend lokal belum aktif. Jalankan FastAPI pada http://127.0.0.1:8000 terlebih dahulu.'
            : error.message || 'Mikrofon tidak dapat dimulai. Periksa izin dan perangkat audio.')
      audioStreamRef.current?.getTracks().forEach((track) => track.stop())
      audioStreamRef.current = null
    } finally {
      if (sessionId === recordingSessionRef.current) {
        startingRef.current = false
        setStartingRecording(false)
      }
    }
  }

  const clearTranscript = () => {
    recordingSessionRef.current += 1
    startingRef.current = false
    setStartingRecording(false)
    window.clearTimeout(chunkTimerRef.current)
    chunkTimerRef.current = null
    transcriptionControllersRef.current.forEach((controller) => controller.abort())
    transcriptionControllersRef.current.clear()
    pendingTranscriptionsRef.current = 0
    listeningRef.current = false
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    audioStreamRef.current?.getTracks().forEach((track) => track.stop())
    audioStreamRef.current = null
    recorderRef.current = null
    audioChunksRef.current = []
    setListening(false)
    transcriptRef.current = ''
    setTranscript('')
    setVoiceStatus('ready')
    setVoiceError('')
    setNotice('')
  }
  useEffect(() => () => {
    listeningRef.current = false
    recordingSessionRef.current += 1
    window.clearTimeout(chunkTimerRef.current)
    transcriptionControllersRef.current.forEach((controller) => controller.abort())
    transcriptionControllersRef.current.clear()
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    browserRecognitionRef.current?.abort()
    browserRecognitionRef.current = null
    window.clearTimeout(browserRecognitionTimerRef.current)
    audioStreamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  return {
    listening,
    startingRecording,
    transcript,
    voiceStatus,
    voiceError,
    isActive,
    startListening,
    stopListening,
    clearTranscript,
  }
}
