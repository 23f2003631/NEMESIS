"""
NEMESIS Lite+ — Risk Scoring Engine
Calculates vulnerability risk scores (0-100) using a local CVE knowledge base.
Emits: risk_score_calculated
"""

import random

from loguru import logger

from nemesis.core.event_bus import event_bus
from nemesis.database.db_manager import update_device_risk


# ── Simplified local CVE knowledge base ──────────────────────────────────────

CVE_DATABASE = {
    "Linux IoT Device": [
        {"cve": "CVE-2023-1234", "severity": 8.5, "desc": "Remote code execution in default SSH config"},
        {"cve": "CVE-2023-2345", "severity": 6.0, "desc": "Information disclosure via mDNS"},
        {"cve": "CVE-2024-0001", "severity": 9.1, "desc": "Buffer overflow in network stack"},
    ],
    "Embedded IoT Sensor": [
        {"cve": "CVE-2023-3456", "severity": 9.0, "desc": "Default credentials on management interface"},
        {"cve": "CVE-2023-4567", "severity": 7.5, "desc": "Unencrypted firmware update channel"},
    ],
    "Smart TV / Mobile": [
        {"cve": "CVE-2023-5678", "severity": 5.5, "desc": "Privacy leak via UPnP"},
        {"cve": "CVE-2023-6789", "severity": 4.0, "desc": "Weak TLS implementation"},
    ],
    "Network Router/Switch": [
        {"cve": "CVE-2023-7890", "severity": 8.0, "desc": "Authentication bypass in web UI"},
        {"cve": "CVE-2024-0002", "severity": 7.0, "desc": "SNMP community string exposure"},
    ],
    "Apple Device": [
        {"cve": "CVE-2023-8901", "severity": 3.5, "desc": "Minor info leak via Bonjour"},
    ],
    "Google Smart Device": [
        {"cve": "CVE-2023-9012", "severity": 5.0, "desc": "Voice assistant data exposure"},
        {"cve": "CVE-2024-0003", "severity": 6.5, "desc": "Bluetooth pairing vulnerability"},
    ],
    "Virtual Machine": [
        {"cve": "CVE-2023-0123", "severity": 4.5, "desc": "Guest-to-host escape (patched)"},
    ],
}


def calculate_risk_score(device_type: str, open_ports: list[int] | None = None) -> dict:
    """
    Calculate a risk score based on:
    - CVE severity for device type
    - Number of open ports (more ports = higher risk)
    - Randomized network exposure factor
    
    Returns dict with score, matched CVEs, and breakdown.
    """
    cves = CVE_DATABASE.get(device_type, [])

    # Base score from CVE average severity (0-10 scale → 0-50)
    if cves:
        avg_severity = sum(c["severity"] for c in cves) / len(cves)
        cve_score = avg_severity * 5  # Scale to 0-50
    else:
        cve_score = 25  # Unknown device → moderate baseline

    # Port exposure score (0-30)
    if open_ports:
        port_score = min(len(open_ports) * 5, 30)
    else:
        # Simulate some open ports for demo
        simulated_ports = random.randint(1, 6)
        port_score = min(simulated_ports * 5, 30)

    # Network exposure randomization (0-20)
    exposure_score = random.uniform(5, 20)

    total = min(cve_score + port_score + exposure_score, 100)
    total = round(total, 1)

    return {
        "score": total,
        "cve_count": len(cves),
        "matched_cves": [c["cve"] for c in cves],
        "breakdown": {
            "cve_base": round(cve_score, 1),
            "port_exposure": round(port_score, 1),
            "network_factor": round(exposure_score, 1),
        },
    }


async def handle_device_fingerprinted(data: dict):
    """
    Event handler: device_fingerprinted → risk scoring → emit risk_score_calculated.
    """
    ip = data["ip"]
    device_type = data.get("device_type", "Unknown IoT")

    result = calculate_risk_score(device_type)
    score = result["score"]

    # Persist to database
    update_device_risk(ip, score)

    severity = (
        "critical" if score >= 85 else
        "high" if score >= 70 else
        "medium" if score >= 40 else
        "low"
    )

    logger.info(
        f"RiskEngine: 📊 {ip} → score={score} ({severity}) "
        f"[{result['cve_count']} CVEs matched]"
    )

    await event_bus.emit("risk_score_calculated", {
        "ip": ip,
        "device_type": device_type,
        "risk_score": score,
        "severity": severity,
        "cve_count": result["cve_count"],
        "matched_cves": result["matched_cves"],
        "breakdown": result["breakdown"],
    })
