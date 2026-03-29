# NEMESIS Lite+

**Neural Edge-based Mimicry & Entrapment System for IoT Security**

An edge cybersecurity defense system that passively monitors IoT networks, identifies devices, evaluates risk, detects attacks, and deploys honeypots — following the OODA security loop.

## Quick Start

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate   # Linux/Mac
venv\Scripts\activate      # Windows

# 2. Install dependencies
pip install -r requirements.txt

# 3. Copy environment config
cp .env.example .env

# 4. Run the server (simulation mode)
python -m uvicorn nemesis.api.api_server:app --host 0.0.0.0 --port 8000 --reload
```

## Architecture

```
Layer 5 — Dashboard      React + Vite + TailwindCSS
Layer 4 — API            FastAPI REST endpoints
Layer 3 — Response       Honeypot deployment, device isolation
Layer 2 — Analysis       Fingerprinting, risk scoring, attack detection
Layer 1 — Sensor         Packet sniffing, device discovery
```

## Event Pipeline

```
device_discovered → device_fingerprinted → risk_score_calculated
                                                    ↓
                              attack_detected → honeypot_deployed → device_isolated
```

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Backend | Python 3.11+, FastAPI |
| Packet Capture | Scapy |
| Database | SQLite + SQLAlchemy |
| Honeypots | Cowrie (SSH), Dionaea (malware) |
| Frontend | React, Vite, TailwindCSS, Recharts |
| Logging | Loguru |

## License

MIT — Built for hackathon demonstration.
