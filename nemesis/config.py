"""
NEMESIS Lite+ — Central Configuration
Loads settings from .env file and exposes them as typed constants.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# ── Load .env from project root ──────────────────────────────────────────────
PROJECT_ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = PROJECT_ROOT / ".env"

if ENV_FILE.exists():
    load_dotenv(ENV_FILE)
else:
    # Fall back to .env.example for first run
    example = PROJECT_ROOT / ".env.example"
    if example.exists():
        load_dotenv(example)

# ── Network ──────────────────────────────────────────────────────────────────
NETWORK_INTERFACE: str = os.getenv("NETWORK_INTERFACE", "eth0")

# ── Simulation ───────────────────────────────────────────────────────────────
ENABLE_SIMULATION: bool = os.getenv("ENABLE_SIMULATION", "true").lower() == "true"
SIM_DEVICE_INTERVAL: int = int(os.getenv("SIM_DEVICE_INTERVAL", "5"))
SIM_ATTACK_INTERVAL: int = int(os.getenv("SIM_ATTACK_INTERVAL", "15"))

# ── Risk ─────────────────────────────────────────────────────────────────────
RISK_THRESHOLD: int = int(os.getenv("RISK_THRESHOLD", "70"))

# ── Honeypots ────────────────────────────────────────────────────────────────
HONEYPOT_AUTO_DEPLOY: bool = os.getenv("HONEYPOT_AUTO_DEPLOY", "true").lower() == "true"

# ── Database ─────────────────────────────────────────────────────────────────
DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{PROJECT_ROOT / 'nemesis.db'}")

# ── API ──────────────────────────────────────────────────────────────────────
API_HOST: str = os.getenv("API_HOST", "0.0.0.0")
API_PORT: int = int(os.getenv("API_PORT", "8000"))
FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5173")

# ── Logging ──────────────────────────────────────────────────────────────────
LOG_LEVEL: str = os.getenv("LOG_LEVEL", "DEBUG")
LOG_DIR: Path = PROJECT_ROOT / "nemesis" / "logs"
LOG_DIR.mkdir(parents=True, exist_ok=True)
