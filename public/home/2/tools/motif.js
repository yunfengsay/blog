// Each tool lives in its own document. A page reload discards its state.
const lang = new URLSearchParams(location.search).get('lang') || 'en';
export const zh = /^zh(?:-|$)/.test(lang);
document.documentElement.lang = zh ? 'zh' : 'en';

export const motif = {
  onVisible(change) {
    // The default root accounts for clipping by the outer page as well as the frame.
    let showing = false;
    let running = false;
    function update() {
      const next = showing && !document.hidden;
      if (running === next) return;
      running = next;
      change(next);
    }
    const observer = new IntersectionObserver((entries) => {
      showing = entries.at(-1).isIntersecting;
      update();
    });
    observer.observe(document.querySelector('motif-tool'));
    document.addEventListener('visibilitychange', update);
  },
};
