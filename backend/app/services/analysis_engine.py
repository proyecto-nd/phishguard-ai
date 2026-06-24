import json
import re
import time
from dataclasses import dataclass

from google import genai
from google.genai import types

from app.core.config import settings

_MAX_RETRIES = 2
_RETRY_DELAY  = 15  # segundos entre reintentos por rate-limit


@dataclass
class AnalysisResult:
    nivel_riesgo: str
    porcentaje: int
    indicadores: list[str]
    descripcion: str
    recomendacion: str


_SYSTEM_PROMPT = """\
Eres un experto en ciberseguridad especializado en detección de correos de phishing.
Analiza el correo electrónico proporcionado y devuelve ÚNICAMENTE un objeto JSON con exactamente estos campos:

{
  "nivel_riesgo": "alto" | "medio" | "bajo",
  "porcentaje": <entero 0-100 que indica la probabilidad de phishing>,
  "descripcion": "<frase corta de máximo 10 palabras que describe el nivel de riesgo>",
  "indicadores": [<lista de strings describiendo los indicadores de phishing encontrados, en español>],
  "recomendacion": "<acción concreta recomendada al usuario, en español>"
}

Criterios de nivel:
- "alto"  (porcentaje >= 75): múltiples señales claras de phishing.
- "medio" (40 <= porcentaje < 75): algunas características sospechosas.
- "bajo"  (porcentaje < 40): sin indicadores significativos de phishing.

Señales comunes a detectar:
- Dominio del remitente sospechoso (cuenta gratuita para una entidad oficial)
- Urgencia o amenaza artificial para provocar acción inmediata
- URLs o enlaces sospechosos o acortados
- Solicitud de datos sensibles (contraseña, tarjeta, cuenta bancaria)
- Suplantación de marca, empresa u organismo conocido
- Gramática, ortografía o redacción irregular
- Promesas de premios, sorteos o recompensas improbables

Responde ÚNICAMENTE con el JSON. Sin texto adicional, sin bloques de código Markdown.\
"""

_USER_PROMPT_TEMPLATE = """\
Analiza este correo:

REMITENTE: {remitente}
ASUNTO: {asunto}
CONTENIDO:
{contenido}\
"""


def _make_client() -> genai.Client:
    return genai.Client(api_key=settings.gemini_api_key)


class AnalysisEngine:
    def analyze(self, remitente: str, asunto: str, contenido: str) -> AnalysisResult:
        prompt = _USER_PROMPT_TEMPLATE.format(
            remitente=remitente,
            asunto=asunto,
            contenido=contenido[:6000],
        )

        config = types.GenerateContentConfig(
            system_instruction=_SYSTEM_PROMPT,
            temperature=0,
            max_output_tokens=1024,
            response_mime_type="application/json",
            # gemini-2.5-* razona ("thinking") por defecto y ese razonamiento
            # consume max_output_tokens, dejando el JSON truncado (MAX_TOKENS).
            # Lo desactivamos: queremos solo la clasificación JSON, sin reasoning.
            thinking_config=types.ThinkingConfig(thinking_budget=0),
        )

        client = _make_client()

        for attempt in range(_MAX_RETRIES):
            try:
                response = client.models.generate_content(
                    model=settings.ai_model,
                    contents=prompt,
                    config=config,
                )
            except Exception as exc:
                err = str(exc).lower()
                if "quota" in err or "429" in err or "resource_exhausted" in err:
                    if attempt < _MAX_RETRIES - 1:
                        time.sleep(_RETRY_DELAY)
                        continue
                    raise RuntimeError(
                        f"La API de Gemini rechazó la solicitud por cuota (429) para el modelo "
                        f"'{settings.ai_model}'. Si la cuota gratuita de ese modelo es 0, cambie "
                        "AI_MODEL a 'gemini-2.5-flash' en backend/.env, o habilite facturación / "
                        "use una nueva API Key. Detalle: " + str(exc)[:200]
                    )
                if "timeout" in err:
                    raise TimeoutError(
                        f"El motor de IA no respondió a tiempo."
                    )
                raise RuntimeError(f"Error al contactar el motor de IA: {exc}")

            if not response.candidates:
                raise ValueError("El motor de IA no devolvió respuesta (posible bloqueo de seguridad).")

            try:
                raw = response.text
            except Exception:
                raise ValueError("El motor de IA devolvió una respuesta en formato inesperado.")

            return _parse_response(raw)

        raise RuntimeError("El motor de IA no pudo procesar la solicitud tras varios intentos.")


def _parse_response(raw: str) -> AnalysisResult:
    cleaned = re.sub(r"```(?:json)?", "", raw).strip()
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if not match:
        raise ValueError("El motor de IA no devolvió un JSON válido.")
    try:
        data = json.loads(match.group())
    except json.JSONDecodeError:
        raise ValueError("El motor de IA devolvió JSON malformado.")

    nivel = str(data.get("nivel_riesgo", "")).lower()
    if nivel not in ("alto", "medio", "bajo"):
        nivel = "bajo"

    porcentaje = max(0, min(100, int(data.get("porcentaje", 0))))

    indicadores = data.get("indicadores", [])
    if not isinstance(indicadores, list):
        indicadores = []

    _desc = {
        "alto": "Correo de phishing altamente probable",
        "medio": "Correo sospechoso, proceda con precaución",
        "bajo": "Sin indicadores de phishing detectados",
    }

    return AnalysisResult(
        nivel_riesgo=nivel,
        porcentaje=porcentaje,
        indicadores=[str(i) for i in indicadores if i],
        descripcion=str(data.get("descripcion", "")) or _desc.get(nivel, ""),
        recomendacion=str(data.get("recomendacion", "Sin recomendación disponible.")),
    )


def get_analysis_engine() -> AnalysisEngine:
    return AnalysisEngine()
