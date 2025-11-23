        // DATA STORAGE
        let posts = [];
        let currentUser = null;
        let users = JSON.parse(localStorage.getItem('users')) || [];
        let currentSort = 'latest';
        let currentSearch = '';
        let editingPostId = null;

        // INITIALIZE APP
        function initApp() {
            loadDarkMode();
            loadPostsFromStorage();
            checkLoggedInUser();
        }

        // AUTH FUNCTIONS
        function toggleAuthForm() {
            document.getElementById('loginForm').style.display = document.getElementById('loginForm').style.display === 'none' ? 'block' : 'none';
            document.getElementById('signupForm').style.display = document.getElementById('signupForm').style.display === 'none' ? 'block' : 'none';
        }

        function handleSignup() {
            const name = document.getElementById('signupName').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value.trim();

            if (!name || !email || !password) {
                alert('Please fill all fields');
                return;
            }

            if (users.find(u => u.email === email)) {
                alert('Email already registered');
                return;
            }

            const user = {
                id: Date.now(),
                name,
                email,
                password,
                avatar: name.charAt(0).toUpperCase()
            };

            users.push(user);
            localStorage.setItem('users', JSON.stringify(users));
            alert('Sign up successful! Please login.');
            toggleAuthForm();
            document.getElementById('signupName').value = '';
            document.getElementById('signupEmail').value = '';
            document.getElementById('signupPassword').value = '';
        }

        function handleLogin() {
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value.trim();

            if (!email || !password) {
                alert('Please fill all fields');
                return;
            }

            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                alert('Invalid email or password');
                return;
            }

            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            showFeed();
        }

        function handleLogout() {
            currentUser = null;
            localStorage.removeItem('currentUser');
            location.reload();
        }

        function checkLoggedInUser() {
            const saved = localStorage.getItem('currentUser');
            if (saved) {
                currentUser = JSON.parse(saved);
                showFeed();
            }
        }

        function showFeed() {
            document.getElementById('authContainer').style.display = 'none';
            document.getElementById('feedContainer').classList.add('active');
            document.getElementById('userName').textContent = currentUser.name;
            document.getElementById('creatorName').textContent = currentUser.name;
            document.getElementById('userAvatar').textContent = currentUser.avatar;
            displayPosts();
        }

        // POST FUNCTIONS
        function createPost() {
            const text = document.getElementById('postText').value.trim();
            const image = document.getElementById('postImage').value.trim();

            if (!text) {
                alert('Please write something');
                return;
            }

            const post = {
                id: Date.now(),
                author: currentUser.name,
                avatar: currentUser.avatar,
                text,
                image,
                timestamp: new Date(),
                likes: 0,
                liked: false,
                reactions: {}
            };

            posts.unshift(post);
            savePostsToStorage();
            document.getElementById('postText').value = '';
            document.getElementById('postImage').value = '';
            displayPosts();
        }

        function deletePost(postId) {
            if (confirm('Delete this post?')) {
                posts = posts.filter(p => p.id !== postId);
                savePostsToStorage();
                displayPosts();
            }
        }

        function editPost(postId) {
            const post = posts.find(p => p.id === postId);
            if (post) {
                editingPostId = postId;
                document.getElementById('editPostText').value = post.text;
                document.getElementById('editPostImage').value = post.image || '';
                document.getElementById('editModal').classList.add('active');
            }
        }

        function saveEditedPost() {
            const post = posts.find(p => p.id === editingPostId);
            if (post) {
                post.text = document.getElementById('editPostText').value.trim();
                post.image = document.getElementById('editPostImage').value.trim();
                savePostsToStorage();
                displayPosts();
                closeEditModal();
            }
        }

        function closeEditModal() {
            document.getElementById('editModal').classList.remove('active');
            editingPostId = null;
        }

        function likePost(postId) {
            const post = posts.find(p => p.id === postId);
            if (post) {
                post.liked = !post.liked;
                post.likes += post.liked ? 1 : -1;
                savePostsToStorage();
                displayPosts();
            }
        }

        function addEmoji(emoji) {
            const textarea = document.getElementById('postText');
            textarea.value += emoji;
            textarea.focus();
        }

        // FILTERING & SORTING
        function filterPosts() {
            currentSearch = document.getElementById('searchBar').value.toLowerCase();
            displayPosts();
        }

        function sortPosts(type) {
            currentSort = type;
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            event.target.closest('.filter-btn').classList.add('active');
            displayPosts();
        }

        function getFilteredAndSortedPosts() {
            let filtered = posts.filter(p =>
                p.text.toLowerCase().includes(currentSearch) ||
                p.author.toLowerCase().includes(currentSearch)
            );

            if (currentSort === 'latest') {
                filtered.sort((a, b) => b.timestamp - a.timestamp);
            } else if (currentSort === 'oldest') {
                filtered.sort((a, b) => a.timestamp - b.timestamp);
            } else if (currentSort === 'liked') {
                filtered.sort((a, b) => b.likes - a.likes);
            }

            return filtered;
        }

        // DISPLAY FUNCTIONS
        function displayPosts() {
            const feed = document.getElementById('postsFeed');
            const filtered = getFilteredAndSortedPosts();

            if (filtered.length === 0) {
                feed.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon"><i class="fas fa-search"></i></div>
                        <p>No posts found</p>
                    </div>
                `;
                return;
            }

            feed.innerHTML = filtered.map(post => `
                <div class="post-card">
                    <div class="post-header">
                        <div class="post-author">
                            <div class="avatar" style="width: 40px; height: 40px; font-size: 0.9rem;">${post.avatar}</div>
                            <div>
                                <div class="post-author-name">${post.author}</div>
                                <div class="post-time">${getTimeAgo(post.timestamp)}</div>
                            </div>
                        </div>
                        <button class="post-actions-btn" onclick="showPostActions(${post.id})" style="position: relative;">
                            <i class="fas fa-ellipsis-h"></i>
                            <div id="actions-${post.id}" style="display: none; position: absolute; right: 0; top: 100%; background: var(--light-card); border: 1px solid var(--border-color); border-radius: 6px; z-index: 100; min-width: 150px; box-shadow: 0 5px 15px rgba(0,0,0,0.2);">
                                <button onclick="editPost(${post.id})" style="width: 100%; text-align: left; padding: 0.5rem 1rem; border: none; background: none; cursor: pointer;">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button onclick="deletePost(${post.id})" style="width: 100%; text-align: left; padding: 0.5rem 1rem; border: none; background: none; cursor: pointer; color: var(--danger-color);">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                            </div>
                        </button>
                    </div>
                    <div class="post-content">${post.text}</div>
                    ${post.image ? `<img src="${post.image}" alt="Post image" class="post-image" onerror="this.style.display='none'">` : ''}
                    <div class="post-footer">
                        <button class="post-action ${post.liked ? 'liked' : ''}" onclick="likePost(${post.id})">
                            <i class="fas fa-heart"></i>
                            <span class="like-count">${post.likes}</span>
                        </button>
                        <button class="post-action">
                            <i class="fas fa-comment"></i>
                            <span>0</span>
                        </button>
                        <button class="post-action">
                            <i class="fas fa-share"></i>
                            <span>0</span>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        function showPostActions(postId) {
            const actions = document.getElementById(`actions-${postId}`);
            actions.style.display = actions.style.display === 'none' ? 'block' : 'none';
        }

        function getTimeAgo(timestamp) {
            const now = new Date();
            const diff = now - new Date(timestamp);
            const minutes = Math.floor(diff / 60000);
            const hours = Math.floor(diff / 3600000);
            const days = Math.floor(diff / 86400000);

            if (minutes < 1) return 'just now';
            if (minutes < 60) return `${minutes}m ago`;
            if (hours < 24) return `${hours}h ago`;
            if (days < 7) return `${days}d ago`;

            return new Date(timestamp).toLocaleDateString();
        }

        // STORAGE FUNCTIONS
        function savePostsToStorage() {
            localStorage.setItem('posts', JSON.stringify(posts));
        }

        function loadPostsFromStorage() {
            const saved = localStorage.getItem('posts');
            if (saved) {
                posts = JSON.parse(saved);
                posts = posts.map(p => ({
                    ...p,
                    timestamp: new Date(p.timestamp)
                }));
            }
        }

        // DARK MODE
        function toggleDarkMode() {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
            updateThemeIcon();
        }

        function loadDarkMode() {
            if (localStorage.getItem('darkMode') === 'true') {
                document.body.classList.add('dark-mode');
                updateThemeIcon();
            }
        }

        function updateThemeIcon() {
            const icon = document.getElementById('themeIcon');
            if (document.body.classList.contains('dark-mode')) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        }

        // CLOSE MODALS ON OUTSIDE CLICK
        document.addEventListener('click', (e) => {
            const modal = document.getElementById('editModal');
            if (e.target === modal) {
                closeEditModal();
            }
        });

        // INITIALIZE
        initApp();
