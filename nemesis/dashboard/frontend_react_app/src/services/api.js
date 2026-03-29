/**
 * NEMESIS Lite+ — API Service
 * Axios client for communicating with the FastAPI backend.
 */

import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Devices ──────────────────────────────────────────────────────────

export const getDevices = () => api.get('/devices').then(r => r.data);
export const getDevice = (ip) => api.get(`/devices/${ip}`).then(r => r.data);

// ── Alerts ───────────────────────────────────────────────────────────

export const getAlerts = (limit = 100) => api.get(`/alerts?limit=${limit}`).then(r => r.data);
export const getRecentAlerts = () => api.get('/alerts/recent').then(r => r.data);

// ── Network ──────────────────────────────────────────────────────────

export const getNetworkEvents = (limit = 50) => api.get(`/network/events?limit=${limit}`).then(r => r.data);
export const getNetworkStats = () => api.get('/network/stats').then(r => r.data);

// ── Honeypots ────────────────────────────────────────────────────────

export const getHoneypotStatus = () => api.get('/honeypots/status').then(r => r.data);
export const getHoneypotLogs = (limit = 100) => api.get(`/honeypots/logs?limit=${limit}`).then(r => r.data);
export const startHoneypot = (name) => api.post(`/honeypots/${name}/start`).then(r => r.data);
export const stopHoneypot = (name) => api.post(`/honeypots/${name}/stop`).then(r => r.data);

// ── Isolation ────────────────────────────────────────────────────────

export const getIsolationStatus = () => api.get('/isolation/status').then(r => r.data);
export const isolateDevice = (ip, policy = 'full_quarantine') =>
  api.post('/isolation/isolate', { ip, policy }).then(r => r.data);
export const releaseDevice = (ip) => api.delete(`/isolation/release/${ip}`).then(r => r.data);

// ── Health ───────────────────────────────────────────────────────────

export const getHealth = () => api.get('/health').then(r => r.data);

export default api;
