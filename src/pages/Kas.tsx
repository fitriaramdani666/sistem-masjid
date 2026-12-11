import React, { useState, useEffect, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface TransaksiKas {
  id: number;
  tanggal: string;
  tipe: 'Masuk' | 'Keluar' | string;
  keterangan: string;
  jumlah: number;
}

export default function Kas() {
  const [tipe, setTipe] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [keterangan, setKeterangan] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [transaksiList, setTransaksiList] = useState<TransaksiKas[]>([]);
  const [bulanFilter, setBulanFilter] = useState<string>('SEMUA');
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState('');

  const fetchKas = async () => {
    try {
      setIsFetching(true);
      const response = await fetch('http://localhost:5000/api/kas');
      if (!response.ok) {
        throw new Error('Gagal mengambil data kas dari server');
      }
      const data: TransaksiKas[] = await response.json();
      setTransaksiList(data);
    } catch (err: any) {
      console.error('Error fetch kas:', err);
      setError('Gagal memuat data kas. Pastikan backend menyala.');
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchKas();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const nominal = Number(jumlah);
    if (!keterangan.trim() || isNaN(nominal) || nominal <= 0) {
      setError('Keterangan dan jumlah harus diisi dengan benar.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/kas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tipe,
          keterangan: keterangan.trim(),
          jumlah: nominal,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Gagal menyimpan transaksi');
      }

      setKeterangan('');
      setJumlah('');
      await fetchKas();
    } catch (err: any) {
      console.error('Error simpan kas:', err);
      setError(err.message || 'Gagal menyimpan transaksi ke server.');
    } finally {
      setIsLoading(false);
    }
  };

  // Daftar bulan unik (YYYY-MM)
  const daftarBulan = useMemo(() => {
    const setBulan = new Set<string>();
    transaksiList.forEach((item) => {
      if (item.tanggal && item.tanggal.length >= 7) {
        setBulan.add(item.tanggal.slice(0, 7));
      }
    });
    return Array.from(setBulan).sort((a, b) => b.localeCompare(a));
  }, [transaksiList]);

  // Transaksi sesuai bulan terpilih
  const transaksiTersaring = useMemo(() => {
    if (bulanFilter === 'SEMUA') return transaksiList;
    return transaksiList.filter((item) => item.tanggal?.startsWith(bulanFilter));
  }, [transaksiList, bulanFilter]);

  // Ringkasan pemasukan, pengeluaran, dan selisih
  const totalMasuk = useMemo(
    () =>
      transaksiTersaring
        .filter((item) => item.tipe === 'Masuk')
        .reduce((sum, item) => sum + Number(item.jumlah || 0), 0),
    [transaksiTersaring]
  );

  const totalKeluar = useMemo(
    () =>
      transaksiTersaring
        .filter((item) => item.tipe === 'Keluar')
        .reduce((sum, item) => sum + Number(item.jumlah || 0), 0),
    [transaksiTersaring]
  );

  const saldoSaatIni = totalMasuk - totalKeluar;

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(angka);
  };

  const formatTanggal = (tanggalStr: string) => {
    if (!tanggalStr) return '-';
    const date = new Date(tanggalStr);
    if (isNaN(date.getTime())) return tanggalStr;
    return date.toLocaleDateString('id-ID');
  };

  const formatLabelBulan = (yyyyMm: string) => {
    if (yyyyMm === 'SEMUA') return 'Semua Periode';
    const [tahun, bulan] = yyyyMm.split('-');
    const date = new Date(Number(tahun), Number(bulan) - 1, 1);
    if (isNaN(date.getTime())) return yyyyMm;
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  };

  // Generate file PDF berbentuk tabel
  const handleDownloadPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const periodeTeks = formatLabelBulan(bulanFilter);

    // Judul & Header Laporan
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN KAS MASJID PASUNDAN 2 BANDUNG', 14, 18);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Periode : ${periodeTeks}`, 14, 25);
    doc.text(`Dicetak : ${new Date().toLocaleDateString('id-ID')}`, 14, 30);

    // Tabel Ringkasan Pemasukan & Pengeluaran
    autoTable(doc, {
      startY: 36,
      head: [['Total Pemasukan', 'Total Pengeluaran', 'Selisih / Saldo']],
      body: [
        [
          formatRupiah(totalMasuk),
          formatRupiah(totalKeluar),
          formatRupiah(saldoSaatIni),
        ],
      ],
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [4, 120, 87], textColor: 255 },
      columnStyles: {
        0: { halign: 'right', fontStyle: 'bold', textColor: [5, 150, 105] },
        1: { halign: 'right', fontStyle: 'bold', textColor: [225, 29, 72] },
        2: { halign: 'right', fontStyle: 'bold' },
      },
    });

    const afterSummaryY = (doc as any).lastAutoTable?.finalY || 52;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Rincian Transaksi Pemasukan & Pengeluaran', 14, afterSummaryY + 9);

    // Baris data untuk tabel rincian
    const tableRows =
      transaksiTersaring.length > 0
        ? transaksiTersaring.map((item, index) => {
            const isMasuk = item.tipe === 'Masuk';
            return [
              String(index + 1),
              formatTanggal(item.tanggal),
              isMasuk ? 'Kas Masuk' : 'Kas Keluar',
              item.keterangan,
              `${isMasuk ? '+' : '-'}${formatRupiah(Number(item.jumlah || 0))}`,
            ];
          })
        : [['-', '-', '-', 'Tidak ada transaksi pada periode ini', '-']];

    autoTable(doc, {
      startY: afterSummaryY + 13,
      head: [['No', 'Tanggal', 'Tipe', 'Keterangan', 'Jumlah']],
      body: tableRows,
      theme: 'striped',
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [15, 23, 42], textColor: 255 },
      columnStyles: {
        0: { halign: 'center', cellWidth: 12 },
        1: { cellWidth: 28 },
        2: { cellWidth: 28 },
        3: { cellWidth: 'auto' },
        4: { halign: 'right', cellWidth: 38, fontStyle: 'bold' },
      },
    });

    const namaFile = `Laporan_Kas_Pasundan2_${periodeTeks.replace(/\s+/g, '_')}.pdf`;
    doc.save(namaFile);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-8 space-y-8 font-sans text-slate-800">
      
      {/* Header */}
      <div className="border-b border-slate-200/60 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Manajemen Kas</h1>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              PASUNDAN 2 BANDUNG
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Catat, pantau, dan unduh laporan pemasukan serta pengeluaran kas masjid per bulan.
          </p>
        </div>

        {/* Kontrol Periode Bulan & Download PDF */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={bulanFilter}
            onChange={(e) => setBulanFilter(e.target.value)}
            aria-label="Filter Bulan"
            className="bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-xl px-3.5 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            <option value="SEMUA">Semua Bulan</option>
            {daftarBulan.map((bln) => (
              <option key={bln} value={bln}>
                {formatLabelBulan(bln)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition active:scale-[0.98]"
          >
            <span>📄</span>
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Pesan Error */}
      {error && (
        <div className="bg-rose-50 text-rose-600 p-3.5 rounded-xl text-sm border border-rose-200 font-medium">
          {error}
        </div>
      )}

      {/* Grid Ringkasan Kas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Total Pemasukan / Kas Masuk */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pemasukan ({formatLabelBulan(bulanFilter)})
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              ↓
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-3">
            {formatRupiah(totalMasuk)}
          </div>
        </div>

        {/* Total Pengeluaran / Kas Keluar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pengeluaran ({formatLabelBulan(bulanFilter)})
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              ↑
            </div>
          </div>
          <div className="text-2xl font-extrabold text-rose-500 mt-3">
            {formatRupiah(totalKeluar)}
          </div>
        </div>

        {/* Saldo Kas Saat Ini */}
        <div className="bg-emerald-700 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Selisih / Saldo
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-600/80 text-white flex items-center justify-center">
              💰
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white mt-3">
            {formatRupiah(saldoSaatIni)}
          </div>
        </div>

      </div>

      {/* Form Catat Transaksi Baru */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
          <span className="text-emerald-600 font-bold text-lg">+</span>
          <h2 className="text-base font-bold text-slate-900">Catat Transaksi Baru</h2>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Tipe Transaksi
            </label>
            <select
              value={tipe}
              onChange={(e) => setTipe(e.target.value as 'Masuk' | 'Keluar')}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
            >
              <option value="Masuk">Kas Masuk (Pemasukan)</option>
              <option value="Keluar">Kas Keluar (Pengeluaran)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Keterangan
            </label>
            <input
              type="text"
              placeholder="Contoh: Sedekah Subuh, Operasional Listrik"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Jumlah (Rp)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                placeholder="0"
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl p-3 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition outline-none"
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className={`font-semibold text-sm px-6 py-3 rounded-xl transition active:scale-95 shrink-0 shadow-sm text-white ${
                  isLoading
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isLoading ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Tabel Riwayat Transaksi */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Riwayat Transaksi ({formatLabelBulan(bulanFilter)})
          </h2>
          <span className="text-xs text-slate-400">
            Total {transaksiTersaring.length} Transaksi
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Tipe</th>
                <th className="py-3.5 px-6 font-semibold">Keterangan</th>
                <th className="py-3.5 px-6 font-semibold">Tanggal</th>
                <th className="py-3.5 px-6 font-semibold text-right">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isFetching ? (
                <tr>
                  <td colSpan={4} className="py-8 px-6 text-center text-slate-400">
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : transaksiTersaring.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-6 text-center text-slate-400">
                    Belum ada transaksi kas pada periode ini.
                  </td>
                </tr>
              ) : (
                transaksiTersaring.map((item) => {
                  const isMasuk = item.tipe === 'Masuk';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                            isMasuk
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          ● {isMasuk ? 'Kas Masuk' : 'Kas Keluar'}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-900">{item.keterangan}</td>
                      <td className="py-4 px-6 text-slate-400">{formatTanggal(item.tanggal)}</td>
                      <td
                        className={`py-4 px-6 text-right font-bold ${
                          isMasuk ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {isMasuk ? '+' : '-'}
                        {formatRupiah(Number(item.jumlah || 0))}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}