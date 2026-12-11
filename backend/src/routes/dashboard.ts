import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const [kasRes, kegiatanRes, inventarisRes] = await Promise.all([
      supabase.from('kas').select('*').order('id', { ascending: false }),
      supabase.from('kegiatan').select('*').order('id', { ascending: false }),
      supabase.from('inventaris').select('*').order('id', { ascending: false }),
    ]);

    if (kasRes.error) {
      return res.status(400).json({ error: `Gagal memuat kas: ${kasRes.error.message}` });
    }
    if (kegiatanRes.error) {
      return res.status(400).json({ error: `Gagal memuat kegiatan: ${kegiatanRes.error.message}` });
    }
    if (inventarisRes.error) {
      return res.status(400).json({ error: `Gagal memuat inventaris: ${inventarisRes.error.message}` });
    }

    const semuaKas = kasRes.data || [];
    const semuaKegiatan = kegiatanRes.data || [];
    const semuaInventaris = inventarisRes.data || [];

    const totalMasuk = semuaKas
      .filter((item: any) => item.tipe === 'Masuk')
      .reduce((acc: number, item: any) => acc + Number(item.jumlah || 0), 0);

    const totalKeluar = semuaKas
      .filter((item: any) => item.tipe === 'Keluar')
      .reduce((acc: number, item: any) => acc + Number(item.jumlah || 0), 0);

    const totalSaldoKas = totalMasuk - totalKeluar;
    const transaksiTerakhir = semuaKas.slice(0, 5);

    return res.json({
      totalSaldoKas,
      totalMasuk,
      totalKeluar,
      totalKegiatan: semuaKegiatan.length,
      totalInventaris: semuaInventaris.length,
      transaksiTerakhir,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Terjadi kesalahan pada server' });
  }
});

export default router;