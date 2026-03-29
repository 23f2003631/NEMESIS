import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, StatusBadge, SectionDivider } from '../components/UIComponents';
import { fadeUp, fadeUpSlow, easeOut } from '../components/animations';
import { getIsolationStatus, isolateDevice, releaseDevice } from '../services/api';

const mockIsolations = {
  '192.168.1.200': { policy: 'full_quarantine', rules: ['DROP outbound from 192.168.1.200', 'DROP inbound to 192.168.1.200'], isolated_at: new Date(Date.now() - 300000).toISOString() },
  '10.0.0.55': { policy: 'block_wan', rules: ['DROP outbound from 10.0.0.55'], isolated_at: new Date(Date.now() - 120000).toISOString() },
};

const policyOptions = [
  { value: 'full_quarantine', label: 'Full Quarantine', desc: 'Block all traffic' },
  { value: 'block_wan', label: 'Block WAN', desc: 'Internet access only' },
  { value: 'block_lan', label: 'Block LAN', desc: 'Local network only' },
];

export default function IsolationPage() {
  const [isolatedDevices, setIsolatedDevices] = useState(mockIsolations);
  const [newIp, setNewIp] = useState('');
  const [newPolicy, setNewPolicy] = useState('full_quarantine');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getIsolationStatus();
        if (res.isolated_devices && Object.keys(res.isolated_devices).length > 0) {
          setIsolatedDevices(res.isolated_devices);
        }
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleIsolate = async () => {
    if (!newIp.trim()) return;
    setLoading(true);
    try { await isolateDevice(newIp.trim(), newPolicy); } catch {}
    setIsolatedDevices(prev => ({
      ...prev,
      [newIp.trim()]: {
        policy: newPolicy,
        rules: [`DROP from/to ${newIp.trim()}`],
        isolated_at: new Date().toISOString(),
      },
    }));
    setNewIp('');
    setLoading(false);
  };

  const handleRelease = async (ip) => {
    try { await releaseDevice(ip); } catch {}
    setIsolatedDevices(prev => {
      const next = { ...prev };
      delete next[ip];
      return next;
    });
  };

  const isolationList = Object.entries(isolatedDevices).map(([ip, data]) => ({ ip, ...data }));

  const columns = [
    { key: 'ip', label: 'Device', render: (v) => <span className="font-mono text-[#F87171]/70 text-xs">{v}</span> },
    {
      key: 'policy', label: 'Policy',
      render: (v) => <StatusBadge severity={v === 'full_quarantine' ? 'critical' : v === 'block_wan' ? 'high' : 'medium'} />,
    },
    {
      key: 'rules', label: 'Rules',
      render: (v) => (
        <div className="space-y-1">
          {(v || []).map((r, i) => (
            <div key={i} className="text-xs font-mono text-white/20 bg-black/30 px-3 py-1.5 rounded">{r}</div>
          ))}
        </div>
      ),
    },
    { key: 'isolated_at', label: 'Since', render: (v) => <span className="text-white/20 text-xs">{v ? new Date(v).toLocaleString() : '—'}</span> },
    {
      key: 'ip', label: '',
      render: (_, row) => (
        <button
          onClick={() => handleRelease(row.ip)}
          className="btn-deploy px-5 py-2"
        >
          Release
        </button>
      ),
    },
  ];

  return (
    <div className="page-depth">
      <main className="main-content">
      <section className="pt-12 pb-16 px-6">
        <div className="container-main">
          <PageHeader title="Quarantine Control" subtitle="Manage network isolation policies via iptables" />
        </div>
      </section>

      {/* Isolate Form */}
      <section className="pb-20 px-6">
        <div className="container-main">
          <motion.div {...fadeUp}>
            <span className="label-accent mb-6 block">ENFORCE ISOLATION</span>
            <div className="glass-card p-6 md:p-8 corner-brackets">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-1">
                  <label className="label-upper mb-3 block">Target IP</label>
                  <input
                    type="text"
                    value={newIp}
                    onChange={(e) => setNewIp(e.target.value)}
                    placeholder="192.168.1.200"
                    className="w-full bg-black/40 border border-white/[0.06] px-5 py-4 text-white font-mono text-sm placeholder-white/15 focus:outline-none focus:border-white/15 transition-all duration-500"
                  />
                </div>
                <div className="flex-1">
                  <label className="label-upper mb-3 block">Policy</label>
                  <select
                    value={newPolicy}
                    onChange={(e) => setNewPolicy(e.target.value)}
                    className="w-full bg-black/40 border border-white/[0.06] px-5 py-4 text-white text-sm font-light focus:outline-none focus:border-white/15 transition-all duration-500"
                  >
                    {policyOptions.map(p => (
                      <option key={p.value} value={p.value} className="bg-[#0a0d14]">{p.label} — {p.desc}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleIsolate}
                    disabled={loading || !newIp.trim()}
                    className="btn-terminate whitespace-nowrap px-8 py-4"
                  >
                    {loading ? 'Isolating...' : 'Enforce Quarantine'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <SectionDivider />

      {/* Active Isolations */}
      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-8 flex items-center gap-4">
            <span className="label-accent">ACTIVE QUARANTINE</span>
            <span className="badge badge-danger">{isolationList.length}</span>
          </motion.div>
          <DataTable columns={columns} data={isolationList} emptyMessage="No devices currently isolated" />
        </div>
      </section>

      <div className="h-24" />
      </main>
    </div>
  );
}
