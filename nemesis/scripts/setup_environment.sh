#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════
# NEMESIS Lite+ — Environment Setup Script
# ═══════════════════════════════════════════════════════════════════════

set -e

echo "═══════════════════════════════════════════════════════════════"
echo "  NEMESIS Lite+ — Setup"
echo "  Neural Edge-based Mimicry & Entrapment System"
echo "═══════════════════════════════════════════════════════════════"

# ── 1. Python Virtual Environment ────────────────────────────────────
echo "[1/5] Creating Python virtual environment..."
python3 -m venv venv
source venv/bin/activate
echo "  ✅ Virtual environment created"

# ── 2. Install Python dependencies ───────────────────────────────────
echo "[2/5] Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt
echo "  ✅ Dependencies installed"

# ── 3. Environment configuration ─────────────────────────────────────
echo "[3/5] Setting up environment..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "  ✅ .env created from .env.example"
else
    echo "  ℹ️  .env already exists — skipping"
fi

# ── 4. Initialize database ───────────────────────────────────────────
echo "[4/5] Initializing database..."
python -c "from nemesis.database.db_manager import init_db; init_db()"
echo "  ✅ Database initialized"

# ── 5. Docker honeypots (optional) ───────────────────────────────────
echo "[5/5] Setting up Docker honeypots..."
if command -v docker &> /dev/null; then
    echo "  Docker found — pulling honeypot images..."
    docker pull cowrie/cowrie:latest || echo "  ⚠️  Cowrie pull failed (non-critical)"
    docker pull dinotools/dionaea:latest || echo "  ⚠️  Dionaea pull failed (non-critical)"
    echo "  ✅ Honeypot images ready"
else
    echo "  ℹ️  Docker not found — honeypots will run in simulation mode"
fi

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "  Setup complete! Start the server with:"
echo "  python -m uvicorn nemesis.api.api_server:app --reload"
echo "═══════════════════════════════════════════════════════════════"
