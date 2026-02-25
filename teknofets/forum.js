// forum.js — Forum sistemi

const ForumPage = (() => {
  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getCategoryClass = (cat) => {
    const map = { 'Duyuru': 'cat-blue', 'Soru': 'cat-yellow', 'Tartışma': 'cat-green', 'Genel': 'cat-gray' };
    return map[cat] || 'cat-gray';
  };

  const renderList = () => {
    const posts = Storage.getForumPosts();
    const user = Auth.getCurrentUser();

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <div class="page-header forum-header">
          <div>
            <h1 class="page-title">Forum</h1>
            <p class="page-subtitle">Sorular, tartışmalar ve duyurular</p>
          </div>
          ${user ? `<button class="btn btn-primary" onclick="ForumPage.showNewPostModal()">Yeni Konu Aç</button>` : `<button class="btn btn-outline" onclick="Router.navigate('login')">Giriş Yap</button>`}
        </div>
        <div class="forum-list">
          ${posts.length ? posts.map(post => `
            <div class="forum-post-row ${post.pinned ? 'pinned' : ''}" onclick="Router.navigate('forum-detail', {id: '${post.id}'})">
              <div class="post-main">
                <div class="post-labels">
                  ${post.pinned ? '<span class="pin-badge">Sabitlenmiş</span>' : ''}
                  <span class="cat-badge ${getCategoryClass(post.category)}">${post.category || 'Genel'}</span>
                </div>
                <h3 class="post-title">${post.title}</h3>
                <p class="post-preview">${post.content.substring(0, 120)}${post.content.length > 120 ? '...' : ''}</p>
                <div class="post-meta">
                  <span class="meta-author">${post.authorName}</span>
                  <span class="meta-date">${formatDate(post.createdAt)}</span>
                </div>
              </div>
              <div class="post-stats">
                <div class="stat"><span class="stat-num">${post.replyCount || 0}</span><span class="stat-lbl">Yanıt</span></div>
                <div class="stat"><span class="stat-num">${post.views || 0}</span><span class="stat-lbl">Görüntüleme</span></div>
              </div>
            </div>
          `).join('') : '<div class="empty-state"><p>Henüz konu bulunmuyor. İlk konuyu siz açın!</p></div>'}
        </div>
      </div>
      <div class="modal-overlay" id="newPostModal" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <h3>Yeni Konu Aç</h3>
            <button class="modal-close" onclick="ForumPage.closeModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Kategori</label>
              <select class="form-input" id="postCategory">
                <option value="Genel">Genel</option>
                <option value="Soru">Soru</option>
                <option value="Tartışma">Tartışma</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Başlık</label>
              <input type="text" class="form-input" id="postTitle" placeholder="Konu başlığı...">
            </div>
            <div class="form-group">
              <label class="form-label">İçerik</label>
              <textarea class="form-input form-textarea" id="postContent" placeholder="Mesajınızı yazın..."></textarea>
            </div>
            <div class="form-error" id="postError"></div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" onclick="ForumPage.closeModal()">İptal</button>
            <button class="btn btn-primary" onclick="ForumPage.submitPost()">Yayınla</button>
          </div>
        </div>
      </div>
    `;
  };

  const renderDetail = (params) => {
    const posts = Storage.getForumPosts();
    const post = posts.find(p => p.id === params.id);
    if (!post) { Router.navigate('forum'); return; }
    Storage.incrementPostViews(params.id);
    const replies = Storage.getPostReplies(params.id);
    const user = Auth.getCurrentUser();

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <nav class="breadcrumb">
          <a href="#/forum" class="breadcrumb-link">Forum</a>
          <span class="breadcrumb-sep">›</span>
          <span>${post.title}</span>
        </nav>
        <div class="forum-detail">
          <div class="forum-post-full">
            <div class="post-full-header">
              <div class="post-full-labels">
                <span class="cat-badge ${getCategoryClass(post.category)}">${post.category || 'Genel'}</span>
              </div>
              <h1 class="post-full-title">${post.title}</h1>
              <div class="post-full-meta">
                <span class="meta-author">${post.authorName}</span>
                <span class="meta-date">${formatDate(post.createdAt)}</span>
              </div>
            </div>
            <div class="post-full-content">${post.content}</div>
          </div>
          <div class="replies-section">
            <h3 class="replies-title">${replies.length} Yanıt</h3>
            ${replies.map(r => `
              <div class="reply-card">
                <div class="reply-header">
                  <span class="reply-author">${r.authorName}</span>
                  <span class="reply-date">${formatDate(r.createdAt)}</span>
                </div>
                <p class="reply-content">${r.content}</p>
              </div>
            `).join('')}
          </div>
          ${user ? `
            <div class="reply-form">
              <h4 class="reply-form-title">Yanıt Yaz</h4>
              <textarea class="form-input form-textarea" id="replyContent" placeholder="Yanıtınızı yazın..."></textarea>
              <div class="form-error" id="replyError"></div>
              <button class="btn btn-primary" onclick="ForumPage.submitReply('${params.id}')">Yanıtla</button>
            </div>
          ` : `<div class="reply-login-note"><a href="#/login">Giriş yapın</a> ve yanıt yazın.</div>`}
        </div>
      </div>
    `;
  };

  const showNewPostModal = () => {
    const modal = document.getElementById('newPostModal');
    if (modal) modal.style.display = 'flex';
  };

  const closeModal = () => {
    const modal = document.getElementById('newPostModal');
    if (modal) modal.style.display = 'none';
  };

  const submitPost = () => {
    const title = document.getElementById('postTitle').value.trim();
    const content = document.getElementById('postContent').value.trim();
    const category = document.getElementById('postCategory').value;
    const errEl = document.getElementById('postError');

    if (!title) { errEl.textContent = 'Başlık boş bırakılamaz.'; return; }
    if (!content) { errEl.textContent = 'İçerik boş bırakılamaz.'; return; }
    errEl.textContent = '';

    const user = Auth.getCurrentUser();
    Storage.createForumPost({ title, content, category, authorId: user.id, authorName: user.name });
    closeModal();
    App.showToast('Konunuz yayınlandı.', 'success');
    renderList();
  };

  const submitReply = (postId) => {
    const content = document.getElementById('replyContent').value.trim();
    const errEl = document.getElementById('replyError');
    if (!content) { errEl.textContent = 'Yanıt boş bırakılamaz.'; return; }
    errEl.textContent = '';
    const user = Auth.getCurrentUser();
    Storage.createForumReply({ postId, content, authorId: user.id, authorName: user.name });
    App.showToast('Yanıtınız gönderildi.', 'success');
    renderDetail({ id: postId });
  };

  return { renderList, renderDetail, showNewPostModal, closeModal, submitPost, submitReply };
})();

window.ForumPage = ForumPage;
