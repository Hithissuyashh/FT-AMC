def parse_event(line: str):
    if not line.startswith("[EVENT]"):
        return None

    parts = line.replace("[EVENT]", "").strip().split()

    return {
        "type": parts[0],
        "payload": parts[1:]
    }
