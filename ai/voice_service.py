"""
voice_service.py - Voice Transcription Service.

Supports:
1. Groq Whisper (FREE, fast) - Primary
2. OpenAI Whisper - Fallback
3. Local Whisper - Offline fallback
"""

import os
import tempfile
from pathlib import Path
from typing import Optional


class VoiceTranscriptionService:
    """Multi-provider voice transcription service."""

    def __init__(self):
        self._provider = None
        self._client = None

    def _detect_provider(self) -> str:
        """Detect available transcription provider."""
        if os.getenv("GROQ_API_KEY"):
            return "groq"
        elif os.getenv("OPENAI_API_KEY"):
            return "openai"
        return "none"

    async def transcribe(self, audio_bytes: bytes, filename: str = "audio.wav") -> Optional[str]:
        """
        Transcribe audio bytes to text.

        Args:
            audio_bytes: Raw audio data
            filename: Original filename (for content type detection)

        Returns:
            Transcribed text or None
        """
        provider = self._detect_provider()

        if provider == "groq":
            return await self._transcribe_groq(audio_bytes, filename)
        elif provider == "openai":
            return await self._transcribe_openai(audio_bytes, filename)
        else:
            return await self._transcribe_fallback(audio_bytes, filename)

    async def _transcribe_groq(self, audio_bytes: bytes, filename: str) -> Optional[str]:
        """Transcribe using Groq Whisper API (FREE, fastest)."""
        try:
            import httpx

            # Determine content type
            content_type = "audio/wav"
            if filename.endswith(".mp3"):
                content_type = "audio/mpeg"
            elif filename.endswith(".ogg"):
                content_type = "audio/ogg"
            elif filename.endswith(".m4a"):
                content_type = "audio/mp4"
            elif filename.endswith(".webm"):
                content_type = "audio/webm"

            async with httpx.AsyncClient(timeout=30) as client:
                files = {
                    "file": (filename, audio_bytes, content_type)
                }
                data = {
                    "model": "whisper-large-v3-turbo",
                    "language": "en",
                    "response_format": "json",
                }

                resp = await client.post(
                    "https://api.groq.com/openai/v1/audio/transcriptions",
                    headers={
                        "Authorization": f"Bearer {os.getenv('GROQ_API_KEY')}",
                    },
                    files=files,
                    data=data,
                    timeout=30,
                )

                if resp.status_code == 200:
                    result = resp.json()
                    text = result.get("text", "").strip()
                    print(f"[Voice] Groq transcription: {text[:100]}...")
                    return text
                else:
                    print(f"[Voice] Groq error: {resp.status_code} - {resp.text}")
                    return None

        except Exception as e:
            print(f"[Voice] Groq transcription failed: {e}")
            return None

    async def _transcribe_openai(self, audio_bytes: bytes, filename: str) -> Optional[str]:
        """Transcribe using OpenAI Whisper API."""
        try:
            import httpx

            async with httpx.AsyncClient(timeout=30) as client:
                files = {
                    "file": (filename, audio_bytes, "audio/wav")
                }
                data = {
                    "model": "whisper-1",
                    "language": "en",
                }

                resp = await client.post(
                    "https://api.openai.com/v1/audio/transcriptions",
                    headers={
                        "Authorization": f"Bearer {os.getenv('OPENAI_API_KEY')}",
                    },
                    files=files,
                    data=data,
                    timeout=30,
                )

                if resp.status_code == 200:
                    result = resp.json()
                    text = result.get("text", "").strip()
                    print(f"[Voice] OpenAI transcription: {text[:100]}...")
                    return text
                else:
                    print(f"[Voice] OpenAI error: {resp.status_code}")
                    return None

        except Exception as e:
            print(f"[Voice] OpenAI transcription failed: {e}")
            return None

    async def _transcribe_fallback(self, audio_bytes: bytes, filename: str) -> Optional[str]:
        """
        Fallback transcription using local Whisper if available.
        Returns None if no provider is configured.
        """
        try:
            # Try local whisper
            import whisper
            import numpy as np
            import io
            import wave

            # Save to temp file
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(audio_bytes)
                tmp_path = tmp.name

            try:
                model = whisper.load_model("base")
                result = model.transcribe(tmp_path)
                text = result.get("text", "").strip()
                print(f"[Voice] Local whisper transcription: {text[:100]}...")
                return text
            finally:
                os.unlink(tmp_path)

        except ImportError:
            print("[Voice] No transcription provider available. Set GROQ_API_KEY or OPENAI_API_KEY.")
            return None
        except Exception as e:
            print(f"[Voice] Local whisper failed: {e}")
            return None

    def get_provider_info(self) -> dict:
        """Get information about available providers."""
        return {
            "primary": self._detect_provider(),
            "groq_available": bool(os.getenv("GROQ_API_KEY")),
            "openai_available": bool(os.getenv("OPENAI_API_KEY")),
            "local_whisper": self._check_local_whisper(),
        }

    def _check_local_whisper(self) -> bool:
        """Check if local whisper is installed."""
        try:
            import whisper
            return True
        except ImportError:
            return False


# Singleton
voice_service = VoiceTranscriptionService()
