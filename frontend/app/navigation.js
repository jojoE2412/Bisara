import { AudioLines, Hand, History, Info, LayoutDashboard, Play } from 'lucide-react'

export const pagePaths = {
  landing: '/',
  dashboard: '/dashboard',
  sign: '/sign',
  gestures: '/gestures',
  voice: '/voice',
  history: '/history',
  about: '/about',
  login: '/login',
  register: '/register',
}

export const pathPages = Object.fromEntries(Object.entries(pagePaths).map(([key, value]) => [value, key]))

export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'sign', label: 'Isyarat ke Teks', icon: Hand },
  { id: 'gestures', label: 'Panduan Gerakan', icon: Play },
  { id: 'voice', label: 'Suara ke Teks', icon: AudioLines },
  { id: 'history', label: 'Riwayat Terjemahan', icon: History },
  { id: 'about', label: 'Tentang BISARA', icon: Info },
]
