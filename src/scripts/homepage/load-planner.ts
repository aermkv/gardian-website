/*
 * Gardian Load Planner (LoadPlanner.astro). Progressive, conditional questionnaire:
 *   - Package Type is shown first; every other question starts hidden.
 *   - Answering a question reveals the next applicable question (300ms fade/rise via CSS).
 *   - Which follow-up questions apply — and in what order — depends on the chosen package type.
 *   - Submit stays disabled (greyed) until every question in the current flow is answered.
 *
 * ▶ CONDITIONAL LOGIC LIVES IN `FLOW` BELOW. Map each package type to the ordered list of follow-up
 *   question ids it should ask. Anything not listed falls back to DEFAULT_FOLLOWUPS. Question ids come
 *   from LoadPlanner.astro: 'package-type', 'palletization', 'substrate', 'closure-type'.
 */

// EDIT ME: per-package-type follow-up questions, in the order they should appear.
// Example:
//   const FLOW: Record<string, string[]> = {
//     Drums: ['substrate', 'closure-type'],
//     Boxes: ['palletization'],
//     'FIBC (Supersacks)': ['palletization'],
//   };
const FLOW: Record<string, string[]> = {};

// Used for any package type not present in FLOW (keeps the demo flowing until the real logic is added).
const DEFAULT_FOLLOWUPS = ['palletization', 'substrate', 'closure-type'];

interface Question {
  id: string;
  el: HTMLElement;
  options: HTMLButtonElement[];
}

export function initLoadPlanner(scope: ParentNode = document): void {
  scope.querySelectorAll<HTMLElement>('[data-load-planner]').forEach((root) => {
    if (root.dataset.lpReady === 'true') return;
    root.dataset.lpReady = 'true';
    setup(root);
  });
}

function setup(root: HTMLElement): void {
  const submit = root.querySelector<HTMLButtonElement>('[data-lp-submit]');
  const questions: Question[] = Array.from(root.querySelectorAll<HTMLElement>('[data-question]')).map((el) => ({
    id: el.dataset.question ?? '',
    el,
    options: Array.from(el.querySelectorAll<HTMLButtonElement>('[data-value]')),
  }));
  const byId = new Map(questions.map((q) => [q.id, q]));
  const answers = new Map<string, string>();

  // The ordered list of questions to ask for the current package type.
  const sequence = (): string[] => {
    const pkg = answers.get('package-type');
    const followups = pkg ? (FLOW[pkg] ?? DEFAULT_FOLLOWUPS) : [];
    return ['package-type', ...followups];
  };

  const reveal = (q: Question): void => {
    if (!q.el.hidden) return;
    q.el.hidden = false;
    q.el.classList.add('lp__question--enter');
    void q.el.offsetHeight; // commit the hidden→shown + enter state before transitioning back
    q.el.classList.remove('lp__question--enter');
  };

  const hide = (q: Question): void => {
    q.el.hidden = true;
    answers.delete(q.id);
    q.options.forEach((option) => option.setAttribute('aria-pressed', 'false'));
  };

  const update = (): void => {
    const seq = sequence();
    // Drop any question no longer in the flow (e.g. after the package type changed).
    questions.forEach((q) => {
      if (q.id !== 'package-type' && !seq.includes(q.id) && !q.el.hidden) hide(q);
    });
    // Reveal questions up to and including the first unanswered one.
    for (const id of seq) {
      const q = byId.get(id);
      if (q) reveal(q);
      if (!answers.has(id)) break;
    }
    // Complete only when every question in the flow has an answer.
    if (submit) submit.disabled = !seq.every((id) => answers.has(id));
  };

  questions.forEach((q) => {
    q.options.forEach((option) => {
      option.addEventListener('click', () => {
        const value = option.dataset.value ?? '';
        if (answers.get(q.id) === value) return;
        answers.set(q.id, value);
        q.options.forEach((other) => other.setAttribute('aria-pressed', String(other === option)));
        // Changing the package type can change the whole flow, so reset every follow-up first.
        if (q.id === 'package-type') {
          questions.forEach((other) => {
            if (other.id !== 'package-type') hide(other);
          });
        }
        update();
      });
    });
  });

  // Start the progressive flow: hide every follow-up, keep Package Type shown.
  questions.forEach((q) => {
    if (q.id !== 'package-type') q.el.hidden = true;
  });
  update();
}
