from typing import Dict
from threading import Lock
import time


class MissionState:
    """
    Single source of truth for mission status.
    Thread-safe.
    """

    def __init__(self):
        self._lock = Lock()

        self.primary = None
        self.secondary = None

        self.tasks: Dict[str, dict] = {}

    def update_from_event(self, event: dict):
        with self._lock:
            etype = event["type"]
            payload = event["payload"]

            if etype == "TASK_RUNNING":
                name, count = payload
                self._update_task(name, count)

            elif etype == "ROLE_PRIMARY":
                self.primary = payload[0]

            elif etype == "ROLE_SECONDARY":
                self.secondary = payload[0]

    def _update_task(self, name: str, count: str):
        now = time.time()

        if name not in self.tasks:
            self.tasks[name] = {
                "runs": 0,
                "last_seen": now,
                "healthy": True
            }

        self.tasks[name]["runs"] = int(count)
        self.tasks[name]["last_seen"] = now
        self.tasks[name]["healthy"] = True

    def snapshot(self) -> dict:
        with self._lock:
            return {
                "primary": self.primary,
                "secondary": self.secondary,
                "tasks": self.tasks
            }
