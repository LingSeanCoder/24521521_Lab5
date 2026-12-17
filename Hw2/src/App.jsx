import { useState, useCallback, useMemo } from 'react';
import { EVIDENCE_TELEMETRY, BAN_TIMELINE_RECORDS, INITIAL_CHAT_MESSAGES } from './data/evidenceData.js';
import { useWebMcpCopilot } from './hooks/useWebMcpCopilot.js';
import EvidencePanel from './components/EvidencePanel.jsx';
import ChatCopilotPanel from './components/ChatCopilotPanel.jsx';
import AgentInspectorPanel from './components/AgentInspectorPanel.jsx';
import AppealConsentDialog from './components/AppealConsentDialog.jsx';
import { FileText, Shield, Bot, ExternalLink } from 'lucide-react';

/**
 * Main App: wires dual-interface WebMCP copilot with HITL consent adapter.
 */
export default function App() {
  // Chat state
  const [messages, setMessages] = useState(INITIAL_CHAT_MESSAGES);
  const [committedDrafts, setCommittedDrafts] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [pendingConsent, setPendingConsent] = useState(null);

  // HITL consent adapter: returns Promise<boolean> resolved only by the dialog
  const requestHumanConsent = useCallback((request) => {
    return new Promise((resolve) => {
      setPendingConsent({ request, resolve });
    });
  }, []);

  const handleApprove = useCallback(() => {
    if (pendingConsent) {
      pendingConsent.resolve(true);
      setPendingConsent(null);
    }
  }, [pendingConsent]);

  const handleReject = useCallback(() => {
    if (pendingConsent) {
      pendingConsent.resolve(false);
      setPendingConsent(null);
    }
  }, [pendingConsent]);

  // Commit a drafted appeal (called by draftCommunityAppeal tool after consent)
  const onCommitDraft = useCallback((draft) => {
    setCommittedDrafts((prev) => [...prev, draft]);
  }, []);

  // Audit log sink (called by all tools)
  const onAuditLog = useCallback((entry) => {
    setAuditLog((prev) => [...prev, entry]);
  }, []);

  // Post message from chat composer
  const onPostMessage = useCallback((msg) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  // Dry-run executor for Agent Inspector sandbox
  const onDryRun = useCallback(async (toolName, input) => {
    // Import tool factories dynamically to avoid circular deps
    const { createQueryEvidenceTelemetryTool } = await import('./tools/queryEvidenceTelemetry.js');
    const { createCompareBanTimelineTool } = await import('./tools/compareBanTimeline.js');
    const { createDraftCommunityAppealTool } = await import('./tools/draftCommunityAppeal.js');

    if (toolName === 'queryEvidenceTelemetry') {
      const tool = createQueryEvidenceTelemetryTool({ getTelemetryRecords: () => EVIDENCE_TELEMETRY });
      return tool.execute(input);
    }
    if (toolName === 'compareBanTimeline') {
      const tool = createCompareBanTimelineTool({ getTimelineRecords: () => BAN_TIMELINE_RECORDS });
      return tool.execute(input);
    }
    if (toolName === 'draftCommunityAppeal') {
      const tool = createDraftCommunityAppealTool({
        getClient: () => ({ requestUserInteraction: requestHumanConsent }),
        onCommitDraft,
        onAuditLog,
      });
      return tool.execute(input);
    }
    throw new Error(`Unknown tool: ${toolName}`);
  }, [requestHumanConsent, onCommitDraft, onAuditLog]);

  // WebMCP hook — registers tools when navigator.modelContext exists
  const { isWebMcpSupported, registeredTools, toolDefinitions } = useWebMcpCopilot({
    telemetryRecords: EVIDENCE_TELEMETRY,
    timelineRecords: BAN_TIMELINE_RECORDS,
    onCommitDraft,
    onAuditLog,
    getClient: () => navigator.modelContext, // real browser WebMCP client
  });

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">H2</span>
          <div className="brand-text">
            <span className="brand-title">Agentic WebMCP Evidence & Chat Copilot</span>
            <span className="brand-sub">Homework 2 · UIT S3T Lab 5</span>
          </div>
        </div>

        <div className="header-spacer" />

        <nav className="discovery-links" aria-label="Agent discovery">
          <a href="/llms.txt" target="_blank" rel="noopener" className="discovery-link" title="View llms.txt">
            <FileText size={14} /> llms.txt
          </a>
          <a href="/robots.txt" target="_blank" rel="noopener" className="discovery-link" title="View robots.txt">
            <Bot size={14} /> robots.txt
          </a>
        </nav>

        <div
          className="status-pill"
          data-status={isWebMcpSupported ? 'active' : 'standby'}
          role="status"
          aria-live="polite"
        >
          <span className="status-dot" aria-hidden="true" />
          {isWebMcpSupported ? 'WebMCP Active' : 'Standby / Fallback Guarded'}
        </div>
      </header>

      <main className="dual-workspace">
        {/* Left: Evidence + Chat */}
        <div style={{display: 'flex', flexDirection: 'column', gap: '16px', minHeight: 0}}>
          <EvidencePanel />
          <ChatCopilotPanel
            messages={messages}
            committedDrafts={committedDrafts}
            onPostMessage={onPostMessage}
          />
        </div>

        {/* Right: Agent Inspector */}
        <AgentInspectorPanel
          isWebMcpSupported={isWebMcpSupported}
          registeredTools={registeredTools}
          toolDefinitions={toolDefinitions}
          auditLog={auditLog}
          onDryRun={onDryRun}
        />
      </main>

      {/* HITL Consent Dialog */}
      <AppealConsentDialog
        pendingRequest={pendingConsent?.request ?? null}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
