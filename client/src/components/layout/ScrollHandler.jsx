/**
 * Scroll restoration + hash anchors.
 *
 * React Router doesn't restore scroll on navigation, and hash links (/#faq)
 * need to work from other routes, so we handle both here.
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }

    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return; }
    const scroll = () => {
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ block: 'start' });
      return Boolean(target);
    };
    if (scroll()) return;
    const observer = new MutationObserver(() => { if (scroll()) observer.disconnect(); });
    observer.observe(document.getElementById('root'), { subtree: true, childList: true });
    const timer = setTimeout(() => observer.disconnect(), 5000);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [pathname, hash]);

  return null;
}
