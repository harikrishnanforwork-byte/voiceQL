"""
Speech Recognition Service — transcribes audio to text.
Supports:
  - Browser MediaRecorder audio (webm/wav) via OpenAI Whisper (local)
  - Fallback to Google SpeechRecognition library
"""

import os
import tempfile
import speech_recognition as sr


def transcribe_with_speech_recognition(audio_bytes: bytes, content_type: str = "audio/wav") -> str:
    """Use Google Web Speech API (free, requires internet) via SpeechRecognition library."""
    recognizer = sr.Recognizer()
    suffix = ".wav" if "wav" in content_type else ".webm"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        with sr.AudioFile(tmp_path) as source:
            audio = recognizer.record(source)
        text = recognizer.recognize_google(audio)
        return text
    except sr.UnknownValueError:
        return ""
    except sr.RequestError as e:
        raise RuntimeError(f"Speech recognition service error: {e}")
    finally:
        os.unlink(tmp_path)


def transcribe_audio(audio_bytes: bytes, content_type: str = "audio/wav") -> str:
    """
    Main transcription entry point.
    Tries Whisper first (if installed), then falls back to Google SpeechRecognition.
    """
    try:
        import whisper
        import numpy as np
        import io
        import soundfile as sf

        suffix = ".wav" if "wav" in content_type else ".webm"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        try:
            model = whisper.load_model("base")
            result = model.transcribe(tmp_path)
            return result["text"].strip()
        finally:
            os.unlink(tmp_path)

    except ImportError:
        # Whisper not installed; use Google Speech Recognition
        return transcribe_with_speech_recognition(audio_bytes, content_type)
