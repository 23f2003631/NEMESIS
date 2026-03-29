import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, StatusBadge, SectionDivider } from '../components/UIComponents';
import { fadeUp, easeOut } from '../components/animations';
import { getDevices } from '../services/api';

const mockDevices = [
  { id: 1, ip_address: '192.168.1.10', mac_address: 'AA:BB:CC:11:22:33', device_type: 'Linux IoT Device', os_guess: 'Raspbian Linux', risk_score: 72.3, last_seen: new Date().toISOString() },
  { id: 2, ip_address: '192.168.1.20', mac_address: 'DE:AD:BE:44:55:66', device_type: 'Embedded IoT Sensor', os_guess: 'FreeRTOS', risk_score: 88.1, last_seen: new Date().toISOString() },
  { id: 3, ip_address: '192.168.1.30', mac_address: '00:1A:2B:77:88:99', device_type: 'Smart TV / Mobile', os_guess: 'Tizen', risk_score: 34.5, last_seen: new Date().toISOString() },
  { id: 4, ip_address: '192.168.1.40', mac_address: '48:2C:6A:AA:BB:CC', device_type: 'Network Router', os_guess: 'Cisco IOS', risk_score: 61.2, last_seen: new Date().toISOString() },
  { id: 5, ip_address: '192.168.1.50', mac_address: 'B8:27:EB:DD:EE:FF', device_type: 'Linux IoT Device', os_guess: 'Raspbian Linux', risk_score: 55.0, last_seen: new Date().toISOString() },
  { id: 6, ip_address: '192.168.1.60', mac_address: '3C:22:FB:11:33:55', device_type: 'Apple Device', os_guess: 'macOS', risk_score: 12.0, last_seen: new Date().toISOString() },
  { id: 7, ip_address: '192.168.1.70', mac_address: 'F4:F5:D8:22:44:66', device_type: 'Google Smart Device', os_guess: 'Android', risk_score: 45.8, last_seen: new Date().toISOString() },
  { id: 8, ip_address: '192.168.1.200', mac_address: 'DE:AD:BE:99:88:77', device_type: 'Unknown IoT', os_guess: 'Unknown', risk_score: 95.0, last_seen: new Date().toISOString() },
];

function getRiskSeverity(score) {
  if (score >= 85) return 'critical';
  if (score >= 70) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

const columns = [
  { key: 'ip_address', label: 'IP Address', render: (v) => <span className="font-mono text-[#60A5FA]/80 text-xs">{v}</span> },
  { key: 'mac_address', label: 'MAC', render: (v) => <span className="font-mono text-white/20 text-xs">{v}</span> },
  { key: 'device_type', label: 'Type', render: (v) => <span className="font-light">{v}</span> },
  { key: 'os_guess', label: 'OS', render: (v) => <span className="font-light text-white/40">{v}</span> },
  {
    key: 'risk_score', label: 'Risk',
    render: (v) => (
      <div className="flex items-center gap-4">
        <div className="w-20 h-[3px] rounded-full bg-white/[0.04] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${v}%`,
              background: v >= 85 ? '#DC2626' : v >= 70 ? '#EF4444' : v >= 40 ? '#F59E0B' : '#10B981',
            }}
          />
        </div>
        <span className="font-mono text-xs text-white/40">{v}</span>
        <StatusBadge severity={getRiskSeverity(v)} />
      </div>
    ),
  },
  {
    key: 'last_seen', label: 'Last Seen',
    render: (v) => <span className="text-white/20 text-xs">{v ? new Date(v).toLocaleTimeString() : '—'}</span>,
  },
];

export default function DevicesPage() {
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getDevices();
        setDevices(res.devices?.length ? res.devices : mockDevices);
      } catch { setDevices(mockDevices); }
    };
    fetch();
    const interval = setInterval(fetch, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="page-depth">
      <main className="main-content">
      <section className="pt-12 pb-16 px-6">
        <div className="container-main">
          <PageHeader title="Network Inventory" subtitle={`${devices.length} devices observed on the perimeter`} />
        </div>
      </section>

      <section className="section-gap px-6">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-8">
            <span className="label-accent">DISCOVERED DEVICES</span>
          </motion.div>
          <DataTable columns={columns} data={devices} emptyMessage="No devices discovered yet" />
        </div>
      </section>
      <div className="h-24" />
      </main>
    </div>
  );
}
