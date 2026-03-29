"""
NEMESIS Lite+ — Database Manager
Session factory, initialization, and CRUD helper functions.
"""

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import create_engine, desc
from sqlalchemy.orm import Session, sessionmaker
from loguru import logger

from nemesis.config import DATABASE_URL
from nemesis.database.models import Base, Device, Alert, HoneypotLog, NetworkEvent


# ── Engine & Session Factory ─────────────────────────────────────────────────

engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)


def get_session() -> Session:
    """Return a new database session."""
    return SessionLocal()


def init_db():
    """Create all tables if they don't exist."""
    Base.metadata.create_all(bind=engine)
    logger.info("Database initialized — all tables ready.")


# ── Device CRUD ──────────────────────────────────────────────────────────────

def upsert_device(ip: str, mac: str, device_type: str = "Unknown",
                  os_guess: str = "Unknown", risk_score: float = 0.0) -> Device:
    """Insert or update a device record."""
    with get_session() as session:
        device = session.query(Device).filter_by(ip_address=ip).first()
        if device:
            device.mac_address = mac
            device.last_seen = datetime.now(timezone.utc)
            if device_type != "Unknown":
                device.device_type = device_type
            if os_guess != "Unknown":
                device.os_guess = os_guess
            if risk_score > 0:
                device.risk_score = risk_score
        else:
            device = Device(
                ip_address=ip, mac_address=mac,
                device_type=device_type, os_guess=os_guess,
                risk_score=risk_score,
            )
            session.add(device)
        session.commit()
        session.refresh(device)
        result = device.to_dict()
    return result


def get_all_devices() -> list[dict]:
    """Return all devices ordered by last_seen desc."""
    with get_session() as session:
        devices = session.query(Device).order_by(desc(Device.last_seen)).all()
        return [d.to_dict() for d in devices]


def get_device_by_ip(ip: str) -> Optional[dict]:
    """Return a single device by IP."""
    with get_session() as session:
        device = session.query(Device).filter_by(ip_address=ip).first()
        return device.to_dict() if device else None


def update_device_risk(ip: str, score: float):
    """Update risk score for a device."""
    with get_session() as session:
        device = session.query(Device).filter_by(ip_address=ip).first()
        if device:
            device.risk_score = score
            session.commit()


def update_device_fingerprint(ip: str, device_type: str, os_guess: str):
    """Update device type and OS guess."""
    with get_session() as session:
        device = session.query(Device).filter_by(ip_address=ip).first()
        if device:
            device.device_type = device_type
            device.os_guess = os_guess
            session.commit()


# ── Alert CRUD ───────────────────────────────────────────────────────────────

def create_alert(alert_type: str, device_ip: str, description: str,
                 severity: str = "medium") -> dict:
    """Insert a new alert."""
    with get_session() as session:
        alert = Alert(
            alert_type=alert_type, device_ip=device_ip,
            description=description, severity=severity,
        )
        session.add(alert)
        session.commit()
        session.refresh(alert)
        return alert.to_dict()


def get_all_alerts(limit: int = 100) -> list[dict]:
    """Return recent alerts."""
    with get_session() as session:
        alerts = (session.query(Alert)
                  .order_by(desc(Alert.timestamp))
                  .limit(limit).all())
        return [a.to_dict() for a in alerts]


# ── Honeypot Log CRUD ────────────────────────────────────────────────────────

def create_honeypot_log(honeypot_type: str, source_ip: str,
                        interaction: str) -> dict:
    """Insert a honeypot interaction log."""
    with get_session() as session:
        log = HoneypotLog(
            honeypot_type=honeypot_type, source_ip=source_ip,
            interaction=interaction,
        )
        session.add(log)
        session.commit()
        session.refresh(log)
        return log.to_dict()


def get_honeypot_logs(limit: int = 100) -> list[dict]:
    """Return recent honeypot logs."""
    with get_session() as session:
        logs = (session.query(HoneypotLog)
                .order_by(desc(HoneypotLog.timestamp))
                .limit(limit).all())
        return [l.to_dict() for l in logs]


# ── Network Event CRUD ───────────────────────────────────────────────────────

def create_network_event(event_type: str, event_data: str,
                         source_ip: str = "") -> dict:
    """Insert a network event."""
    with get_session() as session:
        event = NetworkEvent(
            event_type=event_type, event_data=event_data,
            source_ip=source_ip,
        )
        session.add(event)
        session.commit()
        session.refresh(event)
        return event.to_dict()


def get_network_events(limit: int = 50) -> list[dict]:
    """Return recent network events."""
    with get_session() as session:
        events = (session.query(NetworkEvent)
                  .order_by(desc(NetworkEvent.timestamp))
                  .limit(limit).all())
        return [e.to_dict() for e in events]


def get_stats() -> dict:
    """Return aggregate statistics for the dashboard."""
    with get_session() as session:
        total_devices = session.query(Device).count()
        high_risk = session.query(Device).filter(Device.risk_score >= 70).count()
        total_alerts = session.query(Alert).count()
        critical_alerts = session.query(Alert).filter(
            Alert.severity == "critical"
        ).count()
        honeypot_interactions = session.query(HoneypotLog).count()

        return {
            "total_devices": total_devices,
            "high_risk_devices": high_risk,
            "total_alerts": total_alerts,
            "critical_alerts": critical_alerts,
            "honeypot_interactions": honeypot_interactions,
        }
