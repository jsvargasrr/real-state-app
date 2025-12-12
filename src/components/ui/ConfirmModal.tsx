'use client';

import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'success' | 'error' | 'warning';
  title: string;
  message: string;
}

export function ConfirmModal({ isOpen, onClose, type, title, message }: ConfirmModalProps) {
  if (!isOpen) return null;

  const icons = {
    success: <CheckCircle style={{ width: '48px', height: '48px', color: '#10b981' }} />,
    error: <XCircle style={{ width: '48px', height: '48px', color: '#ef4444' }} />,
    warning: <AlertCircle style={{ width: '48px', height: '48px', color: '#f59e0b' }} />,
  };

  const colors = {
    success: { bg: '#ecfdf5', border: '#10b981' },
    error: { bg: '#fef2f2', border: '#ef4444' },
    warning: { bg: '#fffbeb', border: '#f59e0b' },
  };

  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        zIndex: 50,
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div 
        style={{ 
          backgroundColor: 'white', 
          borderRadius: '16px', 
          padding: '32px', 
          maxWidth: '400px', 
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{ 
            position: 'absolute', 
            top: '16px', 
            right: '16px', 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer',
            color: '#9ca3af'
          }}
        >
          <X style={{ width: '20px', height: '20px' }} />
        </button>

        <div style={{ 
          width: '80px', 
          height: '80px', 
          backgroundColor: colors[type].bg, 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          margin: '0 auto 20px'
        }}>
          {icons[type]}
        </div>

        <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#1a1a1a', marginBottom: '8px' }}>
          {title}
        </h3>
        <p style={{ color: '#6b7280', marginBottom: '24px', lineHeight: 1.5 }}>
          {message}
        </p>

        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '12px 24px',
            backgroundColor: '#FF385C',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}
