import { useEffect, useCallback } from 'react';
import { X, ChevronRight } from 'lucide-react';

/**
 * Room Drawer — Adaptive via CSS @container (600px).
 * Props: { rooms, activeRoomId, isOpen, onClose, onSelectRoom }
 */
export default function RoomDrawer({ rooms, activeRoomId, isOpen, onClose, onSelectRoom }) {
  // Close on Escape key
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  return (
    <>
      <div
        className="drawer-backdrop"
        data-visible={isOpen}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        id="room-drawer-panel"
        className="room-drawer"
        data-open={isOpen}
        aria-label="Chat rooms"
        role="navigation"
      >
        <header className="drawer-header">
          <span className="drawer-title">Rooms</span>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close rooms drawer"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <nav className="drawer-list" role="list">
          {rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              className="drawer-item"
              aria-current={room.id === activeRoomId ? 'page' : undefined}
              onClick={() => {
                onSelectRoom(room.id);
                onClose();
              }}
            >
              {room.name}
              <span className="drawer-item-subtitle">{room.subtitle}</span>
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}
