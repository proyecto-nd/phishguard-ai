"""
Servicio de configuración del motor de IA.

Lee y actualiza el modelo y la API key de Gemini. Los cambios se aplican
inmediatamente al objeto `settings` en memoria (el motor lo lee en cada
llamada) y se persisten en backend/.env para sobrevivir reinicios.
"""
import re

from app.core.config import _ENV_FILE, settings

_PLACEHOLDER = "CHANGE_ME"


def _mask(key: str) -> str:
    if not key or key == _PLACEHOLDER:
        return ""
    if len(key) <= 8:
        return "•" * len(key)
    return key[:4] + "•" * 8 + key[-4:]


def get_ai_config() -> dict:
    key = settings.gemini_api_key or ""
    is_set = bool(key) and key != _PLACEHOLDER
    return {
        "model": settings.ai_model,
        "api_key_masked": _mask(key),
        "api_key_set": is_set,
    }


def update_ai_config(*, model: str | None, api_key: str | None) -> dict:
    updates: dict[str, str] = {}

    if model and model.strip():
        settings.ai_model = model.strip()
        updates["AI_MODEL"] = settings.ai_model

    if api_key and api_key.strip():
        settings.gemini_api_key = api_key.strip()
        updates["GEMINI_API_KEY"] = settings.gemini_api_key

    if updates:
        _persist_env(updates)

    return get_ai_config()


def _persist_env(updates: dict[str, str]) -> None:
    """Reescribe in-place las claves indicadas en backend/.env, conservando
    el resto del archivo (comentarios y otras variables)."""
    path = _ENV_FILE
    if not path.exists():
        return

    lines = path.read_text(encoding="utf-8").splitlines()
    remaining = dict(updates)
    out: list[str] = []

    for line in lines:
        m = re.match(r"^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=", line)
        if m and m.group(1) in remaining:
            key = m.group(1)
            out.append(f"{key}={remaining.pop(key)}")
        else:
            out.append(line)

    for key, val in remaining.items():
        out.append(f"{key}={val}")

    path.write_text("\n".join(out) + "\n", encoding="utf-8")
