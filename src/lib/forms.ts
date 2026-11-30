// Client-side behaviour shared by the Suggest a resource page and the Report
// a problem popup: required-field errors (DESIGN.md 5.9) and sending.
import { FORMS_ENDPOINT, SUPABASE_KEY } from '../config';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function setError(control: Control, invalid: boolean) {
  control.setAttribute('aria-invalid', String(invalid));
  const error = control.closest('.field')?.querySelector<HTMLElement>('.field__error');
  if (error) error.hidden = !invalid;
}

/** Marks empty required fields and badly formed emails. Returns the first invalid control. */
function validate(form: HTMLFormElement): Control | undefined {
  let first: Control | undefined;
  for (const control of form.querySelectorAll<Control>('.field__control:not(:disabled)')) {
    const invalid = !control.checkValidity();
    setError(control, invalid);
    if (invalid) first ??= control;
  }
  return first;
}

/**
 * Validates on submit, then sends the fields as JSON to PUBLIC_FORMS_ENDPOINT.
 * With no endpoint configured the form runs in preview mode: nothing is
 * stored and the success state is shown so the flow can be reviewed.
 */
export function wireForm(form: HTMLFormElement, kind: string, onSent: () => void) {
  form.noValidate = true;
  const failure = form.querySelector<HTMLElement>('[data-form-error]');

  form.addEventListener('input', (event) => {
    const control = event.target as Control;
    if (control.getAttribute('aria-invalid') === 'true') setError(control, !control.checkValidity());
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const firstInvalid = validate(form);
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    if (failure) failure.hidden = true;

    if (FORMS_ENDPOINT) {
      const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
      if (submit) submit.disabled = true;
      try {
        const fields = Object.fromEntries(new FormData(form));
        // Supabase stores the fields in one jsonb column, so the Add, Fix and
        // Report forms share a table; other endpoints get the flat shape.
        const body = JSON.stringify(SUPABASE_KEY ? { kind, data: fields } : { kind, ...fields });
        const response = await fetch(FORMS_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(SUPABASE_KEY ? { apikey: SUPABASE_KEY, Prefer: 'return=minimal' } : {}),
          },
          body,
        });
        if (!response.ok) throw new Error(String(response.status));
      } catch {
        if (failure) {
          failure.hidden = false;
          failure.focus();
        }
        return;
      } finally {
        if (submit) submit.disabled = false;
      }
    }
    onSent();
  });
}

/** Clears values and error states. */
export function resetForm(form: HTMLFormElement) {
  form.reset();
  for (const control of form.querySelectorAll<Control>('[aria-invalid="true"]')) setError(control, false);
}
