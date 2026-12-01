import React, { useState, useRef, useEffect } from 'react';
import { transcribeAudio } from '../services/api';

const COLORS = {
  idle: '#8b5cf6',
  recording: '#ef4444',
  processing: '#f59e0b',
};

export default function VoiceRecorder({ onTranscription, disabled }) {
  const [status, setStatus] = useState('idle'); // idle | recording | processing
  const [error, setError] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        setStatus('processing');
        try {
          const res = await transcribeAudio(blob);
          onTranscription(res.data.transcription);
        } catch (err) {
          setError('Transcription failed. Check if backend is running and try again.');
        } finally {
          setStatus('idle');
        }
      };

      mediaRecorder.start();
      setStatus('recording');
    } catch (err) {
      setError('Microphone access denied. Please allow microphone permissions.');
      setStatus('idle');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && status === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const toggleRecording = () => {
    if (status === 'idle') startRecording();
    else if (status === 'recording') stopRecording();
  };

  const getLabel = () => {
    if (status === 'recording') return 'Stop Recording';
    if (status === 'processing') return 'Processing…';
    return 'Start Voice Input';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
      <button
        onClick={toggleRecording}
        disabled={disabled || status === 'processing'}
        style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          border: 'none',
          background: COLORS[status],
          color: '#fff',
          cursor: disabled || status === 'processing' ? 'not-allowed' : 'pointer',
          fontSize: 32,
          boxShadow: status === 'recording'
            ? '0 0 0 8px rgba(239,68,68,0.3), 0 0 0 16px rgba(239,68,68,0.1)'
            : '0 4px 20px rgba(139,92,246,0.4)',
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: status === 'recording' ? 'pulse 1.5s infinite' : 'none',
        }}
        title={getLabel()}
      >
        {status === 'recording' ? '⏹' : status === 'processing' ? '⌛' : '🎤'}
      </button>
      <span style={{ fontSize: 13, color: COLORS[status], fontWeight: 500 }}>{getLabel()}</span>
      {error && (
        <div style={{
          background: 'rgba(239,68,68,0.15)',
          border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: 8,
          padding: '8px 14px',
          fontSize: 13,
          color: '#fca5a5',
          maxWidth: 320,
          textAlign: 'center',
        }}>
          {error}
        </div>
      )}
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(239,68,68,0.5), 0 0 0 8px rgba(239,68,68,0.2); }
          70% { box-shadow: 0 0 0 10px rgba(239,68,68,0), 0 0 0 20px rgba(239,68,68,0); }
          100% { box-shadow: 0 0 0 0 rgba(239,68,68,0), 0 0 0 0 rgba(239,68,68,0); }
        }
      `}</style>
    </div>
  );
}
