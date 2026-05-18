"""
Request-scoped context variables for logging correlation.

request_id_var holds the X-Request-ID for the current async task.
Set it in the access-log middleware; all loggers pick it up via
_RequestContextFilter in setup.py.
"""

from contextvars import ContextVar

request_id_var: ContextVar[str] = ContextVar("request_id", default="-")
