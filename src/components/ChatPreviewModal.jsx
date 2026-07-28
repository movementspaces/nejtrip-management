import React from 'react';
import { MessageCircle, Clipboard, X } from 'lucide-react';

export function ChatPreviewModal({
  isOpen,
  title,
  message,
  whatsappLink,
  onClose,
  onSend,
  loading = false,
}) {
  if (!isOpen) return null;

  // Decode message to show readable format
  const readableMessage = decodeURIComponent(message);

  const handleCopy = () => {
    navigator.clipboard.writeText(readableMessage);
    alert('Pesan disalin ke clipboard!');
  };

  const handleSend = () => {
    if (whatsappLink && onSend) {
      onSend();
    }
  };

  const renderFormattedMessage = (text) => {
    if (!text) return null;
    const lines = String(text).split('\n');
    return lines.map((line, lineIdx) => {
      const parts = [];
      let lastIdx = 0;
      const boldRegex = /\*([^*]+)\*/g;
      let match;
      while ((match = boldRegex.exec(line)) !== null) {
        if (match.index > lastIdx) {
          parts.push(line.substring(lastIdx, match.index));
        }
        parts.push(
          <strong key={`${lineIdx}-${match.index}`} style={{ fontWeight: 700, color: '#111827' }}>
            {match[1]}
          </strong>
        );
        lastIdx = boldRegex.lastIndex;
      }
      if (lastIdx < line.length) {
        parts.push(line.substring(lastIdx));
      }
      return (
        <React.Fragment key={lineIdx}>
          {parts.length > 0 ? parts : line}
          {lineIdx < lines.length - 1 && '\n'}
        </React.Fragment>
      );
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1001,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 18,
          maxWidth: 500,
          width: '90%',
          maxHeight: '90vh',
          overflow: 'auto',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: '1.5px solid #f3f4f6',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                background: '#e8f7fb',
                borderRadius: 10,
                padding: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
              }}
            >
              <MessageCircle size={24} className="text-blue-500" />
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827', margin: 0 }}>
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#f3f4f6',
              border: 0,
              borderRadius: 8,
              color: '#6b7280',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              fontSize: 18,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Message Preview */}
        <div
          style={{
            padding: '24px',
            background: '#f9fafb',
            minHeight: 200,
            borderBottom: '1.5px solid #f3f4f6',
            fontFamily: 'monospace',
            fontSize: 13,
            color: '#374151',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {renderFormattedMessage(readableMessage)}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'flex-end',
            alignItems: 'center',
            padding: '16px 24px',
            borderTop: '1.5px solid #f3f4f6',
          }}
        >
          <button
            onClick={handleCopy}
            style={{
              background: '#fff',
              border: '1.5px solid #e5e7eb',
              borderRadius: 9,
              color: '#374151',
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'all 0.2s',
            }}
            className="hover:bg-gray-50 active:scale-95"
          >
            <Clipboard size={16} />
            Salin
          </button>

          <button
            onClick={onClose}
            style={{
              background: '#fff',
              border: '1.5px solid #e5e7eb',
              borderRadius: 9,
              color: '#374151',
              padding: '10px 16px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            className="hover:bg-gray-50 active:scale-95"
          >
            <X size={16} /> Batal
          </button>

          {whatsappLink && (
            <button
              onClick={handleSend}
              disabled={loading}
              style={{
                background: 'linear-gradient(135deg,#1e9dbf,#27b5d8)',
                border: 0,
                borderRadius: 9,
                color: '#fff',
                padding: '10px 20px',
                fontSize: 14,
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                opacity: loading ? 0.6 : 1,
                transition: 'all 0.2s',
              }}
              className="hover:shadow-lg active:scale-95"
            >
              {loading ? 'Mengirim...' : 'Kirim ke WA'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
