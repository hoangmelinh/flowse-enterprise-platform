/**
 * Đồng bộ stylesheet và attribute của design-taste-frontend chỉ cho trang giới thiệu (/),
 * đảm bảo không xung đột CSS reset hoặc theme với Workspace (/home, /login) và Ant Design.
 */
const TASTE_HTML_ATTRS = [
    'data-type',
    'data-radius',
    'data-buttons',
    'data-ground',
    'data-tone',
    'data-mode',
    'data-tint',
    'data-motion',
    'data-lowchroma',
    'data-ready',
    'data-moments-ready',
] as const;

const TASTE_G_PROPS = ['--g-k', '--g-kl', '--g-kd', '--g-kp'] as const;

export function syncTasteShell(active: boolean): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;

    document.querySelectorAll<HTMLLinkElement>('link[data-taste-css]').forEach((link) => {
        link.disabled = !active;
    });

    if (active) {
        root.setAttribute('data-type', 'software');
        root.setAttribute('data-radius', 'soft');
        root.setAttribute('data-buttons', 'tonal');
        root.setAttribute('data-ground', 'sage');
        if (!root.hasAttribute('data-motion')) {
            root.setAttribute('data-motion', '');
        }
        const tb = (window as unknown as { tasteBackgrounds?: { detect: () => void } }).tasteBackgrounds;
        if (tb?.detect) tb.detect();
    } else {
        TASTE_HTML_ATTRS.forEach((attr) => root.removeAttribute(attr));
        TASTE_G_PROPS.forEach((prop) => root.style.removeProperty(prop));
        root.classList.remove('m-enter', 'm-enter-done', 'mo-js', 'mo-safe');
        document.body?.classList.remove('nav-locked');
        document.querySelectorAll('body > nav.actionbar').forEach((el) => el.remove());
    }
}
