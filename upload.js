// Main application logic
let currentSection = 'posts';

// Section switching
function showSection(sectionName) {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    sections.forEach(section => {
        if (section.id === sectionName + '-section') {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });
    
    navLinks.forEach(link => {
        if (link.textContent.toLowerCase().includes(sectionName)) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    currentSection = sectionName;
    
    // Load section data
    if (sectionName === 'posts') {
        loadPosts();
    } else if (sectionName === 'files') {
        loadUserFiles();
    }
}

// Create new post
async function createPost() {
    if (!currentUser) return;
    
    const title = document.getElementById('post-title').value;
    const content = document.getElementById('post-content').value;
    
    if (!title.trim()) {
        alert('Please enter a title');
        return;
    }
    
    try {
        const { data, error } = await supabase
            .from('posts')
            .insert([
                {
                    user_id: currentUser.id,
                    title,
                    content
                }
            ]);
        
        if (error) throw error;
        
        // Clear form
        document.getElementById('post-title').value = '';
        document.getElementById('post-content').value = '';
        
        // Reload posts
        loadPosts();
        
    } catch (error) {
        console.error('Error creating post:', error);
        alert('Error creating post: ' + error.message);
    }
}

// Load posts
async function loadPosts() {
    if (!currentUser) return;
    
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            *,
            profiles:user_id (
                username,
                full_name
            )
        `)
        .order('created_at', { ascending: false });
    
    if (error) {
        console.error('Error loading posts:', error);
        return;
    }
    
    const postsList = document.getElementById('posts-list');
    if (!postsList) return;
    
    postsList.innerHTML = '';
    
    if (posts.length === 0) {
        postsList.innerHTML = '<p>No posts yet. Create your first post!</p>';
        return;
    }
    
    posts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post-card';
        postElement.innerHTML = `
            <h3>${escapeHtml(post.title)}</h3>
            <p>${escapeHtml(post.content || '')}</p>
            <div class="post-meta">
                Posted by ${escapeHtml(post.profiles?.full_name || post.profiles?.username || 'Unknown')} 
                on ${new Date(post.created_at).toLocaleString()}
            </div>
        `;
        postsList.appendChild(postElement);
    });
}

// Helper function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('dashboard.html')) {
        // Check if user is logged in
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (!session) {
                window.location.href = 'index.html';
            } else {
                currentUser = session.user;
                loadUserProfile();
                showSection('posts');
                loadPosts();
            }
        });
    }
});