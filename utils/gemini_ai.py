"""Backward-compatible Gemini helper delegating to CuraSense Clinical AI."""
from utils.clinical_ai import ask_clinical_ai


def ask_gemini(prompt: str) -> str:
    return ask_clinical_ai(prompt)
