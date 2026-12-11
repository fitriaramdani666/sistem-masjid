import { useState, FormEvent } from 'react'

interface LoginProps {
  onLogin: () => void
}

// Tambahan: Interface untuk menangkap tipe kembalian (response) dari backend Express
interface ApiResponse {
  success: boolean
  message?: string
  data?: any
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Mengirim request login ke Backend Express
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      })

      // Menerapkan interface ApiResponse ke hasil parsing JSON
      const result: ApiResponse = await response.json()

      if (result.success) {
        onLogin() // Berhasil, alihkan ke Dashboard
      } else {
        // Tampilkan pesan error dari database (misal: "Username atau password salah!")
        setError(result.message || 'Username atau password salah!')
      }
    } catch (err) {
      console.error("Error saat login:", err)
      setError('Gagal terhubung ke server. Pastikan backend menyala.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-emerald-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Background Watermark Gambar Masjid Pasundan 2 */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-10">
        <img 
          src="/masjid-bg.png" 
          alt="Masjid Pasundan 2" 
          className="w-[600px] object-contain select-none"
        />
      </div>

      {/* Card Form Login */}
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full relative z-10 border border-emerald-100">
        
        {/* Header Logo & Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
            <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2a1 1 0 011 1v1.08a6.002 6.002 0 015 5.92v2h1a1 1 0 011 1v9a1 1 0 01-1 1h-4v-4a2 2 0 00-4 0v4H5a1 1 0 01-1-1v-9a1 1 0 011-1h1V10a6.002 6.002 0 015-5.92V3a1 1 0 011-1zm0 4a4 4 0 00-4 4v2h8V10a4 4 0 00-4-4zm0 7a1.5 1.5 0 00-1.5 1.5V18h3v-1.5A1.5 1.5 0 0012 13z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-wide uppercase">PASUNDAN 2</h1>
          <p className="text-xs text-emerald-600 font-medium tracking-wider mt-1">SISTEM INFORMASI MASJID</p>
        </div>

        {/* Pesan Error */}
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200 text-center font-medium">
            {error}
          </div>
        )}

        {/* Form Input */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input 
              type="text"
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              required
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full font-semibold py-2.5 rounded-lg shadow-md transition duration-200 mt-2 text-white ${
              isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isLoading ? 'Memeriksa Data...' : 'Masuk ke Sistem'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-400 border-t pt-4">
          Sistem Informasi Manajemen Masjid Pasundan 2
        </div>

      </div>
    </div>
  )
}