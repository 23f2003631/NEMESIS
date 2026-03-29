import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { PageHeader, StatusBadge, DataTable, SectionDivider } from '../components/UIComponents';
import { fadeUp, fadeUpSlow, easeOut } from '../components/animations';
import { getAlerts } from '../services/api';

const mockAlerts = [
  { id: 1, alert_type: 'port_scan', device_ip: '192.168.1.200', description: 'Nmap SYN scan from rogue device', severity: 'high', timestamp: new Date(Date.now() - 60000).toISOString() },
  { id: 2, alert_type: 'ssh_brute_force', device_ip: '10.0.0.55', description: 'Hydra SSH brute-force attempt (42 attempts)', severity: 'critical', timestamp: new Date(Date.now() - 120000).toISOString() },
  { id: 3, alert_type: 'syn_flood', device_ip: '172.16.0.99', description: 'SYN flood targeting IoT gateway (380 SYN/s)', severity: 'critical', timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: 4, alert_type: 'traffic_spike', device_ip: '192.168.1.150', description: 'Unusual outbound traffic from smart TV', severity: 'medium', timestamp: new Date(Date.now() - 600000).toISOString() },
  { id: 5, alert_type: 'port_scan', device_ip: '192.168.1.30', description: 'Internal port scan on ports 1-1024', severity: 'high', timestamp: new Date(Date.now() - 900000).toISOString() },
  { id: 6, alert_type: 'ssh_brute_force', device_ip: '192.168.1.200', description: 'SSH brute-force (root:admin123)', severity: 'critical', timestamp: new Date(Date.now() - 1200000).toISOString() },
  { id: 7, alert_type: 'traffic_spike', device_ip: '192.168.1.70', description: 'Google Nest unexpected data exfiltration', severity: 'medium', timestamp: new Date(Date.now() - 1800000).toISOString() },
];

const severityChart = [
  { severity: 'Low', count: 2 },
  { severity: 'Medium', count: 3 },
  { severity: 'High', count: 4 },
  { severity: 'Critical', count: 5 },
];

const columns = [
  { key: 'severity', label: 'Severity', render: (v) => <StatusBadge severity={v} /> },
  { key: 'alert_type', label: 'Type', render: (v) => <span className="font-mono text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{v}</span> },
  { key: 'device_ip', label: 'Source', render: (v) => <span className="font-mono text-xs" style={{ color: 'rgba(96,165,250,0.7)' }}>{v}</span> },
  { key: 'description', label: 'Description', render: (v) => <span className="font-light" style={{ color: 'rgba(255,255,255,0.6)' }}>{v}</span> },
  { key: 'timestamp', label: 'Time', render: (v) => <span style={{ color: 'rgba(255,255,255,0.2)' }} className="text-xs">{v ? new Date(v).toLocaleTimeString() : '—'}</span> },
];

// §2 Premium tooltip
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="chart-tooltip">
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', marginBottom: '6px' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-light" style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getAlerts();
        setAlerts(res.alerts?.length ? res.alerts : mockAlerts);
      } catch { setAlerts(mockAlerts); }
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);

  return (
    <div className="page-depth">
      <main className="main-content">
      <section className="pt-12 pb-16 px-6">
        <div className="container-main">
          <PageHeader title="Threat Intelligence" subtitle={`${alerts.length} alerts intercepted`} />
        </div>
      </section>

      {/* §3 Gradient bar chart + Filters */}
      <section className="pb-20 px-6">
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div {...fadeUp} className="lg:col-span-2">
              <span className="label-accent mb-4 block">SEVERITY DISTRIBUTION</span>
              <div className="glass-card p-6 md:p-8">
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={severityChart}>
                    <defs>
                      <linearGradient id="aBarGreen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#10B981" />
                      </linearGradient>
                      <linearGradient id="aBarYellow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#F59E0B" />
                      </linearGradient>
                      <linearGradient id="aBarRed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FB7185" />
                        <stop offset="100%" stopColor="#F43F5E" />
                      </linearGradient>
                      <linearGradient id="aBarCritical" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EF4444" />
                        <stop offset="100%" stopColor="#DC2626" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="severity" stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                    <YAxis stroke="rgba(255,255,255,0.1)" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="count" name="Alerts" radius={[6, 6, 0, 0]}>
                      <Cell fill="url(#aBarGreen)" style={{ filter: 'drop-shadow(0 2px 8px rgba(16,185,129,0.3))' }} />
                      <Cell fill="url(#aBarYellow)" style={{ filter: 'drop-shadow(0 2px 8px rgba(245,158,11,0.3))' }} />
                      <Cell fill="url(#aBarRed)" style={{ filter: 'drop-shadow(0 2px 8px rgba(239,68,68,0.3))' }} />
                      <Cell fill="url(#aBarCritical)" style={{ filter: 'drop-shadow(0 2px 8px rgba(220,38,38,0.3))' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.8, ease: easeOut }}>
              <span className="label-accent mb-4 block">FILTER</span>
              <div className="glass-card p-6 flex flex-col gap-2">
                {['all', 'critical', 'high', 'medium', 'low'].map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className="w-full py-3 px-5 rounded-lg text-xs font-light tracking-wider text-left uppercase"
                    style={{
                      background: filter === s ? 'rgba(255,255,255,0.04)' : 'transparent',
                      color: filter === s ? '#E5E7EB' : 'rgba(255,255,255,0.3)',
                      border: filter === s ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => { if (filter !== s) { e.target.style.color = 'rgba(255,255,255,0.5)'; e.target.style.background = 'rgba(255,255,255,0.02)'; }}}
                    onMouseLeave={(e) => { if (filter !== s) { e.target.style.color = 'rgba(255,255,255,0.3)'; e.target.style.background = 'transparent'; }}}
                  >
                    {s === 'all' ? 'All Alerts' : s}
                    <span className="float-right" style={{ color: 'rgba(255,255,255,0.15)' }}>
                      {s === 'all' ? alerts.length : alerts.filter(a => a.severity === s).length}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <SectionDivider />

      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-8">
            <span className="label-accent">ALERT LOG</span>
          </motion.div>
          <DataTable columns={columns} data={filtered} emptyMessage="No alerts matching filter" />
        </div>
      </section>

      <div className="h-24" />
      </main>
    </div>
  );
}
