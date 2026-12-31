"""Generate local Docker Compose secrets once, without overwriting existing ones."""
import os
import secrets

with os.fdopen(os.open(".env", os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "w") as f:
    for key in ["SECRET_KEY", "PGPASSWORD"]:
        f.write(f"{key}={secrets.token_hex(40)}\n")
