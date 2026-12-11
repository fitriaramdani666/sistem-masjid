// @ts-nocheck
import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Inisialisasi Klien Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("SUPABASE_URL dan SUPABASE_ANON_KEY wajib diisi di file .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// ================= API ENDPOINTS =================

// API Login
app.post('/api/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;

  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, username')
      .eq('username', String(username || '').trim())
      .eq('password', password)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    if (data) {
      return res.json({ success: true, message: "Login berhasil!", data });
    }

    return res.json({ success: false, message: "Username atau password salah!" });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// API Dashboard Ringkasan
app.get('/api/dashboard', async (_req: Request, res: Response) => {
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
    const totalMasuk = semuaKas
      .filter((item: any) => item.tipe === 'Masuk')
      .reduce((sum: number, item: any) => sum + Number(item.jumlah || 0), 0);

    const totalKeluar = semuaKas
      .filter((item: any) => item.tipe === 'Keluar')
      .reduce((sum: number, item: any) => sum + Number(item.jumlah || 0), 0);

    return res.json({
      totalSaldoKas: totalMasuk - totalKeluar,
      totalMasuk,
      totalKeluar,
      totalKegiatan: (kegiatanRes.data || []).length,
      totalInventaris: (inventarisRes.data || []).length,
      transaksiTerakhir: semuaKas.slice(0, 5),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Gagal memuat data dashboard' });
  }
});

// API Manajemen Kas
app.get('/api/kas', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('kas')
    .select('*')
    .order('id', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/kas', async (req: Request, res: Response) => {
  const { tipe, keterangan, jumlah } = req.body;
  const tanggal = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from('kas')
    .insert([{ tanggal, tipe, keterangan, jumlah: Number(jumlah) }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, id: data?.id, data });
});

// API Manajemen Inventaris
app.get('/api/inventaris', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('inventaris')
    .select('*')
    .order('id', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/inventaris', async (req: Request, res: Response) => {
  const { nama_barang, jumlah, kondisi } = req.body;

  const { data, error } = await supabase
    .from('inventaris')
    .insert([{ nama_barang, jumlah: Number(jumlah), kondisi }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, id: data?.id, data });
});

app.put('/api/inventaris/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nama_barang, jumlah, kondisi } = req.body;

  const { data, error } = await supabase
    .from('inventaris')
    .update({ nama_barang, jumlah: Number(jumlah), kondisi })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

app.delete('/api/inventaris/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from('inventaris')
    .delete()
    .eq('id', id)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  if (!data || data.length === 0) {
    return res.status(404).json({ error: 'Barang inventaris tidak ditemukan atau tidak terhapus' });
  }

  res.json({ success: true, message: 'Data inventaris berhasil dihapus', data });
});

app.delete('/api/kas/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from('kas')
    .delete()
    .eq('id', id)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  if (!data || data.length === 0) {
    return res.status(404).json({ error: 'Data kas tidak ditemukan atau tidak terhapus' });
  }

  res.json({ success: true, message: 'Data kas berhasil dihapus', data });
});
// API Manajemen Kegiatan
app.get('/api/kegiatan', async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from('kegiatan')
    .select('*')
    .order('id', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data || []);
});

app.post('/api/kegiatan', async (req: Request, res: Response) => {
  const { nama_kegiatan, tanggal, penceramah, waktu, lokasi } = req.body;

  const payload: Record<string, any> = {
    nama_kegiatan,
    penceramah: penceramah ?? '-',
    waktu,
    lokasi,
  };

  if (tanggal) {
    payload.tanggal = tanggal;
  }

  const { data, error } = await supabase
    .from('kegiatan')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('❌ Gagal simpan kegiatan:', error.message);
    return res.status(500).json({ error: error.message });
  }

  res.json({ success: true, id: data?.id, data });
});

app.put('/api/kegiatan/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nama_kegiatan, tanggal, penceramah, waktu, lokasi } = req.body;

  const payload: Record<string, any> = {
    nama_kegiatan,
    waktu,
    lokasi,
  };

  if (penceramah !== undefined) {
    payload.penceramah = penceramah;
  }
  if (tanggal !== undefined) {
    payload.tanggal = tanggal;
  }

  const { data, error } = await supabase
    .from('kegiatan')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

app.delete('/api/kegiatan/:id', async (req: Request, res: Response) => {
  const { id } = req.params;

  const { error } = await supabase
    .from('kegiatan')
    .delete()
    .eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, message: 'Data kegiatan berhasil dihapus' });
});

// ================= JALANKAN SERVER =================
const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log("==========================================");
  console.log(` Backend Server berjalan di Port ${PORT} `);
  console.log(` URL: http://localhost:${PORT}           `);
  console.log("==========================================");
});