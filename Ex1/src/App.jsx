/**
 * App.jsx — Exercise 0.1 & 0.2 App Assembly (Ex1)
 *
 * Wraps LabWorkspace inside <AppProvider> (Split Context).
 * Derives filteredClips and totalPages purely during render — ZERO useEffect.
 */

import { useState } from 'react';

import { AppProvider } from './context/AppProvider';
import { useAppState } from './context/useAppContext';
import { MOCK_CLIPS } from './data/mockClips';
import { HeaderBar } from './components/HeaderBar';
import { EvidenceGrid } from './components/EvidenceGrid';
import { PaginationControls } from './components/PaginationControls';

const PAGE_SIZE = 6;

/**
 * Inner workspace component. Consumes split-context state via hooks.
 */
function LabWorkspace() {
  // Fix React 8 Bug: lazy initializer, never useState() returning undefined.
  const [clips] = useState(() => MOCK_CLIPS);
  const [page, setPage] = useState(1);

  const { activeTab } = useAppState();

  // Zero-useEffect Law: derived purely during render.
  const filteredClips = clips.filter((clip) => clip.category === activeTab);
  const totalPages = Math.ceil(filteredClips.length / PAGE_SIZE) || 1;

  /**
   * Tab change handler — resets page to 1 directly in the event handler.
   */
  const handleTabChange = () => {
    setPage(1);
  };

  return (
    <div className="app-shell">
      <HeaderBar onTabChange={handleTabChange} />
      <main className="container">
        <EvidenceGrid
          clips={filteredClips}
          page={page}
          pageSize={PAGE_SIZE}
        />
        <PaginationControls
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </main>
    </div>
  );
}

/**
 * Root app component. Wraps LabWorkspace inside <AppProvider>.
 */
export function App() {
  return (
    <AppProvider>
      <LabWorkspace />
    </AppProvider>
  );
}

export default App;
