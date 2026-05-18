"""
Structured logging setup shared by all NLS microservices.

Outputs
───────
  Console  — colored human-readable in development, JSON in production.
  app.log  — JSON, all levels (INFO+), rotating 10 MB × 5 backups.
  error.log — JSON, ERROR+ only, rotating 5 MB × 5 backups.

Log directory: $LOG_DIR/<service_name>/   (default: /var/log/nls/<service>)
Falls back to stdout-only if the directory cannot be created (e.g. in tests).

Every log record carries a `request_id` field set from the per-async-task
ContextVar in nls_shared.logging.context — populated by the access-log
middleware in app_factory.py.

Call configure_logging(settings) once at startup, before any other imports
emit logs.
"""

from __future__ import annotations

import json
import logging
import logging.handlers
import os
import sys
from datetime import datetime, timezone
from typing import TYPE_CHECKING

from nls_shared.logging.context import request_id_var

if TYPE_CHECKING:
    from nls_shared.config.base_settings import BaseServiceSettings

_LOG_DIR_ENV = "LOG_DIR"
_LOG_DIR_DEFAULT = "/var/log/nls"

# ── ANSI colour codes for dev console ────────────────────────────────────────
_LEVEL_COLORS: dict[str, str] = {
    "DEBUG":    "\033[36m",   # cyan
    "INFO":     "\033[32m",   # green
    "WARNING":  "\033[33m",   # yellow
    "ERROR":    "\033[31m",   # red
    "CRITICAL": "\033[35;1m", # bold magenta
}
_RESET = "\033[0m"


# ── Formatters ────────────────────────────────────────────────────────────────


class _JsonFormatter(logging.Formatter):
    """Single-line JSON log record — used for log files and production console."""

    def __init__(self, service: str, env: str) -> None:
        super().__init__()
        self._service = service
        self._env = env

    def format(self, record: logging.LogRecord) -> str:
        now = datetime.now(timezone.utc)
        entry: dict = {
            "time":       now.strftime("%Y-%m-%dT%H:%M:%S.") + f"{now.microsecond // 1000:03d}Z",
            "service":    self._service,
            "env":        self._env,
            "level":      record.levelname,
            "logger":     record.name,
            "request_id": getattr(record, "request_id", request_id_var.get("-")),
            "msg":        record.getMessage(),
        }
        if record.exc_info:
            entry["exc"] = self.formatException(record.exc_info)
        if record.stack_info:
            entry["stack"] = self.formatStack(record.stack_info)
        # Include any extra fields passed via logger.info(..., extra={...})
        for key, val in record.__dict__.items():
            if key not in entry and key not in _LOGGING_RECORD_BUILTINS:
                entry[key] = val
        return json.dumps(entry, default=str, ensure_ascii=False)


class _DevFormatter(logging.Formatter):
    """Colored, human-readable format for development console."""

    def format(self, record: logging.LogRecord) -> str:
        color = _LEVEL_COLORS.get(record.levelname, "")
        now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S")
        request_id = getattr(record, "request_id", request_id_var.get("-"))
        rid_part = f"  \033[2mrid={request_id}{_RESET}" if request_id != "-" else ""
        line = (
            f"{now}  {color}{record.levelname:<8}{_RESET}  "
            f"\033[2m{record.name}{_RESET}  {record.getMessage()}{rid_part}"
        )
        if record.exc_info:
            line += "\n" + self.formatException(record.exc_info)
        if record.stack_info:
            line += "\n" + self.formatStack(record.stack_info)
        return line


# Fields already in the JSON entry — skip them in the extra-fields loop
_LOGGING_RECORD_BUILTINS = frozenset({
    "name", "msg", "args", "levelname", "levelno", "pathname", "filename",
    "module", "exc_info", "exc_text", "stack_info", "lineno", "funcName",
    "created", "msecs", "relativeCreated", "thread", "threadName",
    "processName", "process", "message", "taskName",
    # our injected keys
    "request_id",
    # internal
    "time", "service", "env", "level", "logger",
})


# ── Context filter ────────────────────────────────────────────────────────────


class _RequestContextFilter(logging.Filter):
    """Injects request_id from ContextVar into every LogRecord."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.request_id = request_id_var.get("-")  # type: ignore[attr-defined]
        return True


# ── Public entry point ────────────────────────────────────────────────────────


def configure_logging(settings: "BaseServiceSettings") -> None:
    """
    Configures the root logger with console + rotating file handlers.

    Parameters
    ----------
    settings : BaseServiceSettings
        Uses service_name, environment, and debug.
    """
    service = settings.service_name
    env = settings.environment
    debug = settings.debug

    json_fmt = _JsonFormatter(service=service, env=env)
    dev_fmt = _DevFormatter()
    ctx_filter = _RequestContextFilter()

    root = logging.getLogger()
    root.setLevel(logging.DEBUG if debug else logging.INFO)
    root.handlers.clear()

    # ── Console handler ───────────────────────────────────────────────────────
    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(json_fmt if env == "production" else dev_fmt)
    console.setLevel(logging.DEBUG if debug else logging.INFO)
    console.addFilter(ctx_filter)
    root.addHandler(console)

    # ── File handlers ─────────────────────────────────────────────────────────
    log_base = os.environ.get(_LOG_DIR_ENV, _LOG_DIR_DEFAULT)
    svc_log_dir = os.path.join(log_base, service)
    try:
        os.makedirs(svc_log_dir, exist_ok=True)
        _add_file_handlers(root, svc_log_dir, json_fmt, ctx_filter, debug)
        log_dir_status = svc_log_dir
    except OSError as exc:
        # Not fatal — log to console only (common in test environments)
        logging.getLogger(__name__).warning(
            "Cannot create log directory %s (%s) — file logging disabled.",
            svc_log_dir, exc,
        )
        log_dir_status = "stdout-only"

    # ── Third-party library noise control ────────────────────────────────────
    _quiet_level = logging.DEBUG if debug else logging.WARNING
    for lib in ("uvicorn.access", "sqlalchemy.engine", "aio_pika", "aiormq", "httpx"):
        logging.getLogger(lib).setLevel(_quiet_level)

    logging.getLogger(__name__).info(
        "Logging configured [service=%s env=%s debug=%s log_dir=%s]",
        service, env, debug, log_dir_status,
    )


def _add_file_handlers(
    root: logging.Logger,
    svc_log_dir: str,
    fmt: logging.Formatter,
    ctx_filter: logging.Filter,
    debug: bool,
) -> None:
    """Attach rotating file handlers for all levels and errors-only."""
    # app.log — INFO+ (or DEBUG if debug=True), 10 MB × 5 backups
    app_handler = logging.handlers.RotatingFileHandler(
        os.path.join(svc_log_dir, "app.log"),
        maxBytes=10 * 1024 * 1024,
        backupCount=5,
        encoding="utf-8",
    )
    app_handler.setFormatter(fmt)
    app_handler.setLevel(logging.DEBUG if debug else logging.INFO)
    app_handler.addFilter(ctx_filter)
    root.addHandler(app_handler)

    # error.log — ERROR+ only, 5 MB × 5 backups
    err_handler = logging.handlers.RotatingFileHandler(
        os.path.join(svc_log_dir, "error.log"),
        maxBytes=5 * 1024 * 1024,
        backupCount=5,
        encoding="utf-8",
    )
    err_handler.setFormatter(fmt)
    err_handler.setLevel(logging.ERROR)
    err_handler.addFilter(ctx_filter)
    root.addHandler(err_handler)
