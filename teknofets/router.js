// router.js — Hash tabanlı SPA yönlendirme

const Router = (() => {
  const routes = {};
  let currentRoute = null;
  let currentParams = {};

  const register = (path, handler) => { routes[path] = handler; };

  const navigate = (path, params = {}) => {
    const hash = params && Object.keys(params).length
      ? '#/' + path + '?' + new URLSearchParams(params).toString()
      : '#/' + path;
    window.location.hash = hash;
  };

  const parseHash = () => {
    const hash = window.location.hash || '#/home';
    const [pathPart, queryPart] = hash.replace('#/', '').split('?');
    const path = pathPart || 'home';
    const params = {};
    if (queryPart) {
      new URLSearchParams(queryPart).forEach((val, key) => { params[key] = val; });
    }
    return { path, params };
  };

  const dispatch = async () => {
    const { path, params } = parseHash();
    currentParams = params;
    currentRoute = path;

    // Update nav active state
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.classList.toggle('active', el.dataset.nav === path);
    });

    const handler = routes[path];
    if (handler) {
      const app = document.getElementById('app');
      if (app) {
        app.classList.remove('page-visible');
        await handler(params);
        requestAnimationFrame(() => app.classList.add('page-visible'));
      }
    } else {
      navigate('home');
    }
  };

  const getParams = () => currentParams;
  const getRoute = () => currentRoute;

  const init = () => {
    window.addEventListener('hashchange', dispatch);
    dispatch(); // initial
  };

  return { register, navigate, init, getParams, getRoute };
})();

window.Router = Router;
