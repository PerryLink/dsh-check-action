/**
 * Formats findings as GitHub Actions inline PR diff annotations,
 * respecting active (non-expired) `.dsh-waiver.yml` entries.
 */
export function formatGithubPrAnnotations(findings, waivers = [], nowIso = new Date().toISOString()) {
  const nowMs = Date.parse(nowIso);
  const activeWaivers = new Set();
  const expiredAnnotations = [];

  for (const w of waivers || []) {
    if (!w?.rule || !w?.expires) continue;
    const expMs = Date.parse(w.expires);
    if (Number.isFinite(expMs) && expMs >= nowMs) {
      activeWaivers.add(w.rule);
    } else {
      expiredAnnotations.push(
        `::error file=.dsh-waiver.yml,line=1,title=WAIVER_EXPIRED::Waiver for ${w.rule} expired on ${w.expires}`,
      );
    }
  }

  const lines = [...expiredAnnotations];
  for (const f of findings || []) {
    if (activeWaivers.has(f.rule)) continue;
    const level = f.severity === 'warning' ? 'warning' : 'error';
    const file = String(f.file || 'package.json').replace(/[,:]/g, '_');
    const line = Number.isInteger(f.line) && f.line > 0 ? f.line : 1;
    const msg = String(f.message || '').replace(/\r?\n/g, ' ');
    lines.push(`::${level} file=${file},line=${line},title=${f.rule}::${msg}`);
  }

  return {
    annotations: lines,
    hasErrors: lines.some((l) => l.startsWith('::error ')),
  };
}
