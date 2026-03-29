import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { StatCard, ActivityFeed, PageHeader, SectionDivider } from '../components/UIComponents';
import { fadeUp, fadeUpSlow, easeOut } from '../components/animations';
import { getNetworkStats, getNetworkEvents } from '../services/api';

/* ═══════════════════════════════════════════════════════════════════
   Dashboard — Premium command center with layered depth
   §2 chart glow, §6 background depth, §4 glassmorphism
   ═══════════════════════════════════════════════════════════════════ */

function generateMockTimeline() {
  const data = [];
  for (let i = 23; i >= 0; i--) {
    data.push({
      time: `${String(23 - i).padStart(2, '0')}:00`,
      attacks: Math.floor(Math.random() * 8),
      devices: Math.floor(Math.random() * 5) + 5,
      risk: Math.floor(Math.random() * 40) + 30,
    });
  }
  return data;
}

function generateMockRiskDist() {
  return [
    { range: '0–20', count: 3 },
    { range: '21–40', count: 4 },
    { range: '41–60', count: 5 },
    { range: '61–80', count: 3 },
    { range: '81–100', count: 2 },
  ];
}

// §3 — Gradient bar colors for risk distribution
const riskBarColors = ['#10B981', '#10B981', '#F59E0B', '#EF4444', '#DC2626'];

// §2 — Premium glassmorphism tooltip
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="chart-tooltip">
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', marginBottom: '6px' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-light" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [timeline] = useState(generateMockTimeline);
  const [riskDist] = useState(generateMockRiskDist);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, eventsRes] = await Promise.all([
          getNetworkStats(), getNetworkEvents(),
        ]);
        setStats(statsRes);
        setEvents(eventsRes.events || []);
      } catch {
        setStats({
          total_devices: 12, high_risk_devices: 3,
          total_alerts: 28, critical_alerts: 5, honeypot_interactions: 14,
        });
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const s = stats || {};

  return (
    <div className="page-depth">
      <main className="main-content">

      {/* ── Header Section ─────────────────────────────────────────── */}
      <section className="pt-12 pb-16 px-6">
        <div className="container-main">
          <PageHeader
            title="Command Center"
            subtitle="Real-time posture of your IoT perimeter"
          />
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────── */}
      <section className="pb-20 px-6">
        <div className="container-main">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div {...fadeUp}><StatCard title="Devices Monitored" value={s.total_devices ?? '—'} subtitle="DISCOVERED" icon="◉" color="blue" /></motion.div>
            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08, duration: 0.8, ease: easeOut }}><StatCard title="Active Threats" value={s.critical_alerts ?? '—'} subtitle="CRITICAL" icon="⬤" color="red" /></motion.div>
            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.16, duration: 0.8, ease: easeOut }}><StatCard title="High Risk Devices" value={s.high_risk_devices ?? '—'} subtitle="SCORE ≥70" icon="△" color="yellow" /></motion.div>
            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.24, duration: 0.8, ease: easeOut }}><StatCard title="Honeypot Captures" value={s.honeypot_interactions ?? '—'} subtitle="TRAPPED" icon="◇" color="green" /></motion.div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ── §2 Attack Timeline — soft red line with glow gradient ──── */}
      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-12">
            <span className="label-accent mb-4 block">THREAT TIMELINE</span>
            <h2 className="heading-sub">Attack Frequency <span style={{ color: 'rgba(255,255,255,0.3)' }}>(24h)</span></h2>
          </motion.div>
          <motion.div {...fadeUpSlow} className="glass-card p-6 md:p-8">
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={timeline}>
                <defs>
                  <linearGradient id="gradAttack" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F87171" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#F87171" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="attacks"
                  stroke="#F87171"
                  fill="url(#gradAttack)"
                  name="Attacks"
                  strokeWidth={2}
                  style={{ filter: 'drop-shadow(0 0 8px rgba(248,113,113,0.35))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </section>

      <SectionDivider />

      {/* ── §3 Risk Distribution (gradient bars) + Device Activity ──── */}
      <section className="section-gap px-6">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Risk Distribution */}
            <motion.div {...fadeUp}>
              <span className="label-accent mb-4 block">RISK DISTRIBUTION</span>
              <div className="glass-card p-6 md:p-8">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={riskDist}>
                    <defs>
                      <linearGradient id="barGreen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#10B981" />
                      </linearGradient>
                      <linearGradient id="barYellow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#F59E0B" />
                      </linearGradient>
                      <linearGradient id="barRed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FB7185" />
                        <stop offset="100%" stopColor="#F43F5E" />
                      </linearGradient>
                      <linearGradient id="barCritical" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EF4444" />
                        <stop offset="100%" stopColor="#DC2626" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="range" stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                    <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="count" name="Devices" radius={[6, 6, 0, 0]}>
                      {riskDist.map((_, i) => (
                        <Cell
                          key={i}
                          fill={
                            i <= 1 ? 'url(#barGreen)' :
                            i === 2 ? 'url(#barYellow)' :
                            i === 3 ? 'url(#barRed)' :
                            'url(#barCritical)'
                          }
                          style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.3))' }}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Device Activity */}
            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.8, ease: easeOut }}>
              <span className="label-accent mb-4 block">DEVICE ACTIVITY</span>
              <div className="glass-card p-6 md:p-8">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timeline}>
                    <defs>
                      <linearGradient id="lineBlue" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#3B82F6" />
                        <stop offset="100%" stopColor="#60A5FA" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                    <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="devices"
                      stroke="url(#lineBlue)"
                      name="Active"
                      strokeWidth={2}
                      dot={false}
                      style={{ filter: 'drop-shadow(0 0 6px rgba(59,130,246,0.3))' }}
                    />
                    <Line type="monotone" dataKey="risk" stroke="#F59E0B" name="Avg Risk" strokeWidth={1} dot={false} opacity={0.4} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ── Live Feed ─────────────────────────────────────────────── */}
      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-12">
            <span className="label-accent mb-4 block">LIVE FEED</span>
            <h2 className="heading-sub">Network Activity <span style={{ color: 'rgba(255,255,255,0.3)' }}>Stream</span></h2>
          </motion.div>
          <motion.div {...fadeUpSlow}>
            <ActivityFeed events={events} />
          </motion.div>
        </div>
      </section>

      <div className="h-24" />
      </main>
    </div>
  );
}
