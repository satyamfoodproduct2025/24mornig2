import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ytsdcglnbxpybdfnucjn.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0c2RjZ2xuYnhweWJkZm51Y2puIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxNTc4MjQsImV4cCI6MjA4MTczMzgyNH0.k23-pdsw4fqRUMXp3-MMG1strgQa_J8hGBMlE1HATwg'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
