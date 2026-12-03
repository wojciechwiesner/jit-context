// Collect and render the optional private Feedby audit handoff panel.
const fs = require('node:fs');
const path = require('node:path');
const { esc } = require('./html');

const CONFIG_FILE = 'audit-inbox.json';
const EVIDENCE_FILE = 'audit-inbox-evidence.json';
const VALID_ACCESS = new Set(['public', 'private']);
const VALID_STATUS = new Set(['verified', 'failed', 'unknown']);

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf-8')); } catch { return null; }
}

function httpUrl(value) {
  try {
    const url = new URL(value);
    const sensitive = /token|secret|password|credential|api.?key|auth/i;
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password &&
      ![...url.searchParams.keys()].some(key => sensitive.test(key));
  } catch { return false; }
}

function collectAuditInbox(root) {
  const planning = path.join(root, '.planning');
  const configPath = path.join(planning, CONFIG_FILE);
  if (!fs.existsSync(configPath)) return { enabled: false };
  const config = readJson(configPath);
  const viewsValid = config && Array.isArray(config.views) && config.views.every(view =>
    view && typeof view.label === 'string' && httpUrl(view.url) && VALID_ACCESS.has(view.access_level));
  const valid = config && config.schema_version === 1 && typeof config.project_slug === 'string' &&
    config.project_slug.length > 0 && httpUrl(config.submission_url) && typeof config.agent_instructions === 'string' &&
    viewsValid && (config.report_example === undefined || (typeof config.report_example === 'string' &&
      !path.isAbsolute(config.report_example) && !config.report_example.startsWith('/') &&
      !/^[a-z][a-z0-9+.-]*:/i.test(config.report_example) && !config.report_example.split(/[\\/]/).includes('..')));
  if (!valid) return { enabled: true, valid: false, error: 'Niepoprawny .planning/audit-inbox.json (schema_version 1).' };

  const evidenceFile = path.join(planning, EVIDENCE_FILE);
  const source = fs.existsSync(evidenceFile) ? readJson(evidenceFile) : null;
  const evidenceValid = source && typeof source.checked_at === 'string' && !Number.isNaN(Date.parse(source.checked_at)) &&
    VALID_STATUS.has(source.status) && typeof source.summary === 'string' &&
    (source.evidence_url === undefined || (httpUrl(source.evidence_url) && config.views.some(view => view.access_level === 'private')));
  const evidence = evidenceValid ? source : { checked_at: null, status: 'unknown', summary: 'Brak poprawnego dowodu z probe; dostęp nie został sprawdzony.' };
  return { enabled: true, valid: true, projectSlug: config.project_slug, submissionUrl: config.submission_url,
    views: config.views, instructions: config.agent_instructions, reportExample: config.report_example || null, evidence };
}

function renderAuditInbox(audit) {
  if (!audit || !audit.enabled) return '';
  if (!audit.valid) return `<section class="card"><h2>Feedby Audit Inbox</h2><div class="notice">${esc(audit.error)}</div></section>`;
  const labels = { verified: 'ZWERYFIKOWANY', failed: 'NIEUDANY', unknown: 'NIE SPRAWDZONO' };
  const evidence = audit.evidence;
  const submission = evidence.submission;
  const scope = typeof submission?.environment === 'string' &&
    /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(submission.build_sha)
    ? `<p class="source-meta">Testowy raport · środowisko: ${esc(submission.environment)} · SHA raportu: <code>${esc(submission.build_sha)}</code></p>`
    : '';
  const views = audit.views.map(view => `<li><a href="${esc(view.url)}" target="_blank" rel="noopener">${esc(view.label)}</a> · dostęp ${esc(view.access_level)}</li>`).join('');
  const example = audit.reportExample ? `<p class="source-meta">Przykład raportu: <a href="${esc(audit.reportExample)}">${esc(audit.reportExample)}</a></p>` : '';
  return `<section class="card"><div class="card-heading"><div><span class="eyebrow">Przekazanie raportu z audytu</span><h2>Feedby Audit Inbox</h2></div><span class="pill ${evidence.status === 'verified' ? 'pill-green' : 'pill-amber'}">${labels[evidence.status]}</span></div>
    <p>${esc(evidence.summary)}</p>${scope}<p class="source-meta">Ostatni test przekazania: ${esc(evidence.checked_at ? new Date(evidence.checked_at).toLocaleString('pl-PL') : 'brak pomiaru')}</p>
    ${evidence.evidence_url ? `<p class="source-meta"><a href="${esc(evidence.evidence_url)}" target="_blank" rel="noopener">Prywatny dowód</a></p>` : ''}
    <h3>Widoki do sprawdzenia</h3><ul>${views}</ul><p><a href="${esc(audit.submissionUrl)}" target="_blank" rel="noopener">Endpoint zgłoszeń (${esc(audit.projectSlug)})</a> <button class="btn btn-sm" onclick="navigator.clipboard.writeText(${esc(JSON.stringify(audit.submissionUrl))})">Kopiuj URL zgłoszeń</button></p>${example}
    <label for="audit-agent-instructions"><strong>Instrukcje dla agenta</strong></label><textarea id="audit-agent-instructions" readonly>${esc(audit.instructions)}</textarea><button class="btn" onclick="navigator.clipboard.writeText(document.getElementById('audit-agent-instructions').value)">Kopiuj instrukcje</button>
    <p class="source-meta">Kokpit z panelem audytu jest prywatny. Wysyłaj uwierzytelnienie wyłącznie przez credential przypisany projektowi.</p></section>`;
}

module.exports = { collectAuditInbox, renderAuditInbox };
