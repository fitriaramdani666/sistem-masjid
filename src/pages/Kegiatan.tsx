import React, { useState, useEffect } from 'react';

interface AgendaKegiatan {
  id: number;
  nama_kegiatan: string;
  tanggal?: string;
  penceramah?: string;
  waktu: string;
  lokasi: string;
}

export default function Kegiatan() {
  const [nama, setNama] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [waktu, setWaktu] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [kegiatanList, setKegiatanList] = useState<AgendaKegiatan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState('');

  const fetchKegiatan = async () => {
    try {
      setIsFetching(true);
      const response = await fetch('http://localhost:5000/api/kegiatan');
      if (!response.ok) {
        throw new Error('Gagal mengambil data kegiatan dari server');
      }
      const data: AgendaKegiatan[] = await response.json();
      setKegiatanList(data);
    } catch (err: any) {
      console.error('Error fetch kegiatan:', err);
      setError('Gagal memuat jadwal kegiatan. Pastikan backend menyala.');
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchKegiatan();
  }, []);

  const resetForm = () => {
    setNama('');
    setTanggal('');
    setWaktu('');
    setLokasi('');
    setEditingId(null);
  };

  const handleStartEdit = (item: AgendaKegiatan) => {
    setError('');
    setEditingId(item.id);
    setNama(item.nama_kegiatan || '');
    setTanggal(item.tanggal ? String(item.tanggal).slice(0, 10) : '');
    setWaktu(item.waktu || '');
    setLokasi(item.lokasi || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nama.trim() || !tanggal || !waktu.trim() || !lokasi.trim()) {
      setError('Semua kolom kegiatan wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const isEditing = editingId !== null;
      const url = isEditing
        ? `http://localhost:5000/api/kegiatan/${editingId}`
        : 'http://localhost:5000/api/kegiatan';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nama_kegiatan: nama.trim(),
          tanggal,
          penceramah: '-',
          waktu: waktu.trim(),
          lokasi: lokasi.trim(),
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.error || (isEditing ? 'Gagal memperbarui kegiatan' : 'Gagal menyimpan kegiatan')
        );
      }

      resetForm();
      await fetchKegiatan();
    } catch (err: any) {
      console.error('Error simpan/edit kegiatan:', err);
      setError(err.message || 'Gagal memproses data kegiatan.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number, namaKegiatan: string) => {
    const yakin = window.confirm(`Hapus kegiatan "${namaKegiatan}"?`);
    if (!yakin) return;

    setError('');
    setDeletingId(id);
    try {
      const response = await fetch(`http://localhost:5000/api/kegiatan/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Gagal menghapus kegiatan');
      }

      if (editingId === id) {
        resetForm();
      }
      await fetchKegiatan();
    } catch (err: any) {
      console.error('Error hapus kegiatan:', err);
      setError(err.message || 'Gagal menghapus kegiatan dari server.');
    } finally {
      setDeletingId(null);
    }
  };

  const getBadgeTanggal = (tglStr?: string) => {
    if (!tglStr) {
      return { hari: 'JAD', tanggalAngka: '--' };
    }
    const parsed = new Date(tglStr);
    if (isNaN(parsed.getTime())) {
      return { hari: 'JAD', tanggalAngka: '--' };
    }
    const hari = parsed
      .toLocaleDateString('id-ID', { weekday: 'short' })
      .replace('.', '')
      .toUpperCase();
    const tanggalAngka = String(parsed.getDate()).padStart(2, '0');
    return { hari, tanggalAngka };
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 space-y-8 font-sans text-slate-800">
      
      {/* Header */}
      <div className="border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Jadwal Kegiatan</h1>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
            AGENDA MASJID
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Kelola agenda pengajian, khutbah, dan kegiatan sosial Masjid Pasundan 2 Bandung.
        </p>
      </div>

      {/* Pesan Error */}
      {error && (
        <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl text-sm border border-rose-200 font-medium">
          {error}
        </div>
      )}

      {/* Form Tambah / Edit Kegiatan */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-blue-600 font-bold text-lg">📅</span>
            <h2 className="text-base font-bold text-slate-900">
              {editingId !== null ? 'Edit Kegiatan' : 'Tambah Kegiatan Baru'}
            </h2>
          </div>
          {editingId !== null && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Mode Edit #{editingId}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Nama Kegiatan
            </label>
            <input
              type="text"
              placeholder="Contoh: Kajian Rutin Malam Jumat, Kerja Bakti"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Tanggal
              </label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Waktu / Jam
              </label>
              <input
                type="text"
                placeholder="Contoh: 18:30 - Selesai"
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Lokasi / Ruangan
            </label>
            <input
              type="text"
              placeholder="Contoh: Ruang Utama Masjid, Halaman Utama"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-5 py-3 rounded-xl transition active:scale-95"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className={`font-semibold text-sm px-6 py-3 rounded-xl transition active:scale-95 shadow-sm text-white ${
                isLoading
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isLoading
                ? 'Menyimpan...'
                : editingId !== null
                ? 'Simpan Perubahan'
                : 'Tambah Kegiatan'}
            </button>
          </div>
        </form>
      </div>

      {/* Daftar Kegiatan */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Daftar Agenda Terjadwal</h2>
          <span className="text-xs text-slate-400">
            {kegiatanList.length} Kegiatan Terdaftar
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {isFetching ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Memuat jadwal kegiatan...
            </div>
          ) : kegiatanList.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Belum ada kegiatan yang terdaftar.
            </div>
          ) : (
            kegiatanList.map((item) => {
              const badge = getBadgeTanggal(item.tanggal);
              return (
                <div
                  key={item.id}
                  className="p-5 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex flex-col items-center justify-center shrink-0">
                      <span className="text-xs font-bold uppercase">{badge.hari}</span>
                      <span className="text-sm font-extrabold">{badge.tanggalAngka}</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{item.nama_kegiatan}</h3>
                      <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                        {item.tanggal && <span>📅 {item.tanggal}</span>}
                        <span>⏰ {item.waktu}</span>
                        <span>📍 {item.lokasi}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                      Terjadwal
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/80 transition"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === item.id}
                      onClick={() => handleDelete(item.id, item.nama_kegiatan)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/80 transition disabled:opacity-50"
                    >
                      {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}