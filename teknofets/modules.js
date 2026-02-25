// modules.js — Modül listeleme ve detay yönetimi

const ModulesPage = (() => {
  let allModules = [];

  const fetchModules = async () => {
    if (allModules.length > 0) return allModules;
    try {
      const res = await fetch('data/modules.json');
      const data = await res.json();
      const custom = Storage.getCustomModules();
      allModules = [...data.modules, ...custom];
      // Store badges def globally
      window.BADGES_DEF = data.badges || [];
      return allModules;
    } catch (e) {
      console.error('Modüller yüklenemedi:', e);
      return [];
    }
  };

  const getModule = async (id) => {
    const mods = await fetchModules();
    return mods.find(m => m.id === id) || null;
  };

  const getCategoryBadgeClass = (level) => {
    const map = { 'Başlangıç': 'badge-green', 'Orta': 'badge-yellow', 'İleri': 'badge-red' };
    return map[level] || 'badge-green';
  };

  const renderModuleCard = (mod, user) => {
    const passed = user ? Storage.hasPassedExam(user.id, mod.id) : false;
    return `
      <div class="module-card" data-id="${mod.id}">
        <div class="module-card__header">
          <span class="category-tag">${mod.category}</span>
          <span class="level-badge ${getCategoryBadgeClass(mod.level)}">${mod.level}</span>
        </div>
        <h3 class="module-card__title">${mod.title}</h3>
        <p class="module-card__desc">${mod.description.substring(0, 100)}...</p>
        <div class="module-card__meta">
          <span class="meta-item">${mod.instructor}</span>
          <span class="meta-item">${mod.duration}</span>
        </div>
        ${passed ? '<div class="module-card__passed"><span class="passed-icon">✓</span> Tamamlandı</div>' : ''}
        <div class="module-card__actions">
          <button class="btn btn-primary btn-sm" onclick="Router.navigate('module-detail', {id: '${mod.id}'})">İncele</button>
          <button class="btn btn-outline btn-sm" onclick="ModulesPage.downloadMaterial('${mod.id}')">Materyaller</button>
        </div>
      </div>
    `;
  };

  const renderList = async (params) => {
    const mods = await fetchModules();
    const user = Auth.getCurrentUser();
    const search = params.search || '';
    const category = params.category || '';

    let filtered = mods;
    if (search) filtered = filtered.filter(m => m.title.toLowerCase().includes(search.toLowerCase()) || m.description.toLowerCase().includes(search.toLowerCase()));
    if (category) filtered = filtered.filter(m => m.category === category);

    const categories = [...new Set(mods.map(m => m.category))];

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <div class="page-header">
          <h1 class="page-title">Eğitim Modülleri</h1>
          <p class="page-subtitle">Teknoloji alanlarında uzmanlaşmak için kapsamlı içerikler</p>
        </div>
        <div class="modules-toolbar">
          <div class="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="text" id="moduleSearch" placeholder="Modül ara..." value="${search}" class="search-input">
          </div>
          <div class="filter-tabs">
            <button class="filter-tab ${!category ? 'active' : ''}" onclick="ModulesPage.filterCategory('')">Tümü</button>
            ${categories.map(c => `<button class="filter-tab ${category === c ? 'active' : ''}" onclick="ModulesPage.filterCategory('${c}')">${c}</button>`).join('')}
          </div>
        </div>
        <div class="modules-stats">
          <span class="stat-text">${filtered.length} modül listeleniyor</span>
        </div>
        <div class="modules-grid">
          ${filtered.length ? filtered.map(m => renderModuleCard(m, user)).join('') : '<div class="empty-state"><p>Arama kriterlerinize uygun modül bulunamadı.</p></div>'}
        </div>
      </div>
    `;

    document.getElementById('moduleSearch').addEventListener('input', (e) => {
      clearTimeout(window._searchTimer);
      window._searchTimer = setTimeout(() => {
        Router.navigate('modules', { search: e.target.value, category });
      }, 400);
    });
  };

  const renderDetail = async (params) => {
    const mod = await getModule(params.id);
    if (!mod) { Router.navigate('modules'); return; }
    const user = Auth.getCurrentUser();
    const passed = user ? Storage.hasPassedExam(user.id, mod.id) : false;

    document.getElementById('app').innerHTML = `
      <div class="page-container">
        <nav class="breadcrumb">
          <a href="#/modules" class="breadcrumb-link">Modüller</a>
          <span class="breadcrumb-sep">›</span>
          <span>${mod.title}</span>
        </nav>
        <div class="module-detail">
          <div class="module-detail__main">
            <div class="module-detail__hero">
              <div class="module-detail__labels">
                <span class="category-tag">${mod.category}</span>
                <span class="level-badge ${getCategoryBadgeClass(mod.level)}">${mod.level}</span>
              </div>
              <h1 class="module-detail__title">${mod.title}</h1>
              <p class="module-detail__instructor">Eğitmen: <strong>${mod.instructor}</strong></p>
              <p class="module-detail__desc">${mod.description}</p>
            </div>
            <div class="module-detail__section">
              <h2 class="section-title">Materyaller</h2>
              <div class="materials-list">
                ${mod.materials.map(mat => `
                  <div class="material-item">
                    <div class="material-info">
                      <span class="material-type type-${mat.type}">${mat.type.toUpperCase()}</span>
                      <span class="material-title">${mat.title}</span>
                    </div>
                    <div class="material-meta">
                      <span class="material-size">${mat.size}</span>
                      <button class="btn btn-outline btn-xs" onclick="ModulesPage.fakeDownload('${mat.title}')">İndir</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
          <div class="module-detail__sidebar">
            <div class="sidebar-card">
              <div class="sidebar-info">
                <div class="info-row"><span class="info-label">Süre</span><span class="info-val">${mod.duration}</span></div>
                <div class="info-row"><span class="info-label">Seviye</span><span class="info-val">${mod.level}</span></div>
                <div class="info-row"><span class="info-label">Kategori</span><span class="info-val">${mod.category}</span></div>
                <div class="info-row"><span class="info-label">Soru Sayısı</span><span class="info-val">${mod.questions.length} soru</span></div>
              </div>
              ${passed
                ? `<div class="exam-passed-banner"><span>✓</span> Bu modülü tamamladınız</div>`
                : user
                  ? `<button class="btn btn-primary btn-full" onclick="Router.navigate('exam', {id: '${mod.id}'})">Sınava Başla</button>`
                  : `<button class="btn btn-primary btn-full" onclick="Router.navigate('login')">Sınava Girmek için Giriş Yap</button>`
              }
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const filterCategory = (cat) => {
    Router.navigate('modules', cat ? { category: cat } : {});
  };

  const fakeDownload = (title) => {
    App.showToast(`"${title}" indiriliyor... (Demo: Gerçek dosya yok)`, 'info');
  };

  const downloadMaterial = (modId) => {
    Router.navigate('module-detail', { id: modId });
  };

  return { renderList, renderDetail, filterCategory, fakeDownload, downloadMaterial, fetchModules, getModule };
})();

window.ModulesPage = ModulesPage;
