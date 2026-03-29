"""
NEMESIS Lite+ — Event Bus
Async publish/subscribe event system for inter-module communication.

Events:
    device_discovered
    device_fingerprinted
    risk_score_calculated
    attack_detected
    honeypot_deployed
    device_isolated
"""

import asyncio
from collections import defaultdict
from typing import Any, Callable, Coroutine

from loguru import logger


# Type alias for event handlers
EventHandler = Callable[..., Coroutine[Any, Any, None]]


class EventBus:
    """Lightweight async event bus for the NEMESIS pipeline."""

    def __init__(self):
        self._handlers: dict[str, list[EventHandler]] = defaultdict(list)
        self._event_log: list[dict] = []

    def subscribe(self, event_name: str, handler: EventHandler):
        """Register a handler for an event type."""
        self._handlers[event_name].append(handler)
        logger.debug(f"EventBus: subscribed {handler.__name__} → {event_name}")

    def unsubscribe(self, event_name: str, handler: EventHandler):
        """Remove a handler from an event type."""
        if handler in self._handlers[event_name]:
            self._handlers[event_name].remove(handler)

    async def emit(self, event_name: str, data: dict | None = None):
        """Emit an event, calling all subscribed handlers concurrently."""
        data = data or {}
        self._event_log.append({"event": event_name, "data": data})
        logger.info(f"EventBus: ⚡ {event_name}  →  {list(data.keys())}")

        handlers = self._handlers.get(event_name, [])
        if not handlers:
            return

        tasks = [asyncio.create_task(h(data)) for h in handlers]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        for handler, result in zip(handlers, results):
            if isinstance(result, Exception):
                logger.error(
                    f"EventBus: handler {handler.__name__} failed on "
                    f"{event_name}: {result}"
                )

    def get_log(self, limit: int = 50) -> list[dict]:
        """Return recent events for debugging."""
        return self._event_log[-limit:]

    @property
    def handler_count(self) -> dict[str, int]:
        return {k: len(v) for k, v in self._handlers.items()}


# ── Global singleton ─────────────────────────────────────────────────────────
event_bus = EventBus()
