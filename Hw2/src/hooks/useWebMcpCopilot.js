import { useEffect, useRef, useMemo } from 'react';
import { createQueryEvidenceTelemetryTool } from '../tools/queryEvidenceTelemetry.js';
import { createCompareBanTimelineTool } from '../tools/compareBanTimeline.js';
import { createDraftCommunityAppealTool } from '../tools/draftCommunityAppeal.js';

/**
 * Hook to register and unregister the 3 WebMCP tools with strict lifecycle management.
 * Feature-guarded: only registers when `navigator.modelContext` exists.
 * Tool definitions are always created (for Inspector UI) but only registered when supported.
 * Uses refs for latest data/callbacks so the effect never re-registers spuriously.
 */
export function useWebMcpCopilot({ telemetryRecords, timelineRecords, onCommitDraft, onAuditLog, getClient }) {
  const telemetryRef = useRef(telemetryRecords);
  const timelineRef = useRef(timelineRecords);
  const onCommitDraftRef = useRef(onCommitDraft);
  const onAuditLogRef = useRef(onAuditLog);
  const getClientRef = useRef(getClient);

  telemetryRef.current = telemetryRecords;
  timelineRef.current = timelineRecords;
  onCommitDraftRef.current = onCommitDraft;
  onAuditLogRef.current = onAuditLog;
  getClientRef.current = getClient;

  const isSupported = typeof navigator !== 'undefined' && 'modelContext' in navigator;

  // Tool definitions are ALWAYS created for the Inspector UI (fallback mode too)
  const toolDefinitions = useMemo(() => [
    createQueryEvidenceTelemetryTool({ getTelemetryRecords: () => telemetryRef.current }),
    createCompareBanTimelineTool({ getTimelineRecords: () => timelineRef.current }),
    createDraftCommunityAppealTool({
      getClient: getClientRef.current ?? (() => (typeof navigator !== 'undefined' ? navigator.modelContext : undefined)),
      onCommitDraft: (draft) => onCommitDraftRef.current?.(draft),
      onAuditLog: (entry) => onAuditLogRef.current?.(entry),
    }),
  ], []);

  const registeredToolsRef = useRef([]);

  useEffect(() => {
    // Fallback Guard: only register when WebMCP is available in this browser
    if (!('modelContext' in navigator)) return;

    const mc = navigator.modelContext;
    const registeredNames = [];

    for (const tool of toolDefinitions) {
      try {
        mc.registerTool(tool);
        registeredNames.push(tool.name);
      } catch (e) {
        console.warn(`[WebMCP] Failed to register ${tool.name}:`, e);
      }
    }

    registeredToolsRef.current = registeredNames;

    // Cleanup: unregister all tools on unmount
    return () => {
      for (const name of registeredNames) {
        try {
          mc.unregisterTool(name);
        } catch (e) {
          console.warn(`[WebMCP] Failed to unregister ${name}:`, e);
        }
      }
      registeredToolsRef.current = [];
    };
  }, []); // Empty deps: refs provide latest values

  return {
    isWebMcpSupported: isSupported,
    registeredTools: registeredToolsRef.current,
    toolDefinitions,
  };
}
