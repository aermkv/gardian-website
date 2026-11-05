// Gardian Load Planner — a step-by-step securement wizard (Figma "Contact Bar Load Planner",
// node 1290:4720). One question per step with Back / Next navigation; which questions apply depends on
// the package type, mirroring the internal Load Diagram Tool's conditional logic:
//   - Palletization applies to every package type EXCEPT IBCs and Bins.
//   - Substrate and Closure Type apply ONLY to Drums.
// The prompt builds up a running phrase ("palletized steel drums") as the user answers. Package-type
// labels use the website's friendlier plurals (IBCs / FIBCs); the flow keys off those same labels.

const PACKAGE_TYPES = ['Drums', 'Boxes', 'Paper Rolls', 'Totes', 'IBCs', 'FIBCs (Supersacks)', 'Pails', 'Kegs', 'Bins', '50lb Bags', 'Other'];
const PALLETIZATION = ['Palletized', 'Non-Palletized'];
const SUBSTRATE = ['Fiber', 'Steel', 'Plastic'];
const CLOSURE = ['Open Head', 'Tight Head', "I don’t know"];

// Mid-sentence phrase form of each package type. The internal tool stores "IBC" / "FIBC"; the site shows
// the plural, so these are the plural phrase forms. "Other" reads as "items".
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

const NO_PALLETIZATION = new Set(['IBCs', 'Bins']);
const isDrums = (type: string) => type === 'Drums';
const palletizationApplies = (type: string) => type !== '' && !NO_PALLETIZATION.has(type);

type StepId = 'package' | 'palletization' | 'substrate' | 'closure' | 'quantity' | 'summary';

interface State {
  type: string;
  palletization: string;
  substrate: string;
  closure: string;
  quantity: string;
  index: number; // index into stepsFor(type)
}

// The ordered question sequence for a given package type. Package first and quantity + summary last are
// constant; palletization/substrate/closure are inserted conditionally.
function stepsFor(type: string): StepId[] {
  const steps: StepId[] = ['package'];
  if (palletizationApplies(type)) steps.push('palletization');
  if (isDrums(type)) steps.push('substrate', 'closure');
  steps.push('quantity', 'summary');
  return steps;
}

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// "palletized steel drums" — palletization + substrate (both optional) + the type's phrase form. Closure
// type is captured but, as in the Figma summary, never appears in the running phrase.
function phrase(s: State): string {
  const parts: string[] = [];
  if (s.palletization) parts.push(s.palletization.toLowerCase());
  if (s.substrate) parts.push(s.substrate.toLowerCase());
  parts.push(PHRASE[s.type] ?? s.type.toLowerCase());
  return parts.join(' ');
}

function promptHTML(step: StepId, s: State): string {
  const strong = (t: string) => `<strong>${esc(t)}</strong>`;
  switch (step) {
    case 'package':
      return 'Let us know what you’re shipping and we’ll help configure your securement. Begin by selecting your package type below:';
    case 'palletization':
      return `Is your load of ${strong(PHRASE[s.type] ?? s.type.toLowerCase())} palletized or non-palletized?`;
    case 'substrate':
      // Palletization is set by now (substrate only follows Drums, which always has palletization).
      return `Great, you’re shipping ${strong(phrase(s))}. What is the substrate?`;
    case 'closure':
      return `What’s the closure type for your ${strong(phrase(s))}?`;
    case 'quantity':
      return `How many ${strong(phrase(s))} are you shipping?`;
    case 'summary':
      return `Let’s discuss shipping ${strong(`${s.quantity} ${phrase(s)}`)}.`;
  }
}

function optionsHTML(options: string[], selected: string): string {
  // Wrapped so .lp__body can centre the group while the buttons inside stay left-aligned.
  const buttons = options
    .map(
      (o) =>
        `<button class="lp__option" type="button" aria-pressed="${o === selected ? 'true' : 'false'}" data-value="${esc(o)}">${esc(o)}</button>`,
    )
    .join('');
  return `<div class="lp__options">${buttons}</div>`;
}

export function initLoadPlanner(): void {
  document.querySelectorAll<HTMLElement>('[data-load-planner]').forEach(setup);
}

function setup(root: HTMLElement): void {
  // Non-null by type (the shell always renders these), so the narrowing holds inside the closures below.
  const grab = <T extends Element>(sel: string): T => {
    const el = root.querySelector<T>(sel);
    if (!el) throw new Error(`LoadPlanner: missing ${sel}`);
    return el;
  };
  const promptEl = grab<HTMLElement>('[data-lp-prompt]');
  const bodyEl = grab<HTMLElement>('[data-lp-body]');
  const navEl = grab<HTMLElement>('[data-lp-nav]');
  const backBtn = grab<HTMLButtonElement>('[data-lp-back]');
  const nextBtn = grab<HTMLButtonElement>('[data-lp-next]');
  const nextLabel = grab<HTMLElement>('[data-lp-next-label]');

  const state: State = { type: '', palletization: '', substrate: '', closure: '', quantity: '', index: 0 };

  const currentStep = (): StepId => stepsFor(state.type)[state.index];

  function answered(step: StepId): boolean {
    switch (step) {
      case 'package':
        return state.type !== '';
      case 'palletization':
        return state.palletization !== '';
      case 'substrate':
        return state.substrate !== '';
      case 'closure':
        return state.closure !== '';
      case 'quantity':
        return Number(state.quantity) > 0;
      case 'summary':
        return true;
    }
  }

  function render(): void {
    const step = currentStep();
    promptEl.innerHTML = promptHTML(step, state);

    if (step === 'package') bodyEl.innerHTML = optionsHTML(PACKAGE_TYPES, state.type);
    else if (step === 'palletization') bodyEl.innerHTML = optionsHTML(PALLETIZATION, state.palletization);
    else if (step === 'substrate') bodyEl.innerHTML = optionsHTML(SUBSTRATE, state.substrate);
    else if (step === 'closure') bodyEl.innerHTML = optionsHTML(CLOSURE, state.closure);
    else if (step === 'quantity')
      bodyEl.innerHTML = `<input class="lp__qty" type="number" inputmode="numeric" min="1" value="${esc(state.quantity)}" aria-label="How many ${esc(phrase(state))} are you shipping?" placeholder="0">`;
    else bodyEl.innerHTML = ''; // summary has no inputs

    const isFirst = state.index === 0;
    const isSummary = step === 'summary';
    navEl.hidden = isFirst; // package step auto-advances, so it shows no Back / Next
    backBtn.hidden = isFirst;
    nextLabel.textContent = isSummary ? 'Submit' : 'Next';
    // Summary's Submit is intentionally inert for now, but reads as enabled.
    nextBtn.disabled = !isSummary && !answered(step);
  }

  // Step changes fade/slide the prompt + body out, swap, then back in. `busy` ignores clicks mid-change.
  const motionOK = typeof matchMedia === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  function transitionTo(mutate: () => void): void {
    if (busy) return;
    if (!motionOK) {
      mutate();
      render();
      return;
    }
    busy = true;
    promptEl.classList.add('lp--leaving');
    bodyEl.classList.add('lp--leaving');
    window.setTimeout(() => {
      mutate();
      render();
      requestAnimationFrame(() => {
        promptEl.classList.remove('lp--leaving');
        bodyEl.classList.remove('lp--leaving');
        busy = false;
      });
    }, 250);
  }

  // Option clicks (delegated — the body is re-rendered each step).
  bodyEl.addEventListener('click', (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('.lp__option');
    if (!btn) return;
    const step = currentStep();
    const value = btn.dataset.value ?? '';

    if (step === 'package') {
      // Changing the package type invalidates every downstream answer, then auto-advance.
      transitionTo(() => {
        if (value !== state.type) {
          state.type = value;
          state.palletization = '';
          state.substrate = '';
          state.closure = '';
          state.quantity = '';
        }
        state.index = 1;
      });
      return;
    }

    if (step === 'palletization') state.palletization = value;
    else if (step === 'substrate') state.substrate = value;
    else if (step === 'closure') state.closure = value;
    bodyEl.querySelectorAll<HTMLButtonElement>('.lp__option').forEach((o) => o.setAttribute('aria-pressed', o === btn ? 'true' : 'false'));
    nextBtn.disabled = false;
  });

  // Quantity input.
  bodyEl.addEventListener('input', (event) => {
    const input = (event.target as HTMLElement).closest<HTMLInputElement>('.lp__qty');
    if (!input) return;
    state.quantity = input.value.trim();
    nextBtn.disabled = !(Number(state.quantity) > 0);
  });

  nextBtn.addEventListener('click', () => {
    if (currentStep() === 'summary') return; // inert Submit for now
    if (nextBtn.disabled) return;
    const steps = stepsFor(state.type);
    if (state.index < steps.length - 1) {
      transitionTo(() => {
        state.index += 1;
      });
    }
  });

  backBtn.addEventListener('click', () => {
    if (state.index > 0) {
      transitionTo(() => {
        state.index -= 1;
      });
    }
  });

  render();
}
