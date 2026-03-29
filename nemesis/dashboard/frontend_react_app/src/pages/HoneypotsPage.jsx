import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, StatCard, SectionDivider } from '../components/UIComponents';
import { fadeUp, fadeUpSlow, easeOut } from '../components/animations';
import { getHoneypotStatus, getHoneypotLogs, startHoneypot, stopHoneypot } from '../services/api';

const mockLogs = [
  { id: 1, honeypot_type: 'cowrie', source_ip: '192.168.1.200', interaction: 'SSH login attempt — root:admin123', timestamp: new Date(Date.now() - 30000).toISOString() },
  { id: 2, honeypot_type: 'cowrie', source_ip: '10.0.0.55', interaction: 'SSH login attempt — admin:password', timestamp: new Date(Date.now() - 60000).toISOString() },
  { id: 3, honeypot_type: 'cowrie', source_ip: '192.168.1.200', interaction: 'Command executed: cat /etc/passwd', timestamp: new Date(Date.now() - 120000).toISOString() },
  { id: 4, honeypot_type: 'dionaea', source_ip: '10.0.0.55', interaction: 'SMB exploit attempt — EternalBlue variant', timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: 5, honeypot_type: 'cowrie', source_ip: '172.16.0.99', interaction: 'File upload attempt: backdoor.sh', timestamp: new Date(Date.now() - 600000).toISOString() },
  { id: 6, honeypot_type: 'dionaea', source_ip: '192.168.1.200', interaction: 'HTTP POST with suspicious payload to /admin', timestamp: new Date(Date.now() - 900000).toISOString() },
  { id: 7, honeypot_type: 'dionaea', source_ip: '172.16.0.99', interaction: 'FTP anonymous login + malware upload: trojan.exe', timestamp: new Date(Date.now() - 1200000).toISOString() },
];

// §8 — Gradient button honeypot cards
function HoneypotCard({ name, description, status, onStart, onStop }) {
  const isRunning = status?.running;
  return (
    <motion.div {...fadeUp} className="glass-card p-6 md:p-8 corner-brackets">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h3 className="heading-sub capitalize">{name}</h3>
          <p className="text-sm font-light mt-2" style={{ color: 'rgba(255,255,255,0.35)' }}>{description}</p>
        </div>
        <div
          className="flex items-center gap-3 px-4 py-2 text-xs font-light tracking-wider uppercase"
          style={{ color: isRunning ? '#34D399' : 'rgba(255,255,255,0.2)' }}
        >
          <span
            className="rounded-full"
            style={{
              width: '6px', height: '6px',
              background: isRunning ? '#10B981' : 'rgba(255,255,255,0.15)',
              boxShadow: isRunning ? '0 0 8px rgba(16,185,129,0.5)' : 'none',
              animation: isRunning ? 'pulse-critical 2s ease-in-out infinite' : 'none',
            }}
          />
          {isRunning ? 'Active' : 'Inactive'}
        </div>
      </div>

      {status?.container_id && (
        <p className="text-xs font-mono mb-2" style={{ color: 'rgba(255,255,255,0.15)' }}>Container: {status.container_id}</p>
      )}

      <div className="flex gap-4 mt-8">
        <button
          onClick={() => onStart(name)}
          disabled={isRunning}
          className="flex-1 btn-deploy"
        >
          Deploy
        </button>
        <button
          onClick={() => onStop(name)}
          disabled={!isRunning}
          className="flex-1 btn-terminate"
        >
          Terminate
        </button>
      </div>
    </motion.div>
  );
}

export default function HoneypotsPage() {
  const [status, setStatus] = useState({});
  const [logs, setLogs] = useState(mockLogs);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [statusRes, logsRes] = await Promise.all([getHoneypotStatus(), getHoneypotLogs()]);
        setStatus(statusRes || {});
        if (logsRes.logs?.length) setLogs(logsRes.logs);
      } catch {}
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStart = async (name) => { try { await startHoneypot(name); } catch {} };
  const handleStop = async (name) => { try { await stopHoneypot(name); } catch {} };

  const cowrie = status.cowrie || { running: true, container_id: 'sim_4821' };
  const dionaea = status.dionaea || { running: false, container_id: null };

  return (
    <div className="page-depth">
      <main className="main-content">
      <section className="pt-12 pb-16 px-6">
        <div className="container-main">
          <PageHeader title="Decoy Systems" subtitle="Monitor and control autonomous trap infrastructure" />
        </div>
      </section>

      {/* Stats */}
      <section className="pb-20 px-6">
        <div className="container-main">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <motion.div {...fadeUp}><StatCard title="Total Interactions" value={logs.length} subtitle="CAPTURED" icon="◇" color="yellow" /></motion.div>
            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08, duration: 0.8, ease: easeOut }}><StatCard title="SSH Trap" value={logs.filter(l => l.honeypot_type === 'cowrie').length} subtitle="COWRIE" icon="◉" color="blue" /></motion.div>
            <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.16, duration: 0.8, ease: easeOut }}><StatCard title="Malware Trap" value={logs.filter(l => l.honeypot_type === 'dionaea').length} subtitle="DIONAEA" icon="⬤" color="red" /></motion.div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Honeypot Cards with gradient buttons */}
      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-12">
            <span className="label-accent mb-4 block">ACTIVE DECOYS</span>
            <h2 className="heading-sub">Service <span style={{ color: 'rgba(255,255,255,0.3)' }}>Control</span></h2>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <HoneypotCard name="cowrie" description="SSH/Telnet honeypot — traps login attempts and records commands" status={cowrie} onStart={handleStart} onStop={handleStop} />
            <HoneypotCard name="dionaea" description="Malware capture honeypot — intercepts exploits and payloads" status={dionaea} onStart={handleStart} onStop={handleStop} />
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Interaction Logs */}
      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-12">
            <span className="label-accent mb-4 block">ACTIVITY STREAM</span>
            <h2 className="heading-sub">Interaction <span style={{ color: 'rgba(255,255,255,0.3)' }}>Log</span></h2>
          </motion.div>
          <motion.div {...fadeUpSlow} className="terminal max-h-[600px]">
            {logs.map((log, i) => (
              <motion.div
                key={log.id || i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03, duration: 0.4, ease: easeOut }}
                className="py-1.5"
              >
                <span style={{ color: 'rgba(255,255,255,0.15)' }}>[{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '---'}]</span>{' '}
                <span style={{ color: log.honeypot_type === 'cowrie' ? 'rgba(96,165,250,0.6)' : 'rgba(248,113,113,0.6)' }}>
                  {log.honeypot_type}
                </span>{' '}
                <span style={{ color: 'rgba(251,191,36,0.5)' }}>{log.source_ip}</span>{' '}
                <span style={{ color: 'rgba(255,255,255,0.3)' }}>→ {log.interaction}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="h-24" />
      </main>
    </div>
  );
}
