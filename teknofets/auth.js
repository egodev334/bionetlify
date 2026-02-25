// auth.js — Kimlik doğrulama sistemi

const Auth = (() => {
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (pwd) => pwd.length >= 6;

  const login = (email, password) => {
    if (!validateEmail(email)) return { success: false, error: 'Geçerli bir e-posta adresi girin.' };
    if (!password) return { success: false, error: 'Şifre boş bırakılamaz.' };
    const user = Storage.getUserByEmail(email);
    if (!user) return { success: false, error: 'Bu e-posta adresiyle kayıtlı kullanıcı bulunamadı.' };
    if (user.password !== password) return { success: false, error: 'Şifre hatalı.' };
    Storage.setCurrentUser(user);
    return { success: true, user };
  };

  const register = (name, email, password, passwordConfirm) => {
    if (!name || name.trim().length < 2) return { success: false, error: 'Ad Soyad en az 2 karakter olmalıdır.' };
    if (!validateEmail(email)) return { success: false, error: 'Geçerli bir e-posta adresi girin.' };
    if (!validatePassword(password)) return { success: false, error: 'Şifre en az 6 karakter olmalıdır.' };
    if (password !== passwordConfirm) return { success: false, error: 'Şifreler eşleşmiyor.' };
    return Storage.createUser({ name: name.trim(), email, password });
  };

  const logout = () => {
    Storage.clearCurrentUser();
    Router.navigate('home');
  };

  const getCurrentUser = () => Storage.getCurrentUser();
  const isLoggedIn = () => !!Storage.getCurrentUser();
  const isAdmin = () => { const u = getCurrentUser(); return u && u.role === 'admin'; };

  const requireAuth = (redirect = 'login') => {
    if (!isLoggedIn()) {
      Router.navigate(redirect);
      return false;
    }
    return true;
  };

  const requireAdmin = () => {
    if (!isAdmin()) {
      Router.navigate('home');
      return false;
    }
    return true;
  };

  return { login, register, logout, getCurrentUser, isLoggedIn, isAdmin, requireAuth, requireAdmin };
})();

window.Auth = Auth;
