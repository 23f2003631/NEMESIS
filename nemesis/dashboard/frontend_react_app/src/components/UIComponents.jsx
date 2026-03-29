import { motion } from 'framer-motion';
import { fadeUp, staggerItem, hoverLift, easeOut } from './animations';

/* ═══════════════════════════════════════════════════════════════════
   NEMESIS Lite+ — Premium UI Component Library
   Glassmorphism cards, glow metrics, spacious tables
   ═══════════════════════════════════════════════════════════════════ */

// ── Stat Card (§4 glassmorphism + §5 number glow) ────────────────────

export function StatCard({ title, value, subtitle, icon, color = 'blue' }) {
  const colorMap = {
    blue: { text: '#60A5FA', glow: 'rgba(96,165,250,0.3)' },
    green: { text: '#34D399', glow: 'rgba(52,211,153,0.3)' },
    yellow: { text: '#FBBF24', glow: 'rgba(251,191,36,0.3)' },
    red: { text: '#F87171', glow: 'rgba(248,113,113,0.3)' },
  };
  const c = colorMap[color] || colorMap.blue;

  return (
    <motion.div {...hoverLift} className="glass-card p-6 md:p-8 flex flex-col h-full justify-between">
      <div className="flex items-center justify-between mb-8">
        <span className="label-accent">{subtitle}</span>
        <span className="text-2xl opacity-60">{icon}</span>
      </div>
      <div
        className="stat-number mb-3"
        style={{ color: c.text, textShadow: `0 0 12px ${c.glow}` }}
      >
        {value}
      </div>
      <p className="text-sm font-light" style={{ color: 'rgba(255,255,255,0.35)' }}>{title}</p>
    </motion.div>
  );
}

// ── Status Badge ─────────────────────────────────────────────────────

export function StatusBadge({ severity }) {
  const map = {
    low: 'badge-safe', safe: 'badge-safe',
    medium: 'badge-warning', warning: 'badge-warning',
    high: 'badge-danger', danger: 'badge-danger',
    critical: 'badge-critical',
  };
  return <span className={`badge ${map[severity] || 'badge-safe'}`}>{severity}</span>;
}

// ── Data Table (§7 — increased row height, hover highlight) ──────────

export function DataTable({ columns, data, emptyMessage = 'No data available' }) {
  if (!data || data.length === 0) {
    return (
      <div className="glass-card p-8 text-center">
        <p style={{ color: 'rgba(255,255,255,0.3)' }} className="body-large">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <motion.div {...fadeUp} className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              {columns.map((col) => (
                <th key={col.key} className="px-8 py-5 text-left label-upper">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <motion.tr
                key={row.id || i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: i * 0.03, duration: 0.4 }}
                viewport={{ once: true }}
                style={{
                  borderBottom: '1px solid rgba(255,255,255,0.03)',
                  transition: 'background 0.3s ease',
                }}
                className="hover:!bg-[rgba(255,255,255,0.03)] cursor-default"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-6 py-4 text-sm font-light text-white/80">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// ── Activity Feed (terminal-style) ───────────────────────────────────

export function ActivityFeed({ events, maxItems = 20 }) {
  const displayed = (events || []).slice(0, maxItems);

  return (
    <div className="terminal">
      {displayed.length === 0 ? (
        <p style={{ color: 'rgba(255,255,255,0.2)' }} className="font-light">Awaiting network events...</p>
      ) : (
        displayed.map((e, i) => (
          <motion.div
            key={e.id || i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.4, ease: easeOut }}
            className="py-1"
          >
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>[{e.timestamp ? new Date(e.timestamp).toLocaleTimeString() : '---'}]</span>{' '}
            <span className={
              e.event_type?.includes('alert') ? 'text-[#F87171]' :
              e.event_type?.includes('honeypot') ? 'text-[#FBBF24]' :
              'text-[#10B981]'
            }>
              {e.event_type}
            </span>{' '}
            <span style={{ color: 'rgba(255,255,255,0.15)' }}>{e.source_ip || ''}</span>
          </motion.div>
        ))
      )}
    </div>
  );
}

// ── Page Header ──────────────────────────────────────────────────────

export function PageHeader({ title, subtitle }) {
  return (
    <motion.div {...fadeUp} className="mb-12">
      <h1 className="heading-page">{title}</h1>
      {subtitle && <p className="mt-4 body-large max-w-2xl">{subtitle}</p>}
    </motion.div>
  );
}

// ── Section Divider ──────────────────────────────────────────────────

export function SectionDivider() {
  return (
    <motion.div {...fadeUp}>
      <hr className="divider-glow my-0" />
    </motion.div>
  );
}
