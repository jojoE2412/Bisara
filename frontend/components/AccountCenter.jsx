import { ArrowUpRight, KeyRound, LogOut, Moon, Sun, UserPlus, UserRound, X } from 'lucide-react'

function AccountCenter({ user, theme, setTheme, savedAccounts, onAddAccount, onSaveName, onSignOut, nameDraft, setNameDraft, busy, message, onClose }) {
  return (
    <div className="account-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="account-center" role="dialog" aria-modal="true" aria-labelledby="account-center-title">
        <header className="account-center-heading">
          <span className="account-center-mark"><UserRound size={20} /></span>
          <div><h2 id="account-center-title">Akun & pengaturan</h2><p>Kelola profil dan pengalaman BISARA.</p></div>
          <button className="icon-button" type="button" aria-label="Tutup" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="account-center-body">
          <section className="account-section">
            <h3>Pengelola akun</h3>
            {user ? <>
              <div className="account-current-user">{user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : <span>{(user.displayName || user.email || 'B').charAt(0).toUpperCase()}</span>}<div><strong>{user.displayName || 'Pengguna BISARA'}</strong><small>{user.email}</small></div></div>
              <form className="account-name-form" onSubmit={onSaveName}>
                <label htmlFor="bisara-display-name">Nama tampilan BISARA</label>
                <div><input id="bisara-display-name" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} maxLength={80} placeholder="Masukkan nama" /><button className="button button-primary" type="submit" disabled={busy || !nameDraft.trim()}>Simpan</button></div>
                <small>Perubahan nama ini berlaku di profil BISARA.</small>
              </form>
              <a className="account-security-link" href="https://myaccount.google.com/security" target="_blank" rel="noreferrer"><KeyRound size={16} /><span><strong>Ganti sandi Google</strong><small>Sandi dikelola oleh Google</small></span><ArrowUpRight size={14} /></a>
            </> : <p className="account-empty-note">Masuk dengan Google untuk mengelola profil dan akun.</p>}
          </section>
          <section className="account-section">
            <div className="account-section-heading"><h3>Akun Google</h3><button type="button" onClick={() => onAddAccount()} disabled={busy}><UserPlus size={15} /> Tambah akun</button></div>
            {savedAccounts.length ? <div className="account-list">{savedAccounts.map((account) => <button className={`account-list-item ${user?.uid === account.uid ? 'active' : ''}`} key={account.uid} type="button" onClick={() => user?.uid !== account.uid && onAddAccount(account.email)} disabled={busy || user?.uid === account.uid}><span className="account-list-avatar">{account.photoURL ? <img src={account.photoURL} alt="" referrerPolicy="no-referrer" /> : (account.displayName || account.email || 'G').charAt(0).toUpperCase()}</span><span><strong>{account.displayName || account.email}</strong><small>{account.email}</small></span><small>{user?.uid === account.uid ? 'Aktif' : 'Pilih'}</small></button>)}</div> : <p className="account-empty-note">Akun Google lain yang pernah digunakan di perangkat ini akan muncul di sini.</p>}
            <small className="account-section-help">Memilih akun akan membuka konfirmasi Google sebelum BISARA berpindah akun.</small>
          </section>
          <section className="account-section account-theme-row"><span className="account-theme-icon">{theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}</span><span><strong>Tema halaman</strong><small>{theme === 'dark' ? 'Gelap' : 'Terang'}</small></span><button className="theme-toggle" type="button" role="switch" aria-checked={theme === 'dark'} aria-label="Ganti tema terang atau gelap" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><i /></button></section>
          {user && <button className="account-signout" type="button" onClick={onSignOut} disabled={busy}><LogOut size={16} /> Keluar dari akun</button>}
          {message && <p className="account-message" role="status">{message}</p>}
        </div>
      </section>
    </div>
  )
}

export default AccountCenter
