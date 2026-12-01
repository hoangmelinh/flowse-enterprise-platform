import { useState } from 'react';
import { Button, Drawer } from 'antd';
import { Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#how-it-works' },
];

export default function TopNav() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <header className="w-full sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
            <nav className="flex justify-between items-center px-10 py-4 max-w-7xl mx-auto">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 tracking-tight no-underline">
                    <span>Flowse</span>
                    <span className="h-2 w-2 rounded-full bg-[#0058be]" aria-hidden />
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            className="text-slate-600 font-semibold text-sm no-underline hover:text-[#0058be] transition-colors"
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Desktop Actions */}
                <div className="hidden md:flex items-center gap-4">
                    <Link
                        to="/register"
                        className="text-slate-600 font-semibold text-sm hover:text-[#0058be] transition-colors no-underline"
                    >
                        Đăng ký
                    </Link>
                    <Link to="/login">
                        <Button
                            type="primary"
                            size="large"
                            className="!rounded-lg !font-bold !text-sm !px-6 !h-10 !border-0 !bg-[#0058be] hover:!bg-[#00469b] transition-all"
                        >
                            Đăng nhập
                        </Button>
                    </Link>
                </div>

                {/* Mobile Hamburger */}
                <button
                    className="md:hidden p-2 text-slate-900 bg-transparent border-0 cursor-pointer"
                    onClick={() => setMobileOpen(true)}
                >
                    <Menu size={24} strokeWidth={2.5} />
                </button>

                {/* Mobile Drawer */}
                <Drawer
                    title="Flowse"
                    placement="right"
                    onClose={() => setMobileOpen(false)}
                    open={mobileOpen}
                >
                    <div className="flex flex-col gap-4">
                        {navLinks.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                className="text-slate-900 font-semibold text-base py-2 no-underline hover:text-[#0058be] transition-colors"
                                onClick={() => setMobileOpen(false)}
                            >
                                {link.label}
                            </a>
                        ))}
                        <hr className="border-slate-200 my-4" />
                        <Link to="/register" className="text-slate-900 font-semibold text-base no-underline hover:text-[#0058be]">Đăng ký</Link>
                        <Link to="/login" className="w-full">
                            <Button type="primary" size="large" className="!rounded-lg !font-bold !border-0 !h-11 w-full mt-2 !bg-[#0058be]">
                                Đăng nhập
                            </Button>
                        </Link>
                    </div>
                </Drawer>
            </nav>
        </header>
    );
}
