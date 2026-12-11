import Dashboard from './pages/Dashboard';
import { useState } from 'react'
import Inventaris from './pages/Inventaris'
import Kas from './pages/Kas'
import Kegiatan from './pages/Kegiatan'
import Login from './pages/Login'

// =========================================================
// KOMPONEN IKON VECTOR (SVG)
// =========================================================

const MosqueIcon = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a1 1 0 011 1v1.08a6.002 6.002 0 015 5.92v2h1a1 1 0 011 1v9a1 1 0 01-1 1h-4v-4a2 2 0 00-4 0v4H5a1 1 0 01-1-1v-9a1 1 0 011-1h1V10a6.002 6.002 0 015-5.92V3a1 1 0 011-1zm0 4a4 4 0 00-4 4v2h8V10a4 4 0 00-4-4zm0 7a1.5 1.5 0 00-1.5 1.5V18h3v-1.5A1.5 1.5 0 0012 13z"/>
  </svg>
)

const HomeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)

const WalletIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2a2 2 0 012-2h2a2 2 0 012 2v2z" />
  </svg>
)

const CalendarIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const BoxIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
  </svg>
)

const LogoutIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
)

// Watermark Background
const MosqueImageWatermark = () => (
  <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-0">
    <img 
      src="/masjid-bg.png" 
      alt="Masjid Pasundan 2 Bandung" 
      className="w-[500px] max-w-full opacity-15 object-contain select-none"
    />
  </div>
)

export default function App() {
  // Cek apakah user sudah login sebelumnya di browser
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('isLoggedIn') === 'true'
  })
  
  const [menuAktif, setMenuAktif] = useState('home')

  // Fungsi Login
  const handleLogin = () => {
    localStorage.setItem('isLoggedIn', 'true')
    setIsLoggedIn(true)
    setMenuAktif('home') // Otomatis diarahkan ke Dashboard
  }

  // Fungsi Logout
  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    setIsLoggedIn(false)
  }

  // Jika belum login, tampilkan halaman Login
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  const menus = [
    { id: 'home', label: 'Dashboard', icon: <HomeIcon /> },
    { id: 'kas', label: 'Manajemen Kas', icon: <WalletIcon /> },
    { id: 'kegiatan', label: 'Jadwal Kegiatan', icon: <CalendarIcon /> },
    { id: 'inventaris', label: 'Inventaris Barang', icon: <BoxIcon /> }
  ]

  const activeLabel = menus.find(m => m.id === menuAktif)?.label

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-emerald-800 text-white flex flex-col shadow-lg z-20">
        <div className="p-6 border-b border-emerald-700/50 flex items-center gap-3">
          <div className="p-2 bg-emerald-700/60 rounded-lg text-emerald-200">
            <MosqueIcon className="w-7 h-7 text-emerald-200" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide leading-tight uppercase">PASUNDAN 2 BANDUNG</h1>
            <p className="text-xs text-emerald-300">Sistem Informasi Masjid</p>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {menus.map((menu) => (
            <button
              key={menu.id}
              onClick={() => setMenuAktif(menu.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-medium text-sm
                ${menuAktif === menu.id 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-emerald-100 hover:bg-emerald-700/50 hover:text-white'
                }`}
            >
              {menu.icon}
              <span>{menu.label}</span>
            </button>
          ))}
        </nav>
        
        {/* Tombol Logout di Bottom Sidebar */}
        <div className="p-4 border-t border-emerald-700/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-200 hover:bg-red-700/40 hover:text-white transition text-sm font-medium"
          >
            <LogoutIcon />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </aside>

      {/* AREA KANAN (TOPBAR & KONTEN) */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* TOPBAR */}
        <header className="bg-white h-20 shadow-sm border-b border-gray-200 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold text-gray-800">
              {activeLabel}
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
              PASUNDAN 2 BANDUNG 
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-600">Admin</span>
            <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold shadow-sm">
              P2
            </div>
          </div>
        </header>

        {/* KONTEN UTAMA DENGAN BACKGROUND MASJID */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          
          <div className="relative bg-white/95 backdrop-blur-sm rounded-xl shadow-sm border border-gray-100 p-6 min-h-[500px] overflow-hidden">
            
            <MosqueImageWatermark />

           <div className="relative z-10">
  {menuAktif === 'home' && <Dashboard />}
  {menuAktif === 'kas' && <Kas />}
  {menuAktif === 'kegiatan' && <Kegiatan />}
  {menuAktif === 'inventaris' && <Inventaris />}
</div>
         

          </div>
        </main>

      </div>
    </div>
  )
}