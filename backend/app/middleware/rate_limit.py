"""
Rate limiting global con SlowAPI (wrapper de limits sobre FastAPI).

El limiter se instancia aquí y se importa en main.py para añadirlo al
estado de la app y registrar el handler de 429. Los endpoints lo usan
con el decorador @limiter.limit("N/period").
"""
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address, default_limits=["200/minute"])
