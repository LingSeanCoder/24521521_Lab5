/**
 * AgentStatusBadge — Exercise 3.2
 *
 * Compact status pill indicating whether the browser exposes W3C WebMCP.
 * Detection happens purely during render (zero useEffect). Links to the
 * agent-discoverability manifest at /llms.txt.
 */

import { Bot, ShieldCheck } from 'lucide-react';

import styles from './AgentStatusBadge.module.css';

export function AgentStatusBadge() {
  const isWebMcpSupported =
    typeof navigator !== 'undefined' && 'modelContext' in navigator;

  const Icon = isWebMcpSupported ? ShieldCheck : Bot;
  const label = isWebMcpSupported ? 'WebMCP Active' : 'WebMCP Standby';
  const stateClass = isWebMcpSupported
    ? styles.badgeActive
    : styles.badgeFallback;

  return (
    <a
      className={`${styles.badge} ${stateClass}`}
      href="/llms.txt"
      target="_blank"
      rel="noopener noreferrer"
      title={`${label} — open llms.txt`}
      aria-label={`${label}. Open the agent manifest at /llms.txt`}
    >
      <Icon className={styles.icon} aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
