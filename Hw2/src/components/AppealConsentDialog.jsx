import { useEffect, useRef } from 'react';

/**
 * Native HTML5 <dialog> for Human-in-the-Loop consent gate.
 * Controlled via dialogRef (showModal/close). Escape key triggers onReject.
 */
export default function AppealConsentDialog({ pendingRequest, onApprove, onReject }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pendingRequest) {
      dialog.showModal();
    } else {
      dialog.close();
    }

    const handleCancel = (e) => {
      if (e.cancelable) {
        e.preventDefault();
        onReject();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [pendingRequest, onReject]);

  const handleApprove = () => {
    onApprove();
  };

  const handleReject = () => {
    onReject();
  };

  if (!pendingRequest) return null;

  const { title, prompt, payloadPreview } = pendingRequest;

  return (
    <dialog ref={dialogRef} className="consent-dialog" role="alertdialog" aria-modal="true" aria-labelledby="consent-title">
      <div className="consent-dialog-header">
        <h2 id="consent-title" className="consent-dialog-title">{title}</h2>
      </div>
      <div className="consent-dialog-body">
        <p className="consent-prompt">{prompt}</p>
        <pre className="consent-payload">{JSON.stringify(payloadPreview, null, 2)}</pre>
      </div>
      <div className="consent-dialog-footer">
        <button type="button" className="btn-secondary" onClick={handleReject} autoFocus>
          Cancel / Deny
        </button>
        <button type="button" className="btn-primary" onClick={handleApprove}>
          Approve & Commit
        </button>
      </div>
    </dialog>
  );
}
