import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase';

const router = Router();

// GET: Ambil semua data kas
router.get('/', async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('kas')
      .select('*')
      .order('id', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    return res.json(data || []);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST: Tambah data kas baru
router.post('/', async (req: Request, res: Response) => {
  try {
    const { tipe, keterangan, jumlah } = req.body;
    const { data, error } = await supabase
      .from('kas')
      .insert([{ tipe, keterangan, jumlah }])
      .select();

    if (error) return res.status(400).json({ error: error.message });
    return res.status(201).json(data[0]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PUT: Edit data kas berdasarkan ID
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { tipe, keterangan, jumlah } = req.body;
    const { data, error } = await supabase
      .from('kas')
      .update({ tipe, keterangan, jumlah })
      .eq('id', id)
      .select();

    if (error) return res.status(400).json({ error: error.message });
    return res.json(data[0]);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// DELETE: Hapus data kas berdasarkan ID
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('kas').delete().eq('id', id);

    if (error) return res.status(400).json({ error: error.message });
    return res.json({ message: 'Data kas berhasil dihapus' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;