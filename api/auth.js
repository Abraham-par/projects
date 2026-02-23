import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Only used in backend!
)

export default async function handler(req, res) {
  // Handle authentication requests
  // This runs on server, service_role key is safe here
}