export function mergeTranscript(previousText, nextText) {
  const previous = previousText.trim()
  const next = nextText.trim()
  if (!next) return previous
  if (!previous) return next

  const normalize = (word) => word.toLocaleLowerCase('id-ID').replace(/[^\p{L}\p{N}]/gu, '')
  const previousWords = previous.split(/\s+/)
  const nextWords = next.split(/\s+/)
  const previousNormalized = previousWords.map(normalize)
  const nextNormalized = nextWords.map(normalize)

  if (previousNormalized.join(' ') === nextNormalized.join(' ')) return previous

  const maxOverlap = Math.min(previousWords.length, nextWords.length, 24)
  for (let overlap = maxOverlap; overlap > 0; overlap -= 1) {
    const previousEnd = previousNormalized.slice(-overlap).join(' ')
    const nextStart = nextNormalized.slice(0, overlap).join(' ')
    if (previousEnd && previousEnd === nextStart) {
      return `${previous} ${nextWords.slice(overlap).join(' ')}`.trim()
    }
  }
  return `${previous} ${next}`
}

export function speakIndonesian(text) {
  if (!text || !('speechSynthesis' in window)) return false
  const speech = window.speechSynthesis
  const voices = speech.getVoices()
  const indonesianVoices = voices.filter((voice) => voice.lang?.toLowerCase().startsWith('id'))
  const indonesianVoice = indonesianVoices.find((voice) => voice.name.toLowerCase().includes('andika'))
    || indonesianVoices.find((voice) => voice.lang.toLowerCase() === 'id-id')
    || indonesianVoices[0]
  // Do not let the browser silently substitute its default English voice.
  if (!indonesianVoice) return false

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = indonesianVoice
  utterance.lang = indonesianVoice.lang || 'id-ID'
  speech.speak(utterance)
  return true
}
