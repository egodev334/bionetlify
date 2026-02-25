// app.js — Ana uygulama, sayfa render'ları ve bootstrap

const App = (() => {
  // Toast notification
  const showToast = (message, type = 'info', duration = 3500) => {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  // Render navbar
  const renderNav = () => {
    const user = Auth.getCurrentUser();
    const navEl = document.getElementById('navbar');
    navEl.innerHTML = `
      <div class="nav-inner">
        <a href="#/home" class="nav-brand" data-nav="home">
          <span class="brand-logo">TF</span>
          <span class="brand-name">Teknofest Eğitim</span>
        </a>
        <button class="nav-burger" id="navBurger" onclick="App.toggleMobileMenu()">
          <span></span><span></span><span></span>
        </button>
        <div class="nav-links" id="navLinks">
          <a href="#/home" class="nav-link" data-nav="home">Ana Sayfa</a>
          <a href="#/modules" class="nav-link" data-nav="modules">Modüller</a>
          <a href="#/forum" class="nav-link" data-nav="forum">Forum</a>
          <a href="#/mobile-app" class="nav-link" data-nav="mobile-app">Mobil Uygulama</a>
          ${user
            ? `<div class="nav-user-menu">
                <button class="nav-user-btn" onclick="App.toggleUserMenu()">
                  <span class="nav-avatar">${user.name.charAt(0).toUpperCase()}</span>
                  <span class="nav-username">${user.name.split(' ')[0]}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div class="user-dropdown" id="userDropdown">
                  <a href="#/profile" class="dropdown-item">Profilim</a>
                  ${user.role === 'admin' ? '<a href="#/admin" class="dropdown-item">Admin Panel</a>' : ''}
                  <button class="dropdown-item dropdown-logout" onclick="Auth.logout()">Çıkış Yap</button>
                </div>
              </div>`
            : `<a href="#/login" class="btn btn-primary btn-sm nav-cta" data-nav="login">Giriş Yap</a>`
          }
        </div>
      </div>
    `;
  };

  const toggleMobileMenu = () => {
    document.getElementById('navLinks').classList.toggle('open');
  };

  const toggleUserMenu = () => {
    document.getElementById('userDropdown').classList.toggle('open');
  };

  // Close dropdowns on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-user-menu')) {
      const dd = document.getElementById('userDropdown');
      if (dd) dd.classList.remove('open');
    }
    if (!e.target.closest('.nav-burger') && !e.target.closest('.nav-links')) {
      const nl = document.getElementById('navLinks');
      if (nl) nl.classList.remove('open');
    }
  });

  // HOME PAGE
  const renderHome = async () => {
    const mods = await ModulesPage.fetchModules();
    const featured = mods.slice(0, 3);

    document.getElementById('app').innerHTML = `
      <section class="hero">
        <div class="hero-content">
          <div class="hero-badge">TEKNOFEST 2025 Eğitim Platformu</div>
          <h1 class="hero-title">Geleceğin Teknolojilerini<br><span class="hero-accent">Bugün Öğrenin</span></h1>
          <p class="hero-subtitle">Yapay zeka, siber güvenlik, veri bilimi ve daha fazlası. Uzman eğitmenlerden kapsamlı modüller, sınavlar ve sertifikalar.</p>
          <div class="hero-actions">
            <a href="#/modules" class="btn btn-primary btn-lg">Modülleri İncele</a>
            <a href="#/register" class="btn btn-ghost btn-lg">Ücretsiz Kayıt</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><span class="stat-num">${mods.length}+</span><span class="stat-label">Modül</span></div>
            <div class="hero-stat"><span class="stat-num">6</span><span class="stat-label">Kategori</span></div>
            <div class="hero-stat"><span class="stat-num">500+</span><span class="stat-label">Öğrenci</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-card-stack">
            <div class="hero-float-card card-1"><span class="float-icon">AI</span><span>Yapay Zeka</span></div>
            <div class="hero-float-card card-2"><span class="float-icon">SEC</span><span>Siber Güvenlik</span></div>
            <div class="hero-float-card card-3"><span class="float-icon">DS</span><span>Veri Bilimi</span></div>
          </div>
        </div>
      </section>
      <section class="features-section">
        <div class="section-container">
          <div class="features-grid">
            <div class="feature-item">
              <div class="feature-icon-wrap">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              </div>
              <h3>Yapılandırılmış Öğrenme</h3>
              <p>Seviyeye göre düzenlenmiş içerikler ile başlangıçtan ileri seviyeye kadar sistematik bir yolculuk.</p>
            </div>
            <div class="feature-item">
              <div class="feature-icon-wrap">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <h3>Zamanlı Sınavlar</h3>
              <p>Her modülün sonunda çoktan seçmeli sınavlar ile bilginizi ölçün ve anlık geri bildirim alın.</p>
            </div>
            <div class="feature-item">
              <div class="feature-icon-wrap">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 15l-2 5 2-1 2 1-2-5z"/><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              </div>
              <h3>Rozet Sistemi</h3>
              <p>Tüm soruları doğru cevapladığınızda modüle özel rozet kazanın ve başarılarınızı sergileyin.</p>
            </div>
            <div class="feature-item">
              <div class="feature-icon-wrap">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
              <h3>Aktif Topluluk</h3>
              <p>Diğer öğrencilerle forum üzerinden iletişime geçin, sorularınızı sorun, bilgi paylaşın.</p>
            </div>
          </div>
        </div>
      </section>
      <section class="featured-modules-section">
        <div class="section-container">
          <div class="section-header">
            <h2 class="section-title">Öne Çıkan Modüller</h2>
            <a href="#/modules" class="section-link">Tümünü Gör →</a>
          </div>
          <div class="modules-grid">
            ${featured.map(m => `
              <div class="module-card" onclick="Router.navigate('module-detail', {id: '${m.id}'})">
                <div class="module-card__header">
                  <span class="category-tag">${m.category}</span>
                  <span class="level-badge ${m.level === 'Başlangıç' ? 'badge-green' : m.level === 'Orta' ? 'badge-yellow' : 'badge-red'}">${m.level}</span>
                </div>
                <h3 class="module-card__title">${m.title}</h3>
                <p class="module-card__desc">${m.description.substring(0, 100)}...</p>
                <div class="module-card__meta">
                  <span class="meta-item">${m.instructor}</span>
                  <span class="meta-item">${m.duration}</span>
                </div>
                <div class="module-card__actions">
                  <button class="btn btn-primary btn-sm">İncele</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
      <section class="app-promo-section">
        <div class="section-container">
          <div class="app-promo">
            <div class="app-promo__text">
              <span class="app-promo__eyebrow">Mobil Uygulama</span>
              <h2 class="app-promo__title">Her Yerde Öğrenmeye Devam Edin</h2>
              <p class="app-promo__desc">Android uygulamamızı indirin, çevrimdışı materyallere erişin ve bildirimlerle gelişmelerden haberdar olun.</p>
              <a href="#/mobile-app" class="btn btn-primary">Uygulamayı İncele</a>
            </div>
            <div class="app-promo__visual">
              <div class="phone-mockup">
                <div class="phone-screen">
                  <div class="phone-ui-bar"></div>
                  <div class="phone-ui-card"></div>
                  <div class="phone-ui-card small"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  };

  // LOGIN PAGE
  const renderLogin = () => {
    if (Auth.isLoggedIn()) { Router.navigate('home'); return; }
    document.getElementById('app').innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-logo">TF</div>
            <h2 class="auth-title">Giriş Yap</h2>
            <p class="auth-sub">Platforma erişmek için giriş yapın</p>
          </div>
          <form class="auth-form" onsubmit="App.handleLogin(event)">
            <div class="form-group">
              <label class="form-label">E-posta Adresi</label>
              <input type="email" class="form-input" id="loginEmail" placeholder="ornek@email.com" autocomplete="email">
            </div>
            <div class="form-group">
              <label class="form-label">Şifre</label>
              <input type="password" class="form-input" id="loginPassword" placeholder="Şifrenizi girin" autocomplete="current-password">
            </div>
            <div class="form-error" id="loginError"></div>
            <button type="submit" class="btn btn-primary btn-full">Giriş Yap</button>
          </form>
          <div class="auth-footer">
            <p>Hesabınız yok mu? <a href="#/register" class="auth-link">Kayıt Ol</a></p>
          </div>
          <div class="auth-demo-hint">
            <strong>Demo Hesapları:</strong><br>
            Öğrenci: demo@teknofest.org / Demo123!<br>
            Admin: admin@teknofest.org / Admin123!
          </div>
        </div>
      </div>
    `;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    const result = Auth.login(email, password);
    if (!result.success) {
      errEl.textContent = result.error;
    } else {
      renderNav();
      showToast(`Hoş geldiniz, ${result.user.name}!`, 'success');
      Router.navigate('home');
    }
  };

  // REGISTER PAGE
  const renderRegister = () => {
    if (Auth.isLoggedIn()) { Router.navigate('home'); return; }
    document.getElementById('app').innerHTML = `
      <div class="auth-wrapper">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-logo">TF</div>
            <h2 class="auth-title">Kayıt Ol</h2>
            <p class="auth-sub">Yeni hesap oluşturun</p>
          </div>
          <form class="auth-form" onsubmit="App.handleRegister(event)">
            <div class="form-group">
              <label class="form-label">Ad Soyad</label>
              <input type="text" class="form-input" id="regName" placeholder="Adınız Soyadınız" autocomplete="name">
            </div>
            <div class="form-group">
              <label class="form-label">E-posta Adresi</label>
              <input type="email" class="form-input" id="regEmail" placeholder="ornek@email.com" autocomplete="email">
            </div>
            <div class="form-group">
              <label class="form-label">Şifre</label>
              <input type="password" class="form-input" id="regPassword" placeholder="En az 6 karakter" autocomplete="new-password">
            </div>
            <div class="form-group">
              <label class="form-label">Şifre Tekrar</label>
              <input type="password" class="form-input" id="regPasswordConfirm" placeholder="Şifrenizi tekrar girin" autocomplete="new-password">
            </div>
            <div class="form-error" id="regError"></div>
            <button type="submit" class="btn btn-primary btn-full">Kayıt Ol</button>
          </form>
          <div class="auth-footer">
            <p>Zaten hesabınız var mı? <a href="#/login" class="auth-link">Giriş Yap</a></p>
          </div>
        </div>
      </div>
    `;
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirm = document.getElementById('regPasswordConfirm').value;
    const errEl = document.getElementById('regError');
    const result = Auth.register(name, email, password, confirm);
    if (!result.success) {
      errEl.textContent = result.error;
    } else {
      showToast('Kayıt başarılı! Giriş yapabilirsiniz.', 'success');
      Router.navigate('login');
    }
  };

  // PROFILE PAGE
  const renderProfile = () => {
    if (!Auth.requireAuth()) return;
    const user = Auth.getCurrentUser();
    const badges = Storage.getUserBadges(user.id);
    const results = Storage.getUserExamResults(user.id);

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <div class="profile-layout">
          <div class="profile-sidebar">
            <div class="profile-card">
              <div class="profile-avatar">${user.name.charAt(0).toUpperCase()}</div>
              <h2 class="profile-name">${user.name}</h2>
              <p class="profile-email">${user.email}</p>
              <span class="profile-role-badge ${user.role === 'admin' ? 'role-admin' : 'role-student'}">${user.role === 'admin' ? 'Yönetici' : 'Öğrenci'}</span>
              <p class="profile-join">Katılım: ${new Date(user.joinDate).toLocaleDateString('tr-TR')}</p>
            </div>
            <div class="profile-quick-stats">
              <div class="quick-stat"><span class="qs-num">${results.length}</span><span class="qs-lbl">Sınav</span></div>
              <div class="quick-stat"><span class="qs-num">${badges.length}</span><span class="qs-lbl">Rozet</span></div>
              <div class="quick-stat"><span class="qs-num">${results.filter(r => r.passed).length}</span><span class="qs-lbl">Tamamlanan</span></div>
            </div>
          </div>
          <div class="profile-main">
            <section class="profile-section">
              <h3 class="profile-section-title">Rozetlerim</h3>
              ${badges.length ? `
                <div class="badges-grid">
                  ${badges.map(b => `
                    <div class="badge-item">
                      <div class="badge-icon">${b.icon}</div>
                      <span class="badge-name">${b.title}</span>
                      <span class="badge-desc">${b.description}</span>
                    </div>
                  `).join('')}
                </div>
              ` : '<p class="empty-hint">Henüz rozet kazanmadınız. Modül sınavlarında tüm soruları doğru cevaplayarak rozet kazanabilirsiniz.</p>'}
            </section>
            <section class="profile-section">
              <h3 class="profile-section-title">Sınav Geçmişi</h3>
              ${results.length ? `
                <div class="results-table-wrap">
                  <table class="results-table">
                    <thead>
                      <tr><th>Modül</th><th>Puan</th><th>Sonuç</th><th>Tarih</th></tr>
                    </thead>
                    <tbody>
                      ${results.slice().reverse().map(r => `
                        <tr>
                          <td>${r.moduleName}</td>
                          <td><strong>${r.score}</strong>/100</td>
                          <td><span class="result-badge ${r.passed ? 'rb-pass' : 'rb-fail'}">${r.passed ? 'Başarılı' : 'Geliştirilmeli'}</span></td>
                          <td>${new Date(r.date).toLocaleDateString('tr-TR')}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : '<p class="empty-hint">Henüz sınava girmediniz.</p>'}
            </section>
          </div>
        </div>
      </div>
    `;
  };

  // ADMIN PAGE
  const renderAdmin = () => {
    if (!Auth.requireAdmin()) return;
    const customModules = Storage.getCustomModules();

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <div class="page-header">
          <h1 class="page-title">Admin Paneli</h1>
          <p class="page-subtitle">Platform yönetim araçları</p>
        </div>
        <div class="admin-tabs">
          <button class="admin-tab active" onclick="App.adminTab('modules', this)">Modüller</button>
          <button class="admin-tab" onclick="App.adminTab('users', this)">Kullanıcılar</button>
          <button class="admin-tab" onclick="App.adminTab('stats', this)">İstatistikler</button>
        </div>
        <div id="adminContent">
          ${renderAdminModules(customModules)}
        </div>
      </div>
    `;
  };

  const renderAdminModules = (customModules) => `
    <div class="admin-section">
      <div class="admin-section-header">
        <h3>Özel Modüller <span class="count-badge">${customModules.length}</span></h3>
        <button class="btn btn-primary btn-sm" onclick="App.showAddModuleForm()">+ Modül Ekle</button>
      </div>
      <div id="addModuleForm" style="display:none" class="admin-form">
        <h4 class="form-section-title">Yeni Modül</h4>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Modül Adı</label><input type="text" class="form-input" id="newModTitle" placeholder="Modül başlığı"></div>
          <div class="form-group"><label class="form-label">Kategori</label><input type="text" class="form-input" id="newModCat" placeholder="Örn: Yapay Zeka"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Eğitmen</label><input type="text" class="form-input" id="newModInstructor" placeholder="Dr. Ad Soyad"></div>
          <div class="form-group"><label class="form-label">Süre</label><input type="text" class="form-input" id="newModDuration" placeholder="Örn: 4 saat"></div>
          <div class="form-group"><label class="form-label">Seviye</label>
            <select class="form-input" id="newModLevel"><option>Başlangıç</option><option>Orta</option><option>İleri</option></select>
          </div>
        </div>
        <div class="form-group"><label class="form-label">Açıklama</label><textarea class="form-input form-textarea" id="newModDesc" placeholder="Modül açıklaması"></textarea></div>
        <div class="form-error" id="addModError"></div>
        <div class="form-actions">
          <button class="btn btn-outline" onclick="App.hideAddModuleForm()">İptal</button>
          <button class="btn btn-primary" onclick="App.saveCustomModule()">Kaydet</button>
        </div>
      </div>
      ${customModules.length ? `
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Modül</th><th>Kategori</th><th>Seviye</th><th>Eğitmen</th><th>İşlem</th></tr></thead>
            <tbody>
              ${customModules.map(m => `
                <tr>
                  <td>${m.title}</td>
                  <td>${m.category}</td>
                  <td>${m.level}</td>
                  <td>${m.instructor}</td>
                  <td><button class="btn btn-danger btn-xs" onclick="App.deleteModule('${m.id}')">Sil</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '<p class="empty-hint">Henüz özel modül eklenmedi.</p>'}
    </div>
  `;

  const adminTab = (tab, btn) => {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    const users = Storage.getUsers();
    const results = Storage.getExamResults();
    const customMods = Storage.getCustomModules();
    const content = document.getElementById('adminContent');
    if (tab === 'modules') {
      content.innerHTML = renderAdminModules(customMods);
    } else if (tab === 'users') {
      content.innerHTML = `
        <div class="admin-section">
          <div class="admin-section-header"><h3>Kayıtlı Kullanıcılar <span class="count-badge">${users.length}</span></h3></div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>Ad Soyad</th><th>E-posta</th><th>Rol</th><th>Katılım</th></tr></thead>
              <tbody>
                ${users.map(u => `
                  <tr>
                    <td>${u.name}</td>
                    <td>${u.email}</td>
                    <td><span class="role-tag ${u.role === 'admin' ? 'role-admin' : ''}">${u.role}</span></td>
                    <td>${new Date(u.joinDate).toLocaleDateString('tr-TR')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === 'stats') {
      const avgScore = results.length ? Math.round(results.reduce((a, r) => a + r.score, 0) / results.length) : 0;
      content.innerHTML = `
        <div class="admin-section">
          <div class="stats-overview">
            <div class="stat-card"><span class="stat-card-num">${users.length}</span><span class="stat-card-lbl">Toplam Kullanıcı</span></div>
            <div class="stat-card"><span class="stat-card-num">${results.length}</span><span class="stat-card-lbl">Toplam Sınav</span></div>
            <div class="stat-card"><span class="stat-card-num">${avgScore}</span><span class="stat-card-lbl">Ortalama Puan</span></div>
            <div class="stat-card"><span class="stat-card-num">${Storage.getBadges().length}</span><span class="stat-card-lbl">Verilen Rozet</span></div>
          </div>
        </div>
      `;
    }
  };

  const showAddModuleForm = () => { document.getElementById('addModuleForm').style.display = 'block'; };
  const hideAddModuleForm = () => { document.getElementById('addModuleForm').style.display = 'none'; };

  const saveCustomModule = () => {
    const title = document.getElementById('newModTitle').value.trim();
    const category = document.getElementById('newModCat').value.trim();
    const instructor = document.getElementById('newModInstructor').value.trim();
    const duration = document.getElementById('newModDuration').value.trim();
    const level = document.getElementById('newModLevel').value;
    const description = document.getElementById('newModDesc').value.trim();
    const errEl = document.getElementById('addModError');
    if (!title || !category || !instructor) { errEl.textContent = 'Ad, Kategori ve Eğitmen zorunludur.'; return; }
    errEl.textContent = '';
    Storage.saveCustomModule({ title, category, instructor, duration: duration || '2 saat', level, description, materials: [], questions: [] });
    showToast('Modül eklendi.', 'success');
    renderAdmin();
  };

  const deleteModule = (id) => {
    if (confirm('Bu modülü silmek istediğinize emin misiniz?')) {
      Storage.deleteCustomModule(id);
      showToast('Modül silindi.', 'info');
      renderAdmin();
    }
  };

  // MOBILE APP PAGE
  const renderMobileApp = () => {
    document.getElementById('app').innerHTML = `
      <div class="mobile-app-page">
        <div class="mobile-hero">
          <div class="mobile-hero__content">
            <span class="mobile-eyebrow">Android Uygulama</span>
            <h1 class="mobile-hero__title">Öğrenmeyi Cebinize Taşıyın</h1>
            <p class="mobile-hero__desc">Teknofest Eğitim mobil uygulaması ile tüm modüllere, sınavlara ve forum tartışmalarına istediğiniz yerden erişin. Çevrimdışı materyaller sayesinde internet olmadan da öğrenmeye devam edin.</p>
            <div class="mobile-actions">
              <button class="btn btn-primary btn-lg" onclick="App.fakeApkDownload()">APK İndir (v2.1.0)</button>
              <span class="mobile-size">Boyut: 24.3 MB</span>
            </div>
            <div class="mobile-requirements">
              <span>Android 8.0+</span>
              <span>•</span>
              <span>ARM64 / x86_64</span>
            </div>
          </div>
          <div class="mobile-hero__phone">
            <div class="phone-mockup large">
              <div class="phone-screen">
                <div class="phone-screen-header">
                  <div class="phone-screen-dot"></div>
                  <div class="phone-screen-bar"></div>
                </div>
                <div class="phone-screen-nav"></div>
                <div class="phone-screen-card"></div>
                <div class="phone-screen-card small"></div>
                <div class="phone-screen-card small"></div>
              </div>
            </div>
          </div>
        </div>
        <div class="mobile-features-section">
          <div class="section-container">
            <h2 class="section-title centered">Uygulama Özellikleri</h2>
            <div class="mobile-features-grid">
              <div class="mobile-feature">
                <h4>Çevrimdışı Erişim</h4>
                <p>PDF materyallerini indirin, internet olmadan okuyun</p>
              </div>
              <div class="mobile-feature">
                <h4>Anlık Bildirimler</h4>
                <p>Yeni modüller ve forum yanıtlarından haberdar olun</p>
              </div>
              <div class="mobile-feature">
                <h4>Karanlık Mod</h4>
                <p>Göz yorgunluğunu azaltan karanlık tema desteği</p>
              </div>
              <div class="mobile-feature">
                <h4>Sınav Modu</h4>
                <p>Mobil optimize edilmiş sınav deneyimi</p>
              </div>
              <div class="mobile-feature">
                <h4>Rozet Paylaşımı</h4>
                <p>Kazandığınız rozetleri sosyal medyada paylaşın</p>
              </div>
              <div class="mobile-feature">
                <h4>İlerleme Takibi</h4>
                <p>Öğrenme istatistiklerinizi grafik olarak görüntüleyin</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const fakeApkDownload = () => {
    showToast('APK indirme başlatıldı... (Demo: Gerçek dosya yok)', 'info');
  };

  // Bootstrap
  const init = async () => {
    Storage.seedDemoData();

    // Render navbar
    renderNav();

    // Register routes
    Router.register('home', renderHome);
    Router.register('login', renderLogin);
    Router.register('register', renderRegister);
    Router.register('modules', (p) => ModulesPage.renderList(p));
    Router.register('module-detail', (p) => ModulesPage.renderDetail(p));
    Router.register('exam', (p) => ExamPage.start(p));
    Router.register('forum', () => ForumPage.renderList());
    Router.register('forum-detail', (p) => ForumPage.renderDetail(p));
    Router.register('profile', renderProfile);
    Router.register('admin', renderAdmin);
    Router.register('mobile-app', renderMobileApp);

    Router.init();
  };

  return {
    showToast, renderNav, toggleMobileMenu, toggleUserMenu,
    handleLogin, handleRegister,
    adminTab, showAddModuleForm, hideAddModuleForm, saveCustomModule, deleteModule,
    fakeApkDownload, init
  };
})();

window.App = App;
document.addEventListener('DOMContentLoaded', App.init);
