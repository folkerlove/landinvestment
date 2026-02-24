/* ============================================
   ThemeManager — Singleton Theme Controller
   ============================================ */
(function () {
  const THEMES = [
    { name: 'default', label: '기본', gradient: 'linear-gradient(135deg, #4A90D9, #3DB390)', desc: '깔끔하고 신뢰감 있는 기본 테마' },
    { name: 'organic', label: 'Organic', gradient: 'linear-gradient(135deg, #6B7B5E, #D4A5A5)', desc: '자연스럽고 따뜻한 어스톤 테마' },
    { name: 'dopamine', label: 'Dopamine', gradient: 'linear-gradient(135deg, #FF6B35, #BFFF00)', desc: '대담하고 에너지 넘치는 네온 다크 테마' },
    { name: 'frost', label: 'Frost', gradient: 'linear-gradient(135deg, #4ECDC4, #9B89B3)', desc: '서리 낀 유리 효과의 뉴모피즘 테마' },
    { name: 'clubroom', label: 'Clubroom', gradient: 'linear-gradient(135deg, #C9A96E, #0A0A0A)', desc: '고급스럽고 시크한 다크 골드 테마' },
    { name: 'motion', label: 'Motion', gradient: 'linear-gradient(135deg, #4A90D9, #E8692D)', desc: '생동감 있는 애니메이션 중심 테마' },
    { name: 'midnight-neon', label: 'Midnight Neon', gradient: 'linear-gradient(135deg, #B347EA, #FF2D95)', desc: '사이버펑크 느낌의 네온 테마' },
    { name: 'sunset-warm', label: 'Sunset Warm', gradient: 'linear-gradient(135deg, #E07A5F, #F2CC8F)', desc: '따뜻한 석양 색감의 포근한 테마' },
    { name: 'ocean-breeze', label: 'Ocean Breeze', gradient: 'linear-gradient(135deg, #0077B6, #48CAE4)', desc: '시원한 바다 색감의 청량 테마' },
    { name: 'monochrome', label: 'Monochrome', gradient: 'linear-gradient(135deg, #111111, #666666)', desc: '미니멀한 흑백 타이포 테마' },
  ];

  let current = 'default';
  let history = [];

  function apply(name) {
    const valid = THEMES.find(t => t.name === name);
    if (!valid) return false;
    history.push(current);
    current = name;
    if (name === 'default') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', name);
    }
    localStorage.setItem('app-theme', name);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: name } }));
    return true;
  }

  function revert() {
    if (!history.length) return false;
    var prev = history.pop();
    current = prev;
    if (prev === 'default') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', prev);
    }
    localStorage.setItem('app-theme', prev);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: prev } }));
    return true;
  }

  function reset() {
    history = [];
    current = 'default';
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('app-theme');
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: 'default' } }));
  }

  // Init from localStorage
  var saved = localStorage.getItem('app-theme');
  if (saved && THEMES.find(t => t.name === saved)) {
    current = saved;
    if (saved !== 'default') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }

  // Expose globally
  window.ThemeManager = { THEMES: THEMES, apply: apply, revert: revert, reset: reset, getCurrent: function () { return current; }, getHistory: function () { return history; } };
})();
