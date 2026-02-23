// Initialize Supabase client (still needed for realtime, but with limited access)
const supabaseUrl = 'https://nrllomdedzmivwtqukcr.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ybGxvbWRlZHptaXZ3dHF1a2NyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0ODYwMzUsImV4cCI6MjA4NTA2MjAzNX0.3NQRXm56TGG4K9f7BoVPU59QQ8yyobSQbXfO0Fq8K0Y'

const supabase = window.supabase.createClient(supabaseUrl, supabaseKey)

// Store session securely (httpOnly cookies would be better, but this is a start)
let accessToken = null

// Login function
async function login(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  
  if (data?.session) {
    // Store token in memory (not localStorage for better security)
    accessToken = data.session.access_token
    
    // You can also store in sessionStorage (cleared when tab closes)
    sessionStorage.setItem('token', data.session.access_token)
  }
  
  return { data, error }
}

// Make API calls through your backend
async function createPost(title, content) {
  const token = accessToken || sessionStorage.getItem('token')
  
  const response = await fetch('/api/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ title, content })
  })
  
  return response.json()
}