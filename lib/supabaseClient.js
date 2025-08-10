import { createClient } from '@supabase/supabase-js'

// خواندن متغیرهای محیطی با استفاده از import.meta.env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// ایجاد یک نمونه از کلاینت سوپابیس
export const supabase = createClient(supabaseUrl, supabaseAnonKey)