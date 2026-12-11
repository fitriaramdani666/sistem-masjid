import { createClient } from '@supabase/supabase-js'

// Hapus teks bahasa indonesianya, lalu masukkan URL dan Key dari Supabase kamu ke dalam tanda kutip ini
const supabaseUrl = 'https://bijopgbtlndpvsrftnig.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpam9wZ2J0bG5kcHZzcmZ0bmlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTAzMjU1MDMsImV4cCI6MjEwNTkwMTUwM30.Uq-2wVcbhuHx3l1b48Oel3xDaKmHSjhG0NmNHzEEVfE'

export const supabase = createClient(supabaseUrl, supabaseKey)