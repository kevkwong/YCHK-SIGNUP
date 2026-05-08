import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://mlfwiyvbsznsdejlnkct.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sZndpeXZic3puc2Rlamxua2N0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyMjM0ODUsImV4cCI6MjA5Mzc5OTQ4NX0.-C90oNKml3WS9gvjqBB4TIW_pS0R7rqgcWLm_R0BAgc'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
