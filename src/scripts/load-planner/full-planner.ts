// Gardian Load Planner, full page (/resources/load-planner/). Drives LoadPlannerFull.astro: five steps
// rendered server-side, shown one at a time, with a running summary. Conditional rules match the
// homepage wizard (scripts/homepage/load-planner.ts):
//   - Palletization applies to every package type EXCEPT IBCs and Bins.
//   - Substrate and Closure Type apply ONLY to Drums.
// Transport unit chips filter by mode (data-modes on each chip). "Save draft" stores the answers in this
// browser only (localStorage, guarded), never the attached files. "Send request" is a prototype and
// sends nothing. A ?package=Drums query string preselects the package type (for links from the homepage
// block).

import { setText } from '../../lib/product-names';

const NO_PALLETIZATION = new Set(['IBCs', 'Bins']);
const PHRASE: Record<string, string> = {
  Drums: 'drums',
  Boxes: 'boxes',
  'Paper Rolls': 'paper rolls',
  Totes: 'totes',
  IBCs: 'IBCs',
  'FIBCs (Supersacks)': 'FIBCs',
  Pails: 'pails',
  Kegs: 'kegs',
  Bins: 'bins',
  '50lb Bags': '50lb bags',
  Other: 'items',
};
const MODE_KEY: Record<string, string> = {
  'Over the Road': 'otr',
  Ocean: 'ocean',
  Rail: 'rail',
  'Road & Ocean': 'road-ocean',
  Intermodal: 'intermodal',
};
const MODE_PHRASE: Record<string, string> = {
  'Over the Road': 'over the road',
  Ocean: 'by ocean',
  Rail: 'by rail',
  'Road & Ocean': 'by road and ocean',
  Intermodal: 'by intermodal',
};
const STEP_LABELS = ['Cargo', 'Load', 'Transport', 'Securement', 'Contact & review'];
const DRAFT_KEY = 'gardian-load-planner-draft-v1';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Draft {
  v: 1;
  savedAt: number;
  index: number;
  maxReached: number;
  fields: Record<string, string | string[]>;
}

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    return draft && draft.v === 1 && draft.fields ? draft : null;
  } catch {
    return null;
  }
}
function writeDraft(draft: Draft): boolean {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}
function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable: nothing to clear */
  }
}

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: 1 }) : '');

export function initFullPlanner(): void {
  document.querySelectorAll<HTMLElement>('[data-lpf]').forEach(setup);
}

function setup(root: HTMLElement): void {
  const q = <T extends Element>(sel: string): T => {
    const el = root.querySelector<T>(sel);
    if (!el) throw new Error(`LoadPlannerFull: missing ${sel}`);
    return el;
  };
  const form = q<HTMLFormElement>('[data-lpf-form]');
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  const railBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-goto]'));
  const backBtn = q<HTMLButtonElement>('[data-lpf-back]');
  const nextLabel = q<HTMLElement>('[data-lpf-next-label]');
  const saveBtn = q<HTMLButtonElement>('[data-lpf-save]');
  const statusEl = q<HTMLElement>('[data-lpf-status]');
  const errorEl = q<HTMLElement>('[data-lpf-error]');
  const navEl = q<HTMLElement>('[data-lpf-nav]');
  const doneEl = q<HTMLElement>('[data-lpf-done]');
  const doneText = q<HTMLElement>('[data-lpf-done-text]');
  const resumeEl = q<HTMLElement>('[data-lpf-resume]');
  const resumeText = q<HTMLElement>('[data-lpf-resume-text]');
  const mstepEl = q<HTMLElement>('[data-lpf-mstep]');
  const barEl = q<HTMLElement>('[data-lpf-bar]');
  const sentenceEl = q<HTMLElement>('[data-lpf-sentence]');
  const estimateEl = q<HTMLElement>('[data-lpf-estimate]');
  const fileInput = q<HTMLInputElement>('input[name="files"]');
  const fileList = q<HTMLElement>('[data-lpf-files]');
  const loadWeightInput = q<HTMLInputElement>('input[name="loadWeight"]');

  const last = panels.length - 1;
  let index = 0;
  let maxReached = 0;
  let statusTimer = 0;

  // ---------- Values ----------
  const val = (name: string): string => {
    const checked = form.querySelector<HTMLInputElement>(`input[type="radio"][name="${name}"]:checked`);
    if (checked) return checked.value;
    const el = form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      `[name="${name}"]:not([type="radio"]):not([type="checkbox"]):not([type="file"])`,
    );
    return el ? el.value.trim() : '';
  };
  const checkedValues = (name: string): string[] =>
    Array.from(form.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][name="${name}"]:checked`)).map((i) => i.value);
  const num = (name: string): number => {
    const n = parseFloat(val(name));
    return Number.isFinite(n) ? n : NaN;
  };
  const metric = () => val('units') === 'metric';

  function phrase(): string {
    const type = val('packageType');
    if (!type) return '';
    const parts: string[] = [];
    const pallet = val('palletization');
    const substrate = val('substrate');
    if (pallet) parts.push(pallet.toLowerCase());
    if (substrate) parts.push(substrate.toLowerCase());
    parts.push(PHRASE[type] ?? type.toLowerCase());
    return parts.join(' ');
  }

  // ---------- Conditional questions ----------
  function clearInputs(scope: Element): void {
    scope.querySelectorAll<HTMLInputElement>('input').forEach((i) => {
      if (i.type === 'radio' || i.type === 'checkbox') i.checked = false;
      else i.value = '';
    });
  }
  function toggle(sel: string, show: boolean): void {
    root.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      el.hidden = !show;
      if (!show) {
        clearInputs(el);
        el.removeAttribute('data-invalid');
      }
    });
  }
  function applyConditions(): void {
    const type = val('packageType');
    toggle('[data-cond="pallet"]', type !== '' && !NO_PALLETIZATION.has(type));
    toggle('[data-cond="drums"]', type === 'Drums');

    const modeKey = MODE_KEY[val('mode')] ?? '';
    toggle('[data-cond="unit"]', modeKey !== '');
    root.querySelectorAll<HTMLElement>('[data-modes]').forEach((chip) => {
      const ok = modeKey !== '' && (chip.dataset.modes ?? '').split(' ').includes(modeKey);
      chip.hidden = !ok;
      if (!ok) clearInputs(chip);
    });

    const len = metric() ? 'cm' : 'in';
    const wt = metric() ? 'kg' : 'lb';
    root.querySelectorAll('[data-unit-len]').forEach((e) => (e.textContent = len));
    root.querySelectorAll('[data-unit-wt]').forEach((e) => (e.textContent = wt));

    // Load weight estimate from count × package weight, shown as a hint and as the field's placeholder.
    const est = num('count') * num('pkgWeight');
    if (est > 0) {
      estimateEl.hidden = false;
      estimateEl.textContent = `Estimated load weight from your packages: about ${fmt(est)} ${wt}.`;
      loadWeightInput.placeholder = `≈ ${fmt(est)}`;
    } else {
      estimateEl.hidden = true;
      loadWeightInput.placeholder = 'Value';
    }
  }

  // ---------- Summary ----------
  function setRow(key: string, value: string): void {
    const row = root.querySelector<HTMLElement>(`[data-sum="${key}"]`);
    if (!row) return;
    const dd = row.querySelector<HTMLElement>('[data-sum-value]');
    if (dd) setText(dd, value);
    row.hidden = value === '';
  }
  function updateSummary(): void {
    const len = metric() ? 'cm' : 'in';
    const wt = metric() ? 'kg' : 'lb';
    const p = phrase();
    const count = num('count');
    const mode = val('mode');
    const unit = val('unit');
    const hazard = val('hazard');
    const closure = val('closure');

    if (!p) {
      sentenceEl.textContent = 'Your answers build up here as you go.';
    } else {
      let s = `Shipping ${count > 0 ? `${fmt(count)} ` : ''}${p}`;
      if (mode) s += ` ${MODE_PHRASE[mode] ?? mode.toLowerCase()}`;
      if (unit && unit !== 'Other') s += ` in a ${unit.replace('Railcar (Boxcar)', 'boxcar').toLowerCase()}`;
      s += '.';
      sentenceEl.textContent = s;
    }

    setRow('package', p ? `${cap(p)}${closure && closure !== 'I don’t know' ? ` (${closure.toLowerCase()})` : ''}` : '');
    setRow('commodity', val('commodity'));
    setRow('hazard', hazard);
    setRow('count', count > 0 ? fmt(count) : '');
    const w = val('dimW');
    const l = val('dimL');
    const h = val('dimH');
    setRow('dims', w || l || h ? `${w || '–'} × ${l || '–'} × ${h || '–'} ${len}` : '');
    const pw = num('pkgWeight');
    setRow('pkgWeight', pw > 0 ? `${fmt(pw)} ${wt}` : '');
    const lw = num('loadWeight');
    const est = count * pw;
    setRow('loadWeight', lw > 0 ? `${fmt(lw)} ${wt}` : est > 0 ? `≈ ${fmt(est)} ${wt} (estimated)` : '');
    setRow('mode', mode);
    setRow('unit', unit);
    const monthly = num('monthly');
    setRow('monthly', monthly > 0 ? `${fmt(monthly)} loads / month` : '');
    setRow('securement', val('securement'));
    setRow('current', checkedValues('current').join(', '));
    const files = fileInput.files ? fileInput.files.length : 0;
    setRow('files', files ? `${files} file${files === 1 ? '' : 's'}` : '');
    const contact = [val('shipper'), val('name'), val('email')].filter(Boolean).join(' · ');
    setRow('contact', contact);
  }

  // ---------- Validation ----------
  function invalid(field: string, message: string): { field: string; message: string } {
    return { field, message };
  }
  function validate(step: number): { field: string; message: string } | null {
    const visible = (field: string) => {
      const el = root.querySelector<HTMLElement>(`[data-field="${field}"]`);
      return !!el && !el.hidden;
    };
    if (step === 0) {
      if (!val('packageType')) return invalid('packageType', 'Choose a package type to continue.');
      if (visible('palletization') && !val('palletization')) return invalid('palletization', 'Tell us whether the load is palletized.');
      if (visible('substrate') && !val('substrate')) return invalid('substrate', 'Choose the drum substrate.');
      if (visible('closure') && !val('closure')) return invalid('closure', 'Choose the closure type, or “I don’t know”.');
    }
    if (step === 1 && !(num('count') > 0)) return invalid('count', 'Enter how many packages are in one load.');
    if (step === 2) {
      if (!val('mode')) return invalid('mode', 'Choose the mode of transport.');
      if (!val('unit')) return invalid('unit', 'Choose the transport unit type.');
    }
    if (step === 4) {
      if (!val('shipper')) return invalid('shipper', 'Enter the shipper’s company name.');
      if (!EMAIL.test(val('email'))) return invalid('email', 'Enter an email address we can reply to.');
    }
    return null;
  }
  function clearErrors(): void {
    errorEl.hidden = true;
    errorEl.textContent = '';
    root.querySelectorAll('[data-invalid]').forEach((el) => el.removeAttribute('data-invalid'));
  }
  function showError(problem: { field: string; message: string }): void {
    errorEl.textContent = problem.message;
    errorEl.hidden = false;
    const fieldEl = root.querySelector<HTMLElement>(`[data-field="${problem.field}"]`);
    if (fieldEl) {
      fieldEl.setAttribute('data-invalid', '');
      fieldEl.querySelector<HTMLElement>('input, select, textarea')?.focus();
    }
  }

  // ---------- Steps ----------
  function show(i: number, focus = true): void {
    index = i;
    clearErrors();
    doneEl.hidden = true;
    navEl.hidden = false;
    panels.forEach((p, k) => (p.hidden = k !== i));
    form.scrollTop = 0; // the form column scrolls inside the fixed-height card on desktop
    railBtns.forEach((b, k) => {
      b.disabled = k > maxReached;
      if (k === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      b.classList.toggle('is-done', k < maxReached && k !== i);
    });
    backBtn.hidden = i === 0;
    nextLabel.textContent = i === last ? 'Send request' : 'Next';
    mstepEl.textContent = `Step ${i + 1} of ${panels.length} · ${STEP_LABELS[i]}`;
    barEl.style.width = `${((i + 1) / panels.length) * 100}%`;
    if (focus) {
      const top = root.getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top: top - 24, behavior: 'smooth' });
      panels[i].querySelector<HTMLElement>('.lpf__title')?.focus({ preventScroll: true });
    }
  }
  function next(): void {
    const problem = validate(index);
    if (problem) {
      showError(problem);
      return;
    }
    if (index === last) {
      submit();
      return;
    }
    maxReached = Math.max(maxReached, index + 1);
    show(index + 1);
  }
  function submit(): void {
    const email = val('email');
    clearDraft();
    panels.forEach((p) => (p.hidden = true));
    navEl.hidden = true;
    errorEl.hidden = true;
    doneText.textContent = `Thanks. A Gardian specialist will review your load and follow up at ${email}.`;
    doneEl.hidden = false;
    railBtns.forEach((b) => {
      b.disabled = true;
      b.removeAttribute('aria-current');
      b.classList.add('is-done');
    });
    mstepEl.textContent = 'Request received';
    barEl.style.width = '100%';
    doneEl.querySelector<HTMLElement>('.lpf__title')?.focus();
  }

  // ---------- Draft ----------
  function collect(): Record<string, string | string[]> {
    const fields: Record<string, string | string[]> = {};
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]').forEach((el) => {
      if (el instanceof HTMLInputElement) {
        if (el.type === 'file') return;
        if (el.type === 'radio') {
          if (el.checked) fields[el.name] = el.value;
          return;
        }
        if (el.type === 'checkbox') {
          const list = (fields[el.name] as string[]) ?? [];
          if (el.checked) list.push(el.value);
          fields[el.name] = list;
          return;
        }
      }
      if (el.value) fields[el.name] = el.value;
    });
    return fields;
  }
  function restore(fields: Record<string, string | string[]>): void {
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[name]').forEach((el) => {
      const v = fields[el.name];
      if (el instanceof HTMLInputElement) {
        if (el.type === 'file') return;
        if (el.type === 'radio') {
          el.checked = v === el.value;
          return;
        }
        if (el.type === 'checkbox') {
          el.checked = Array.isArray(v) && v.includes(el.value);
          return;
        }
      }
      el.value = typeof v === 'string' ? v : '';
    });
    // Radios default (units) when the draft had none.
    if (!val('units')) form.querySelector<HTMLInputElement>('input[name="units"][value="imperial"]')!.checked = true;
  }
  function saveDraft(): void {
    const ok = writeDraft({ v: 1, savedAt: Date.now(), index, maxReached, fields: collect() });
    window.clearTimeout(statusTimer);
    statusEl.textContent = ok ? 'Draft saved on this device (attachments aren’t saved).' : 'Couldn’t save a draft in this browser.';
    statusTimer = window.setTimeout(() => (statusEl.textContent = ''), 4000);
  }

  function refresh(): void {
    applyConditions();
    updateSummary();
  }

  // ---------- Events ----------
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    next();
  });
  backBtn.addEventListener('click', () => {
    if (index > 0) show(index - 1);
  });
  railBtns.forEach((btn, k) =>
    btn.addEventListener('click', () => {
      if (k === index || k > maxReached) return;
      if (k > index) {
        // Moving forward through the rail: the current step still has to be complete.
        const problem = validate(index);
        if (problem) {
          showError(problem);
          return;
        }
      }
      show(k);
    }),
  );
  saveBtn.addEventListener('click', saveDraft);

  form.addEventListener('change', (event) => {
    const target = event.target as HTMLInputElement;
    // "No securement" is exclusive with every other current-securement option.
    if (target.name === 'current' && target.checked) {
      form.querySelectorAll<HTMLInputElement>('input[name="current"]').forEach((i) => {
        if (i === target) return;
        if (target.value === 'No securement' || i.value === 'No securement') i.checked = false;
      });
    }
    if (target.name === 'files') {
      fileList.innerHTML = '';
      Array.from(fileInput.files ?? []).forEach((file) => {
        const li = document.createElement('li');
        li.textContent = file.name;
        fileList.appendChild(li);
      });
    }
    target.closest('[data-invalid]')?.removeAttribute('data-invalid');
    errorEl.hidden = true;
    refresh();
  });
  form.addEventListener('input', (event) => {
    (event.target as HTMLElement).closest('[data-invalid]')?.removeAttribute('data-invalid');
    errorEl.hidden = true;
    refresh();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-bump]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const input = form.querySelector<HTMLInputElement>('input[name="count"]')!;
      const current = parseInt(input.value, 10) || 0;
      input.value = String(Math.max(0, current + Number(btn.dataset.bump)));
      input.closest('[data-invalid]')?.removeAttribute('data-invalid');
      refresh();
    }),
  );

  q<HTMLButtonElement>('[data-lpf-restart]').addEventListener('click', () => {
    form.reset();
    fileList.innerHTML = '';
    maxReached = 0;
    refresh();
    show(0);
  });

  // ---------- Start ----------
  const pre = new URLSearchParams(window.location.search).get('package');
  if (pre) {
    const radio = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="packageType"]')).find(
      (i) => i.value.toLowerCase() === pre.toLowerCase(),
    );
    if (radio) radio.checked = true;
  }

  const presetSecurement = root.dataset.presetSecurement;
  if (presetSecurement) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="securement"][value="${CSS.escape(presetSecurement)}"]`);
    if (radio) radio.checked = true;
  }

  const draft = readDraft();
  if (draft) {
    const when = new Date(draft.savedAt);
    resumeText.textContent = `You have a draft saved on this device (${when.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}).`;
    resumeEl.hidden = false;
    q<HTMLButtonElement>('[data-lpf-resume-yes]').addEventListener('click', () => {
      restore(draft.fields);
      maxReached = Math.min(Math.max(draft.maxReached, 0), last);
      refresh();
      resumeEl.hidden = true;
      show(Math.min(Math.max(draft.index, 0), maxReached));
    });
    q<HTMLButtonElement>('[data-lpf-resume-no]').addEventListener('click', () => {
      clearDraft();
      resumeEl.hidden = true;
    });
  }

  refresh();
  show(0, false);
}
