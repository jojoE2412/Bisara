export const ACCOUNT_STORAGE_KEY = 'bisara-saved-google-accounts'

export const readSavedAccounts = () => {
  try { return JSON.parse(localStorage.getItem(ACCOUNT_STORAGE_KEY) || '[]') } catch { return [] }
}
