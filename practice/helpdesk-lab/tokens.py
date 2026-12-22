"""A tiny JWT issuer and verifier, written by hand so you can see what a library does for you.

Real services use a maintained library (for example PyJWT) with explicit settings. This one has planted bugs.
"""
import base64
import hashlib
import hmac
import json
import time

ISSUER = "helpdesk-lab"
AUDIENCE = "helpdesk-api"
LIFETIME = 900  # seconds


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _unb64(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _sign(message: str, key: str) -> str:
    return _b64(hmac.new(key.encode(), message.encode(), hashlib.sha256).digest())


def issue(user: str, key: str, now=None) -> str:
    now = int(now if now is not None else time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    claims = {"iss": ISSUER, "aud": AUDIENCE, "sub": user, "iat": now, "exp": now + LIFETIME}
    message = _b64(json.dumps(header).encode()) + "." + _b64(json.dumps(claims).encode())
    return message + "." + _sign(message, key)


def verify(token: str, key: str):
    """Return the claims of a valid token, or None."""
    try:
        head, body, signature = token.split(".")
        header = json.loads(_unb64(head))
        claims = json.loads(_unb64(body))
    except ValueError:
        return None
    # PLANTED (Lesson 6.2): the token's own header chooses the algorithm, and "none" is accepted
    if header.get("alg") != "none":
        if not hmac.compare_digest(signature.encode(), _sign(head + "." + body, key).encode()):
            return None
    # PLANTED (Lesson 6.2): exp, iss and aud are never checked
    return claims
