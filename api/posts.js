import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  // Verify JWT token from frontend
  const token = req.headers.authorization?.split(' ')[1]
  
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  // Verify token and get user
  const { data: { user }, error } = await supabase.auth.getUser(token)
  
  if (error) {
    return res.status(401).json({ error: 'Invalid token' })
  }

  // Handle post creation with user context
  if (req.method === 'POST') {
    const { title, content } = req.body
    
    const { data, error } = await supabase
      .from('posts')
      .insert([{ user_id: user.id, title, content }])
    
    if (error) {
      return res.status(400).json({ error: error.message })
    }
    
    return res.status(200).json(data)
  }
}