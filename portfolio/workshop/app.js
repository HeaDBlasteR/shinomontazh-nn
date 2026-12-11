'use strict';

const currentProject = document.getElementById(location.hash.slice(1));
if (currentProject instanceof HTMLDetailsElement) {
  currentProject.open = true;
}

const form = document.querySelector('#estimate form');
if (form) {
  const service = form.elements.namedItem('service');
  const dimensions = form.elements.namedItem('dimensions');
  const details = form.elements.namedItem('details');
  const preview = document.querySelector('#request-preview');
  const summary = preview.querySelector('.request-summary');
  const preferred = new URLSearchParams(location.search).get('service');

  if (preferred && Array.from(service.options).some(option => option.value === preferred)) {
    service.value = preferred;
  }

  form.querySelector('button').disabled = false;

  details.addEventListener('input', () => {
    details.setCustomValidity('');
  });

  form.addEventListener('input', () => {
    preview.hidden = true;
  });

  form.addEventListener('submit', event => {
    event.preventDefault();

    const description = details.value.trim();
    if (description.length < 10) {
      details.setCustomValidity('Опишите задачу хотя бы в 10 символах.');
      details.reportValidity();
      return;
    }

    const lines = [
      service.selectedOptions[0].textContent,
      dimensions.value.trim(),
      description,
    ].filter(Boolean);

    summary.textContent = lines.join('\n');
    preview.hidden = false;
    preview.focus({ preventScroll: true });
    preview.scrollIntoView({ block: 'nearest' });
  });
}

