import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Custom hook for browser Speech Synthesis (text-to-speech).
 * Converts AI responses to spoken audio.
 */
export function useSpeechSynthesis(options = {}) {
  const {
    lang = 'en-US',
    rate = 1.0,
    pitch = 1.0,
    volume = 1.0,
    onEnd = null,
    onError = null,
  } = options;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [error, setError] = useState(null);
  const utteranceRef = useRef(null);

  // Check support and load voices
  useEffect(() => {
    const synth = window.speechSynthesis;
    setIsSupported(!!synth);

    if (synth) {
      const loadVoices = () => {
        const availableVoices = synth.getVoices();
        setVoices(availableVoices);

        // Auto-select best English voice
        if (!selectedVoice && availableVoices.length > 0) {
          const englishVoice = availableVoices.find(v =>
            v.lang.startsWith('en') && v.name.includes('Google')
          ) || availableVoices.find(v =>
            v.lang.startsWith('en')
          ) || availableVoices[0];
          setSelectedVoice(englishVoice);
        }
      };

      loadVoices();
      synth.onvoiceschanged = loadVoices;
    }

    return () => {
      if (synth) synth.cancel();
    };
  }, []);

  const speak = useCallback((text) => {
    const synth = window.speechSynthesis;
    if (!synth || !text) return;

    // Cancel any ongoing speech
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance;

    // Configure
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
      setError(null);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      onEnd?.();
    };

    utterance.onerror = (event) => {
      if (event.error !== 'canceled') {
        setError(`Speech error: ${event.error}`);
        onError?.(event.error);
      }
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onpause = () => setIsPaused(true);
    utterance.onresume = () => setIsPaused(false);

    synth.speak(utterance);
  }, [lang, rate, pitch, volume, selectedVoice, onEnd, onError]);

  const stop = useCallback(() => {
    const synth = window.speechSynthesis;
    if (synth) {
      synth.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }, []);

  const pause = useCallback(() => {
    const synth = window.speechSynthesis;
    if (synth && isSpeaking) {
      synth.pause();
      setIsPaused(true);
    }
  }, [isSpeaking]);

  const resume = useCallback(() => {
    const synth = window.speechSynthesis;
    if (synth && isPaused) {
      synth.resume();
      setIsPaused(false);
    }
  }, [isPaused]);

  const toggle = useCallback((text) => {
    if (isSpeaking) {
      stop();
    } else {
      speak(text);
    }
  }, [isSpeaking, speak, stop]);

  const setVoice = useCallback((voice) => {
    setSelectedVoice(voice);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const synth = window.speechSynthesis;
      if (synth) synth.cancel();
    };
  }, []);

  return {
    isSpeaking,
    isPaused,
    isSupported,
    voices,
    selectedVoice,
    error,
    speak,
    stop,
    pause,
    resume,
    toggle,
    setVoice,
  };
}
