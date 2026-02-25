// storage.js — Merkezi localStorage yönetimi

const Storage = (() => {
  const KEYS = {
    USERS: 'tf_users',
    CURRENT_USER: 'tf_current_user',
    FORUM_POSTS: 'tf_forum_posts',
    FORUM_REPLIES: 'tf_forum_replies',
    EXAM_RESULTS: 'tf_exam_results',
    BADGES: 'tf_badges',
    CUSTOM_MODULES: 'tf_custom_modules',
    CUSTOM_QUESTIONS: 'tf_custom_questions'
  };

  // Generic helpers
  const get = (key) => {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch (e) {
      console.error('Storage.get error:', e);
      return null;
    }
  };

  const set = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage.set error:', e);
      return false;
    }
  };

  const remove = (key) => localStorage.removeItem(key);

  // --- USERS ---
  const getUsers = () => get(KEYS.USERS) || [];

  const getUserByEmail = (email) => {
    return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  };

  const createUser = (userData) => {
    const users = getUsers();
    if (getUserByEmail(userData.email)) return { success: false, error: 'Bu e-posta adresi zaten kayıtlı.' };
    const newUser = {
      id: 'usr_' + Date.now(),
      name: userData.name,
      email: userData.email,
      password: userData.password, // NOTE: plain text for demo purposes
      role: userData.email === 'admin@teknofest.org' ? 'admin' : 'student',
      joinDate: new Date().toISOString(),
      avatar: null
    };
    users.push(newUser);
    set(KEYS.USERS, users);
    return { success: true, user: newUser };
  };

  const updateUser = (userId, updates) => {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    users[idx] = { ...users[idx], ...updates };
    set(KEYS.USERS, users);
    // Also update current session if it's the same user
    const current = getCurrentUser();
    if (current && current.id === userId) {
      setCurrentUser(users[idx]);
    }
    return true;
  };

  // --- AUTH SESSION ---
  const getCurrentUser = () => get(KEYS.CURRENT_USER);
  const setCurrentUser = (user) => set(KEYS.CURRENT_USER, user);
  const clearCurrentUser = () => remove(KEYS.CURRENT_USER);

  // --- EXAM RESULTS ---
  const getExamResults = () => get(KEYS.EXAM_RESULTS) || [];

  const saveExamResult = (result) => {
    const results = getExamResults();
    results.push({ ...result, id: 'res_' + Date.now(), date: new Date().toISOString() });
    set(KEYS.EXAM_RESULTS, results);
  };

  const getUserExamResults = (userId) => {
    return getExamResults().filter(r => r.userId === userId);
  };

  const hasPassedExam = (userId, moduleId) => {
    return getExamResults().some(r => r.userId === userId && r.moduleId === moduleId && r.passed);
  };

  // --- BADGES ---
  const getBadges = () => get(KEYS.BADGES) || [];

  const awardBadge = (userId, badge) => {
    const badges = getBadges();
    const exists = badges.find(b => b.userId === userId && b.badgeId === badge.id);
    if (exists) return false;
    badges.push({ userId, badgeId: badge.id, badge, awardedAt: new Date().toISOString() });
    set(KEYS.BADGES, badges);
    return true;
  };

  const getUserBadges = (userId) => {
    return getBadges().filter(b => b.userId === userId).map(b => b.badge);
  };

  // --- FORUM ---
  const getForumPosts = () => get(KEYS.FORUM_POSTS) || [];
  const getForumReplies = () => get(KEYS.FORUM_REPLIES) || [];

  const createForumPost = (post) => {
    const posts = getForumPosts();
    const newPost = {
      id: 'post_' + Date.now(),
      ...post,
      createdAt: new Date().toISOString(),
      views: 0,
      replyCount: 0
    };
    posts.unshift(newPost);
    set(KEYS.FORUM_POSTS, posts);
    return newPost;
  };

  const createForumReply = (reply) => {
    const replies = getForumReplies();
    const newReply = {
      id: 'rep_' + Date.now(),
      ...reply,
      createdAt: new Date().toISOString()
    };
    replies.push(newReply);
    set(KEYS.FORUM_REPLIES, replies);
    // Increment replyCount on post
    const posts = getForumPosts();
    const postIdx = posts.findIndex(p => p.id === reply.postId);
    if (postIdx !== -1) {
      posts[postIdx].replyCount = (posts[postIdx].replyCount || 0) + 1;
      set(KEYS.FORUM_POSTS, posts);
    }
    return newReply;
  };

  const getPostReplies = (postId) => {
    return getForumReplies().filter(r => r.postId === postId);
  };

  const incrementPostViews = (postId) => {
    const posts = getForumPosts();
    const idx = posts.findIndex(p => p.id === postId);
    if (idx !== -1) {
      posts[idx].views = (posts[idx].views || 0) + 1;
      set(KEYS.FORUM_POSTS, posts);
    }
  };

  // --- CUSTOM MODULES (Admin) ---
  const getCustomModules = () => get(KEYS.CUSTOM_MODULES) || [];

  const saveCustomModule = (module) => {
    const modules = getCustomModules();
    const existing = modules.findIndex(m => m.id === module.id);
    if (existing !== -1) {
      modules[existing] = module;
    } else {
      modules.push({ ...module, id: 'mod_' + Date.now() });
    }
    set(KEYS.CUSTOM_MODULES, modules);
  };

  const deleteCustomModule = (moduleId) => {
    const modules = getCustomModules().filter(m => m.id !== moduleId);
    set(KEYS.CUSTOM_MODULES, modules);
  };

  // --- SEED DEMO DATA ---
  const seedDemoData = () => {
    // Create admin user if not exists
    if (!getUserByEmail('admin@teknofest.org')) {
      createUser({ name: 'Admin Kullanıcı', email: 'admin@teknofest.org', password: 'Admin123!' });
    }
    // Create demo student if not exists
    if (!getUserByEmail('demo@teknofest.org')) {
      createUser({ name: 'Demo Kullanıcı', email: 'demo@teknofest.org', password: 'Demo123!' });
    }
    // Seed some forum posts
    const posts = getForumPosts();
    if (posts.length === 0) {
      const adminUser = getUserByEmail('admin@teknofest.org');
      const demoUser = getUserByEmail('demo@teknofest.org');
      createForumPost({ title: 'Platforma Hoşgeldiniz!', content: 'TEKNOFEST Eğitim Platformuna hoş geldiniz. Sorularınız ve yorumlarınız için bu forumu kullanabilirsiniz.', authorId: adminUser.id, authorName: adminUser.name, category: 'Duyuru', pinned: true });
      createForumPost({ title: 'Yapay Zeka modülü hakkında sorularım var', content: 'Merhaba, yapay zeka temelleri modülünde overfitting konusunu tam anlayamadım. Yardımcı olabilir misiniz?', authorId: demoUser.id, authorName: demoUser.name, category: 'Soru' });
      createForumPost({ title: 'Sınav sonuçları ne zaman görünür?', content: 'Sınavı tamamladıktan sonra rozetler ne kadar sürede hesaba ekleniyor?', authorId: demoUser.id, authorName: demoUser.name, category: 'Soru' });
      createForumReply({ postId: posts[0] ? posts[0].id : 'post_' + (Date.now() - 3), content: 'Harika bir platform! Teşekkürler.', authorId: demoUser.id, authorName: demoUser.name });
    }
  };

  return {
    KEYS,
    get, set, remove,
    getUsers, getUserByEmail, createUser, updateUser,
    getCurrentUser, setCurrentUser, clearCurrentUser,
    getExamResults, saveExamResult, getUserExamResults, hasPassedExam,
    getBadges, awardBadge, getUserBadges,
    getForumPosts, getForumReplies, createForumPost, createForumReply,
    getPostReplies, incrementPostViews,
    getCustomModules, saveCustomModule, deleteCustomModule,
    seedDemoData
  };
})();

window.Storage = Storage;
