import { Router, Request, Response } from 'express';
import { supabase } from '../lib/supabase';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from('inventaris').select('*').order('id', { ascending: false });
  if (error) return res.status(400).json({ error: error.message });
  return res.json(data);
});

router.post('/', async (req: Request, res: Response) => {
  const { nama_barang, jumlah, kondisi } = req.body;
  const { data, error } = await supabase
    .from('inventaris')
    .insert([{ nama_barang, jumlah: Number(jumlah), kondisi }])
    .select();

  if (error) return res.status(400).json({ error: error.message });
  return res.status(201).json(data[0]);
});

router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { error } = await supabase.from('inventaris').delete().eq('id', id);
  if (error) return res.status(400).json({ error: error.message });
  return res.json({ message: 'Data inventaris berhasil dihapus' });
});

export default router;