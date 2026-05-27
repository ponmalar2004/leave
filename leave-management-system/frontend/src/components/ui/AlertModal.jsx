import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import './AlertModal.css';

export default function AlertModal({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="alert-modal-overlay" onClick={onClose}>
      <div className={`alert-modal alert-${type}`} onClick={(e) => e.stopPropagation()}>
        <button className="alert-close-btn" onClick={onClose}>
          <X size={16} />
        </button>
        <div className="alert-content">
          {type === 'success' ? (
            <CheckCircle size={24} className="alert-icon success" />
          ) : (
            <XCircle size={24} className="alert-icon error" />
          )}
          <span className="alert-message">{message}</span>
        </div>
      </div>
    </div>
  );
}