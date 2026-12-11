import React, { useState, useEffect } from 'react';

interface BarangInventaris {
  id: number;
  nama_barang: string;
  jumlah: number;
  kondisi: 'Baik' | 'Perlu Perbaikan' | 'Rusak' | string;
}

export default function Inventaris() {
  const [namaBarang, setNamaBarang] = useState('');
  const [jumlah, setJumlah] = useState('1');
  const [kondisi, setKondisi] = useState('Baik');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [barangList, setBarangList] = useState<BarangInventaris[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState('');

  const fetchInventaris = async () => {
    try {
      setIsFetching(true);
      const response = await fetch('http://localhost:5000/api/inventaris');
      if (!response.ok) {
        throw new Error('Gagal mengambil data inventaris dari server');
      }
      const data: BarangInventaris[] = await response.json();
      setBarangList(data);
    } catch (err: any) {
      console.error('Error fetch inventaris:', err);
      setError('Gagal memuat data inventaris. Pastikan backend menyala.');
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchInventaris();
  }, []);

  const resetForm = () => {
    setNamaBarang('');
    setJumlah('1');
    setKondisi('Baik');
    setEditingId(null);
  };

  const handleStartEdit = (item: BarangInventaris) => {
    setError('');
    setEditingId(item.id);
    setNamaBarang(item.nama_barang || '');
    setJumlah(String(item.jumlah ?? 1));
    setKondisi(item.kondisi || 'Baik');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const jumlahAngka = Number(jumlah);
    if (!namaBarang.trim() || isNaN(jumlahAngka) || jumlahAngka < 1) {
      setError('Nama barang dan jumlah minimal 1 wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const isEditing = editingId !== null;
      const url = isEditing
        ? `http://localhost:5000/api/inventaris/${editingId}`
        : 'http://localhost:5000/api/inventaris';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nama_barang: namaBarang.trim(),
          jumlah: jumlahAngka,
          kondisi,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.error || (isEditing ? 'Gagal memperbarui barang' : 'Gagal menyimpan barang')
        );
      }

      resetForm();
      await fetchInventaris();
    } catch (err: any) {
      console.error('Error simpan/edit inventaris:', err);
      setError(err.message || 'Gagal memproses data barang.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number, nama: string) => {
    const yakin = window.confirm(`Hapus barang "${nama}" dari inventaris?`);
    if (!yakin) return;

    setError('');
    setDeletingId(id);
    try {
      const response = await fetch(`http://localhost:5000/api/inventaris/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Gagal menghapus barang');
      }

      if (editingId === id) {
        resetForm();
      }
      await fetchInventaris();
    } catch (err: any) {
      console.error('Error hapus inventaris:', err);
      setError(err.message || 'Gagal menghapus barang dari server.');
    } finally {
      setDeletingId(null);
    }
  };

  const getKondisiBadge = (kondisiItem: string) => {
    if (kondisiItem === 'Baik') {
      return 'bg-emerald-50 text-emerald-700';
    }
    if (kondisiItem === 'Perlu Perbaikan') {
      return 'bg-amber-50 text-amber-700';
    }
    return 'bg-rose-50 text-rose-700';
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 space-y-8 font-sans text-slate-800">
      
      {/* Header */}
      <div className="border-b border-slate-200/60 pb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inventaris Barang</h1>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
            ASET MASJID
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Pendataan dan pemantauan aset serta fasilitas pendukung Masjid Pasundan 2 Bandung.
        </p>
      </div>

      {/* Pesan Error */}
      {error && (
        <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl text-sm border border-rose-200 font-medium">
          {error}
        </div>
      )}

      {/* Form Tambah / Edit Barang */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 font-bold text-lg">📦</span>
            <h2 className="text-base font-bold text-slate-900">
              {editingId !== null ? 'Edit Barang Inventaris' : 'Tambah Barang Baru'}
            </h2>
          </div>
          {editingId !== null && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Mode Edit #{editingId}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Nama Barang
            </label>
            <input
              type="text"
              placeholder="Contoh: Sound System, Sajadah Panjang"
              value={namaBarang}
              onChange={(e) => setNamaBarang(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Jumlah
            </label>
            <input
              type="number"
              min="1"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Kondisi
            </label>
            <div className="flex flex-wrap gap-2">
              <select
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value)}
                className="flex-1 min-w-[130px] bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
              >
                <option value="Baik">Baik</option>
                <option value="Perlu Perbaikan">Perlu Perbaikan</option>
                <option value="Rusak">Rusak</option>
              </select>
              <button
                type="submit"
                disabled={isLoading}
                className={`font-semibold text-sm px-5 py-3 rounded-xl transition active:scale-95 shrink-0 shadow-sm text-white ${
                  isLoading
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isLoading ? 'Menyimpan...' : editingId !== null ? 'Simpan' : 'Tambah'}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-4 py-3 rounded-xl transition active:scale-95 shrink-0"
                >
                  Batal
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Tabel Inventaris */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Daftar Barang Inventaris</h2>
          <span className="text-xs text-slate-400">Total {barangList.length} Aset</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Nama Barang</th>
                <th className="py-3.5 px-6 font-semibold text-center">Jumlah</th>
                <th className="py-3.5 px-6 font-semibold">Kondisi</th>
                <th className="py-3.5 px-6 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isFetching ? (
                <tr>
                  <td colSpan={4} className="py-8 px-6 text-center text-slate-400">
                    Memuat data inventaris...
                  </td>
                </tr>
              ) : barangList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-6 text-center text-slate-400">
                    Belum ada barang inventaris yang tercatat.
                  </td>
                </tr>
              ) : (
                barangList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6 font-medium text-slate-900">{item.nama_barang}</td>
                    <td className="py-4 px-6 text-center font-semibold text-slate-700">
                      {item.jumlah}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${getKondisiBadge(
                          item.kondisi
                        )}`}
                      >
                        ● {item.kondisi}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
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
                          onClick={() => handleDelete(item.id, item.nama_barang)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/80 transition disabled:opacity-50"
                        >
                          {deletingId === item.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}