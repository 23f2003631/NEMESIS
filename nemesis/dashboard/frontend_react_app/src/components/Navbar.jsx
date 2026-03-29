import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const navLinks = [
  { to: '/dashboard', label: 'DASHBOARD' },
  { to: '/devices', label: 'DEVICES' },
  { to: '/alerts', label: 'ALERTS' },
  { to: '/honeypots', label: 'HONEYPOTS' },
  { to: '/isolation', label: 'ISOLATION' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: 'rgba(10, 14, 25, 0.75)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        boxShadow: scrolled ? '0 10px 40px rgba(0,0,0,0.6)' : 'none',
      }}
      className="fixed top-0 left-0 w-full h-[72px] z-[1000] px-[32px] transition-all duration-700 flex items-center"
    >
      <div className="w-full flex items-center justify-between mx-auto">
        {/* Left: Logo */}
        <div className="flex-1 flex justify-start">
          <Link to="/" className="flex items-center group">
            <span className="text-[14px] font-medium tracking-[0.12em] text-white/80 group-hover:text-white transition-colors duration-300">
              NEMESIS
            </span>
          </Link>
        </div>

        {/* Center: Absolute Centered Nav Links */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1">
          {navLinks.map(({ to, label }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className="relative px-[16px] py-[8px] group"
              >
                <span
                  className="transition-colors duration-300 font-medium"
                  style={{
                    fontSize: '14px',
                    letterSpacing: '0.08em',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.65)',
                  }}
                  onMouseEnter={(e) => { if (!isActive) e.target.style.color = '#60A5FA'; }}
                  onMouseLeave={(e) => { if (!isActive) e.target.style.color = 'rgba(255,255,255,0.65)'; }}
                >
                  {label}
                </span>
                {/* Underline — scaleX(0→1) from left */}
                <span
                  className="absolute bottom-0 left-[16px] right-[16px] h-[1px] bg-[#60A5FA] transition-transform duration-300 ease-out"
                  style={{
                    transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                  }}
                  ref={(el) => {
                    if (!el) return;
                    const parent = el.parentElement;
                    parent.addEventListener('mouseenter', () => {
                      if (!isActive) el.style.transform = 'scaleX(1)';
                    });
                    parent.addEventListener('mouseleave', () => {
                      if (!isActive) el.style.transform = 'scaleX(0)';
                    });
                  }}
                />
              </Link>
            );
          })}
        </div>

        {/* Right: Empty for balance */}
        <div className="flex-1"></div>
      </div>
    </motion.nav>
  );
}
