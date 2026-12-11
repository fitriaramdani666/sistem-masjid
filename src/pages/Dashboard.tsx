import React, { useState, useEffect, useCallback } from 'react';

interface TransaksiTerakhir {
  id: number;
  tanggal: string;
  tipe: 'Masuk' | 'Keluar' | string;
  keterangan: string;
  jumlah: number;
}

interface DashboardSummary {
  totalSaldoKas: number;
  totalKegiatan: number;
  totalInventaris: number;
  transaksiTerakhir: TransaksiTerakhir[];
}

interface DashboardProps {
  onNavigate?: (menu: 'kas' | 'kegiatan' | 'inventaris') => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<DashboardSummary>({
    totalSaldoKas: 0,
    totalKegiatan: 0,
    totalInventaris: 0,
    transaksiTerakhir: [],
  });

  const fetchDashboard = useCallback(async (withSpinner = false) => {
    try {
      if (withSpinner) setLoading(true);
      setError('');

      const response = await fetch('http://localhost:5000/api/dashboard');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal memuat ringkasan dashboard');
      }

      setSummary({
        totalSaldoKas: Number(data.totalSaldoKas ?? 0),
        totalKegiatan: Number(data.totalKegiatan ?? 0),
        totalInventaris: Number(data.totalInventaris ?? 0),
        transaksiTerakhir: Array.isArray(data.transaksiTerakhir) ? data.transaksiTerakhir : [],
      });
    } catch (err: any) {
      console.error('Error fetch dashboard:', err);
      setError(err.message || 'Gagal terhubung ke server dashboard.');
    } finally {
      if (withSpinner) {
        setTimeout(() => setLoading(false), 300);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchDashboard(true);
  }, [fetchDashboard]);

  const handleRefresh = () => {
    fetchDashboard(true);
  };

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(angka);
  };

  const handleShortcutClick = (target: 'kas' | 'kegiatan' | 'inventaris') => {
    if (onNavigate) {
      onNavigate(target);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 space-y-8 font-sans text-slate-800">
      
      {/* Header Utama */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard Utama</h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Pasundan 2 Bandung
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Ringkasan data operasional, jadwal kegiatan, aset, dan transaksi keuangan Masjid Pasundan 2 Bandung.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold shadow-sm hover:bg-slate-50 hover:text-slate-900 transition active:scale-[0.98]"
        >
          <svg
            className={`w-4 h-4 text-slate-500 ${loading ? 'animate-spin' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Segarkan Data
        </button>
      </div>

      {/* Pesan Error */}
      {error && (
        <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl text-sm border border-rose-200 font-medium">
          {error}
        </div>
      )}

      {/* Grid Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Card 1: Total Saldo Kas */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-emerald-300 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Saldo Kas</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              💰
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-slate-900">
              {loading && summary.transaksiTerakhir.length === 0
                ? 'Memuat...'
                : formatRupiah(summary.totalSaldoKas)}
            </div>
            <div className="mt-2 text-xs font-medium text-emerald-600 flex items-center gap-1">
              <span>●</span> Real-time dari Kas Masjid
            </div>
          </div>
        </div>

        {/* Card 2: Total Kegiatan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-300 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Kegiatan</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              📅
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-slate-900">
              {loading ? '...' : `${summary.totalKegiatan} Kegiatan`}
            </div>
            <div className="mt-2 text-xs font-medium text-slate-400">Agenda terjadwal di sistem</div>
          </div>
        </div>

        {/* Card 3: Total Inventaris */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-amber-300 transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Inventaris</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              📦
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-slate-900">
              {loading ? '...' : `${summary.totalInventaris} Aset`}
            </div>
            <div className="mt-2 text-xs font-medium text-amber-600">Barang inventaris terdata</div>
          </div>
        </div>

      </div>

      {/* Grid Utama (Transaksi Kas Terakhir & Akses Ringkas) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Kolom Kiri (2/3): Transaksi Kas Terakhir */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Transaksi Kas Terakhir</h2>
              <p className="text-xs text-slate-400 mt-0.5">Catatan arus kas masuk dan keluar terbaru</p>
            </div>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {summary.transaksiTerakhir.length} Teratas
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {summary.transaksiTerakhir.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                {loading ? 'Memuat transaksi kas...' : 'Belum ada transaksi kas tercatat.'}
              </div>
            ) : (
              summary.transaksiTerakhir.map((item) => {
                const isMasuk = item.tipe === 'Masuk';
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:px-6 hover:bg-slate-50/80 transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                          isMasuk
                            ? 'bg-emerald-100/70 text-emerald-700'
                            : 'bg-rose-100/70 text-rose-700'
                        }`}
                      >
                        {isMasuk ? '+' : '-'}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{item.keterangan}</div>
                        <div className="text-xs text-slate-400">{item.tanggal || '-'}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-sm font-bold ${
                          isMasuk ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {isMasuk ? '+' : '-'}
                        {formatRupiah(Number(item.jumlah || 0))}
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                        {isMasuk ? 'Kas Masuk' : 'Kas Keluar'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Kolom Kanan (1/3): Akses Ringkas */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="pb-4 border-b border-slate-100 mb-5">
              <h2 className="text-base font-bold text-slate-900">Akses Ringkas</h2>
              <p className="text-xs text-slate-400 mt-0.5">Navigasi cepat ke modul utama</p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => handleShortcutClick('kas')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-emerald-50/50 hover:border-emerald-200 transition group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold text-sm">
                      💰
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800 group-hover:text-emerald-700 transition">
                        Manajemen Kas
                      </h3>
                      <p className="text-xs text-slate-400">Catat kas masuk & keluar</p>
                    </div>
                  </div>
                  <span className="text-slate-400 group-hover:text-emerald-600 transition">→</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleShortcutClick('kegiatan')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-blue-50/50 hover:border-blue-200 transition group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-sm">
                      📅
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition">
                        Jadwal Kegiatan
                      </h3>
                      <p className="text-xs text-slate-400">Kelola agenda masjid</p>
                    </div>
                  </div>
                  <span className="text-slate-400 group-hover:text-blue-600 transition">→</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleShortcutClick('inventaris')}
                className="w-full text-left p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-amber-50/50 hover:border-amber-200 transition group cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-semibold text-sm">
                      📦
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800 group-hover:text-amber-700 transition">
                        Inventaris Barang
                      </h3>
                      <p className="text-xs text-slate-400">Data aset & fasilitas masjid</p>
                    </div>
                  </div>
                  <span className="text-slate-400 group-hover:text-amber-600 transition">→</span>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <span className="text-xs text-slate-400 font-medium">Sistem Informasi Masjid Pasundan 2</span>
          </div>
        </div>

      </div>

    </div>
  );
}