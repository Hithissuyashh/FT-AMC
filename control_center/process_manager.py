import subprocess
import threading


class MissionProcess:
    def __init__(self, binary_path: str):
        self.binary_path = binary_path
        self.process = None
        self.listeners = []

    def start(self):
        if self.process is not None:
            return  # already running

        self.process = subprocess.Popen(
            [self.binary_path],
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1
        )

        threading.Thread(
            target=self._read_stdout,
            daemon=True
        ).start()

    def _read_stdout(self):
        for line in self.process.stdout:
            line = line.strip()
            for callback in self.listeners:
                callback(line)

    def register_listener(self, callback):
        self.listeners.append(callback)
