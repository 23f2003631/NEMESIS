"""
NEMESIS Lite+ — Honeytoken Engine
Creates and tracks honeytokens (decoy credentials, files, URLs)
to detect lateral movement and data exfiltration.
"""

import json
import secrets
import string
from datetime import datetime, timezone

from loguru import logger

from nemesis.database.db_manager import create_network_event


# ── Honeytoken registry ──────────────────────────────────────────────────────

_active_tokens: list[dict] = []


def _random_string(length: int = 16) -> str:
    """Generate a random alphanumeric string."""
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def create_honeytoken(token_type: str = "credential") -> dict:
    """
    Create a new honeytoken.
    
    Types:
        credential — fake SSH/DB credentials
        api_key — fake API key
        file — fake sensitive filename
    """
    now = datetime.now(timezone.utc).isoformat()

    if token_type == "credential":
        token = {
            "type": "credential",
            "username": f"admin_{_random_string(4)}",
            "password": _random_string(20),
            "service": "ssh",
            "created_at": now,
            "triggered": False,
        }
    elif token_type == "api_key":
        token = {
            "type": "api_key",
            "key": f"NEMESIS-KEY-{_random_string(32)}",
            "created_at": now,
            "triggered": False,
        }
    elif token_type == "file":
        token = {
            "type": "file",
            "filename": f"/opt/secrets/db_backup_{_random_string(6)}.sql",
            "created_at": now,
            "triggered": False,
        }
    else:
        token = {
            "type": token_type,
            "value": _random_string(24),
            "created_at": now,
            "triggered": False,
        }

    _active_tokens.append(token)
    logger.info(f"Honeytoken: 🎣 Created {token_type} honeytoken")
    return token


def check_honeytoken(value: str) -> dict | None:
    """Check if a value matches any active honeytoken."""
    for token in _active_tokens:
        match = False
        if token["type"] == "credential":
            match = value in (token["username"], token["password"])
        elif token["type"] == "api_key":
            match = value == token["key"]
        elif token["type"] == "file":
            match = value == token["filename"]
        else:
            match = value == token.get("value", "")

        if match:
            token["triggered"] = True
            token["triggered_at"] = datetime.now(timezone.utc).isoformat()

            create_network_event(
                event_type="honeytoken_triggered",
                event_data=json.dumps({
                    "token_type": token["type"],
                    "triggered_at": token["triggered_at"],
                }),
            )
            logger.warning(f"Honeytoken: 🚨 Token triggered! Type: {token['type']}")
            return token

    return None


def get_active_tokens() -> list[dict]:
    """Return all active honeytokens."""
    return list(_active_tokens)


def init_default_tokens():
    """Create a default set of honeytokens on system startup."""
    create_honeytoken("credential")
    create_honeytoken("api_key")
    create_honeytoken("file")
    logger.info("Honeytoken: Initialized default honeytoken set")
