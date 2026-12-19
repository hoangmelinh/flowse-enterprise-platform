import { useEffect } from 'react';
import { syncTasteShell } from '@/utils/tasteShell';
import './landing.css';
import TopNav from './component/TopNav';
import HeroSection from './component/HeroSection';
import ProblemSection from './component/ProblemSection';
import AiSection from './component/AiSection';
import AppFrameSection from './component/AppFrameSection';
import FeaturesSection from './component/FeaturesSection';
import StatementMomentSection from './component/StatementMomentSection';
import WorkflowTabsSection from './component/WorkflowTabsSection';
import FaqSection from './component/FaqSection';
import Footer from './component/Footer';

interface TasteRuntimeModule {
    default?: {
        init?: () => void;
        refresh?: () => void;
        auto?: (root: Document) => void;
    };
    mount?: (el: HTMLElement) => Promise<unknown>;
}

const nativeImport = new Function('u', 'return import(u)') as (url: string) => Promise<TasteRuntimeModule>;

declare global {
    interface Window {
        __flowseTasteBooted?: boolean;
    }
}

async function mountTasteRuntime(signal: { cancelled: boolean }) {
    const safeImport = (path: string) =>
        nativeImport(path).catch((err) => {
            console.warn(`Taste runtime load warning (${path}):`, err);
            return null;
        });

    const isRevisit = Boolean(window.__flowseTasteBooted);
    window.__flowseTasteBooted = true;

    const [sysMod, motionMod, layoutMod, dgMod, momentsMod] = await Promise.all([
        safeImport('/assets/system.js'),
        safeImport('/assets/motion/motion.js'),
        safeImport('/assets/layout/layout.js'),
        safeImport('/assets/diagrams/diagram.js'),
        document.querySelector('[data-moment]')
            ? safeImport('/assets/moments/moments.js')
            : Promise.resolve(null),
    ]);

    if (signal.cancelled) return;

    if (isRevisit) {
        sysMod?.default?.init?.();
        motionMod?.default?.refresh?.();
        layoutMod?.default?.init?.();
        const mountMoment = momentsMod?.mount;
        if (mountMoment) {
            document.querySelectorAll<HTMLElement>('[data-moment]').forEach((el) => {
                void mountMoment(el);
            });
        }
    }

    dgMod?.default?.auto?.(document);
}

// Blocks that fade up once when scrolled into view; siblings stagger via --rv-i.
const REVEAL = [
    'main > section:not(.hero) .section-head',
    'main > section:not(.hero) .card',
    'main > section:not(.hero) .frame',
    'main > section:not(.hero) .tabs',
    '.fl-ai-list > li',
    '.faq__item',
    '.fl-faq-spec',
    '.footer .section-head',
    '.footer .closing__links',
    '.footer__col',
].join(', ');

function useScrollReveal() {
    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => {
                if (!e.isIntersecting) return;
                e.target.classList.add('is-in');
                io.unobserve(e.target);
            }),
            { rootMargin: '0px 0px -12% 0px' },
        );
        document.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
            if (el.parentElement?.closest(REVEAL)) return; // the outer block already moves
            const i = [...(el.parentElement?.children ?? [])].filter((c) => c.matches(REVEAL)).indexOf(el);
            el.style.setProperty('--rv-i', String(Math.min(Math.max(i, 0), 5)));
            el.classList.add('fl-rv');
            io.observe(el);
        });
        return () => io.disconnect();
    }, []);
}

export default function LandingPage() {
    useScrollReveal();
    useEffect(() => {
        syncTasteShell(true);
        const signal = { cancelled: false };
        const raf = requestAnimationFrame(() => {
            if (!signal.cancelled) {
                void mountTasteRuntime(signal);
            }
        });

        return () => {
            signal.cancelled = true;
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <div className="fl-landing">
            <TopNav />
            <main id="top">
                <HeroSection />
                <ProblemSection />
                <AppFrameSection />
                <AiSection />
                <FeaturesSection />
                <StatementMomentSection />
                <WorkflowTabsSection />
                <FaqSection />
            </main>
            <Footer />
        </div>
    );
}
