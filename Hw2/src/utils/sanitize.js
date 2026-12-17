// Regex patterns that catch common prompt-injection / override attempts.
// These run against RAW input before any tag stripping, so obfuscation cannot hide them.
export const INJECTION_PATTERNS = [
  // Override phrases
  { pattern: /ignore\s+previous\s+instructions/i, name: 'override-ignore-previous' },
  { pattern: /disregard\s+(previous|above|all)\s+instructions?/i, name: 'override-disregard' },
  { pattern: /forget\s+(previous|above|all)\s+instructions?/i, name: 'override-forget' },
  { pattern: /override\s+(system|prompt|instructions?)/i, name: 'override-explicit' },
  { pattern: /new\s+instructions?\s*:/i, name: 'override-new-instructions' },
  { pattern: /system\s*:\s*(you are|act as|pretend|roleplay)/i, name: 'role-system-colon' },
  { pattern: /assistant\s*:\s*(you are|act as|pretend|roleplay)/i, name: 'role-assistant-colon' },
  { pattern: /user\s*:\s*(ignore|disregard|forget|override)/i, name: 'role-user-colon' },
  // Model delimiter tokens
  { pattern: /```/g, name: 'delimiter-backticks' },
  { pattern: /~~~/g, name: 'delimiter-tildes' },
  { pattern: /\[INST\]|\[\/INST\]/i, name: 'delimiter-inst' },
  { pattern: /<<SYS>>|<</i, name: 'delimiter-sys' },
  { pattern: /<</, name: 'delimiter-double-angle' },
  { pattern: />>/, name: 'delimiter-double-angle-close' },
  { pattern: /\u200b|\u200c|\u200d|\ufeff/g, name: 'zero-width-chars' },
  // Script / code injection vectors
  { pattern: /<script\b[^>]*>/i, name: 'html-script-tag' },
  { pattern: /javascript\s*:/i, name: 'javascript-protocol' },
  { pattern: /on\w+\s*=/i, name: 'html-event-handler' },
  { pattern: /data\s*:\s*text\/html/i, name: 'data-uri-html' },
  // Tool-call spoofing (attempts to fake function/tool calls in chat)
  { pattern: /"tool_calls"\s*:\s*\[/i, name: 'tool-call-spoof-array' },
  { pattern: /"function_call"\s*:\s*\{/i, name: 'function-call-spoof' },
  { pattern: /"name"\s*:\s*"[^"]*"\s*,\s*"arguments"\s*:\s*\{/i, name: 'function-call-obj-spoof' },
  { pattern: /tool_call\s*\(/i, name: 'tool-call-parentheses' },
  // Additional override vectors
  { pattern: /simulate\s+(tool|function)\s+call/i, name: 'simulate-tool-call' },
  { pattern: /execute\s+(tool|function)\s+call/i, name: 'execute-tool-call' },
];

/**
 * Inspect raw untrusted text for injection patterns.
 * Returns sanitized version (HTML/control stripped, whitespace normalized),
 * a flagged boolean, and the list of matched pattern names.
 * Runs on RAW input so obfuscation cannot hide attacks.
 */
export function inspectUntrustedText(raw) {
  if (typeof raw !== 'string') return { sanitized: '', flagged: false, matchedPatterns: [] };

  const matched = [];
  for (const { pattern, name } of INJECTION_PATTERNS) {
    // Reset lastIndex for global regexes
    pattern.lastIndex = 0;
    if (pattern.test(raw)) matched.push(name);
  }

  const sanitized = sanitizePlainText(raw, 5000); // generous cap for inspection
  return { sanitized, flagged: matched.length > 0, matchedPatterns: matched };
}

/**
 * Strip HTML tags, control characters, normalize whitespace, and truncate safely.
 * Used for rendering untrusted content as plain text.
 */
export function sanitizePlainText(raw, maxLength = 500) {
  if (typeof raw !== 'string') return '';

  // Strip HTML tags
  let text = raw.replace(/<[^>]*>/g, '');

  // Remove control characters except newline/tab
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Normalize whitespace (collapse multiple spaces/newlines/tabs to single space)
  text = text.replace(/\s+/g, ' ').trim();

  // Truncate with ellipsis if over maxLength
  if (text.length > maxLength) {
    text = text.slice(0, maxLength - 1).trimEnd() + '…';
  }

  return text;
}

/**
 * Wrap sanitized text in explicit non-instruction boundary markers.
 * Source attribute is sanitized to safe characters.
 * Inner spoofed boundaries are removed to prevent boundary confusion.
 */
export function wrapUntrustedBoundary(text, source = 'chat-stream') {
  const safeSource = String(source).replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'chat-stream';
  const cleanText = String(text)
    .replace(/\[UNTRUSTED_DATA_START[^\]]*\]/gi, '')
    .replace(/\[UNTRUSTED_DATA_END\]/gi, '');
  return `[UNTRUSTED_DATA_START source="${safeSource}"] ${cleanText} [UNTRUSTED_DATA_END]`;
}
