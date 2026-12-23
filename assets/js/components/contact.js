import { el } from './util.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MISSING = { name: 'Please enter your name.', email: 'Please enter your email address.', message: 'Please write a message.' };

// With an 'endpoint' in content/contact.json the form is sent there, and success is shown only after
// the server accepts it. Without one, the visitor's own email program opens with the message ready.
export function initContact(content) {
  const form = document.querySelector('[data-form]');
  const send = form.querySelector('[data-send]');
  const note = form.querySelector('[data-note]');
  const address = content?.email || 'dg.icar@nic.in';
  const endpoint = content?.endpoint;

  const problem = (input) => {
    const value = input.value.trim();
    if (input.required && !value) return MISSING[input.name];
    if (input.type === 'email' && value && !EMAIL.test(value)) return 'Please check this email address.';
    return '';
  };
  const check = (input) => {
    const field = input.closest('.field');
    const text = problem(input);
    field.querySelector('.field__error')?.remove();
    field.classList.toggle('is-wrong', Boolean(text));
    if (text) {
      const id = `${input.id}-error`;
      field.append(el('p', { class: 'field__error', id, text }));
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
    return !text;
  };
  const inputs = [...form.querySelectorAll('.field:not(.field--trap) input, .field:not(.field--trap) textarea')];
  inputs.forEach((input) => input.addEventListener('input', () => { if (input.closest('.is-wrong')) check(input); }));

  const say = (error, ...content) => {
    note.classList.toggle('is-error', error);
    note.replaceChildren(...content);
    note.hidden = false;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    note.hidden = true;
    const wrong = inputs.filter((input) => !check(input));
    if (wrong.length) { wrong[0].focus(); return; }
    const data = Object.fromEntries(inputs.map((input) => [input.name, input.value.trim()]));
    if (form.elements.website.value) return; // filled in only by automated senders

    if (!endpoint) {
      const body = [data.message, '', data.name, data.organisation, data.email].filter((line, i) => line || i === 1).join('\r\n');
      const subject = `Website enquiry from ${data.name}`;
      const link = el('a', { href: `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` });
      link.click();
      say(false,
        el('p', { text: `Your email program should now show this message, addressed to ${address}. It is delivered only after you press Send there.` }),
        el('button', { type: 'button', text: 'No email program? Copy the message', onclick: async (e) => {
          try {
            await navigator.clipboard.writeText(`To: ${address}\r\nSubject: ${subject}\r\n\r\n${body}`);
            e.target.textContent = 'Copied. Paste it into a new email';
          } catch {
            e.target.textContent = `Please write to ${address}`;
          }
        } }));
      return;
    }

    send.disabled = true;
    send.textContent = 'Sending';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      say(false, 'Thank you. Your message has been sent.');
    } catch {
      say(true, `Your message could not be sent. Please try again, or write to ${address}.`);
    } finally {
      send.disabled = false;
      send.textContent = 'Send';
    }
  });
}
