// Režim se nastaví ještě před vykreslením, aby stránka neproblikla. Bez vlastní volby platí nastavení zařízení.
(() => {
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const read = () => { try { return JSON.parse(localStorage.getItem('ppchub-theme')) } catch { return null } };
  const apply = () => { const t = read(); document.documentElement.dataset.theme = t === 'dark' || t === 'light' ? t : dark.matches ? 'dark' : 'light'; dispatchEvent(new Event('ppchub-theme')) };
  apply();
  dark.addEventListener('change', apply);
  addEventListener('storage', e => { if (e.key === 'ppchub-theme') apply() });
})();
