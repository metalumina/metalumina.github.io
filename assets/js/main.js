/**
 * Metalumina | Adapted from BootstrapMade Strada
 * https://bootstrapmade.com/strada-bootstrap-agency-template/
 * License: https://bootstrapmade.com/license/
 */
(() => {
  'use strict';

  // Keep measurement independent of delivery. Only pass predefined labels.
  function track(name, params) {
    try {
      window.gtag?.('event', name, params);
    } catch {
      // A blocked analytics tag must never interrupt a booking or link.
    }
  }

  const form = document.getElementById('metalumina-inquiry');
  if (form) initInquiry(form);

  // The planner is optional. Only the explicit "Add" action changes the inquiry.
  function initBrief(form, services, onAttach) {
    const planner = document.getElementById('brief-builder');
    const study = planner.querySelector('.format-study');
    const controls = planner.querySelector('.brief-controls');
    const commissions = [...planner.querySelectorAll('[name="commission"]')];
    const formats = [...planner.querySelectorAll('[name="format"]')];
    const models = document.getElementById('local-models');
    const attach = document.getElementById('attach-brief');
    const attachText = attach.querySelector('span');
    const summary = document.getElementById('brief-summary');
    const brief = form.elements.projectBrief;
    const remove = document.getElementById('remove-brief');
    const description = document.getElementById('service-description');
    const choices = () => formats.filter(option => option.checked);
    const currentService = () => commissions.find(input => input.checked);
    let attached = null;
    let lastFormat = choices().at(-1) || formats[0];

    // Each 3:2 image has its own crop position, expressed as left/top percentages.
    // Format sizes stay fixed in CSS so all examples share exact aspect ratios.
    const shots = {
      brand: {
        web: [4, 7, 'Leave the darker side of the frame open for a headline and a link.'],
        social: [47, 3.5, 'Keep the cap and the reflection clear of story controls.'],
        square: [36.5, 5.5, 'Center the bottle for consistent spacing across a product grid.'],
        print: [40.5, 4, 'Allow a little extra space around the glass for trimming.']
      },
      portrait: {
        web: [4, 1, 'Keep the eyes near the upper third and leave room for a name.'],
        social: [43, 1, 'Frame the face and shoulders with space below for a caption.'],
        square: [33, 1, 'A close crop keeps the face legible in a small profile photo.'],
        print: [37, 1, 'Include the shoulders for a more formal portrait.']
      },
      property: {
        web: [4, 11, 'Show the full frontage and how the pool connects to the house.'],
        social: [39, 3.5, 'Use the reflection to lead the eye from the pool into the living room.'],
        square: [26, 8, 'Center the entrance so the listing reads clearly in a grid.'],
        print: [30, 5, 'Keep the roofline, windows and pool together on a brochure cover.']
      },
      event: {
        web: [4, 6, 'Keep the full instrument and the performer together in a banner.'],
        social: [44, 3.5, 'Move in on the performer’s expression and the stage light.'],
        square: [24, 7, 'Keep the hands and face in the same frame for the event recap.'],
        print: [33, 3, 'Bring the musician forward and retain the light above the stage.']
      },
      aerial: {
        web: [4, 9, 'Follow the bend in the channel to show the scale of the landscape.'],
        social: [38, 3.5, 'Let the boat’s wake draw the eye up through a vertical frame.'],
        square: [26, 8, 'Balance the boat against the two banks for a tighter composition.'],
        print: [30, 5, 'Follow the channel from the foreground to the top of the page.']
      },
      post: {
        web: [4, 10, 'Balance the warm streetlights against the cooler shadows.'],
        social: [42, 3.5, 'Use the red reflection to carry the eye down the frame.'],
        square: [22, 7, 'Keep the silver bodywork and the reflections in the same crop.'],
        print: [35, 5, 'Hold detail in the dark paint and highlights on the wet street.']
      }
    };
    const guide = study.querySelector('.crop-guide');
    const photos = [...study.querySelectorAll('[data-example]')];
    const square = formats.find(item => item.value === 'square');
    const squareLabel = square.nextElementSibling.querySelector('.format-label');
    const title = document.getElementById('frame-title');
    const note = document.getElementById('frame-note');
    let activeFormat = lastFormat;
    const formatLabel = input => input === square && currentService().value !== 'brand'
      ? 'Square' : input.dataset.label;

    function preview(input) {
      activeFormat = input;
      const [x, y, text] = shots[currentService().value][input.value];
      study.dataset.frame = input.value;
      guide.style.setProperty('--crop-left', x + '%');
      guide.style.setProperty('--crop-top', y + '%');
      title.textContent = formatLabel(input) + ' · ' + input.dataset.ratio;
      note.textContent = text;
    }

    function showPhoto() {
      const key = currentService().value;
      const photo = photos.find(image => image.dataset.example === key);
      const ready = photo.complete && photo.naturalWidth > 0;
      // Never let a late load replace the visitor's latest choice.
      study.dataset.scene = key;
      study.classList.toggle('waiting', !ready);
      photos.forEach(image => {
        const current = ready && image === photo;
        image.classList.toggle('is-current', current);
        image.setAttribute('aria-hidden', String(!current));
      });
      const status = study.querySelector('.study-status');
      status.hidden = ready;
      if (!ready) {
        status.textContent = photo.complete ? 'Preview unavailable. You can still choose your formats.' : 'Loading study…';
      }
    }
    photos.forEach(image => {
      for (const event of ['load', 'error']) {
        image.addEventListener(event, () => {
          if (image.dataset.example === currentService().value) showPhoto();
        });
      }
    });

    function updateService() {
      const selected = currentService();
      description.textContent = selected.dataset.description;
      squareLabel.textContent = formatLabel(square);
      showPhoto();
      preview(activeFormat);
      // A request for talent only applies to a new shoot.
      models.disabled = selected.value === 'post';
      if (models.disabled) models.checked = false;
      models.closest('label').hidden = models.disabled;
    }

    for (const input of commissions) {
      input.addEventListener('change', () => {
        updateService();
        track('service_select', { service_type: services.get(input.value), entry_point: 'commissions' });
      });
    }
    for (const input of formats) {
      const label = input.closest('label');
      label.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') preview(input);
      });
      input.addEventListener('focus', () => preview(input));
      input.addEventListener('change', () => {
        lastFormat = input.checked ? input : choices().at(-1) || formats[0];
        preview(lastFormat);
        track('format_select', { format: input.value, selected: input.checked ? 'yes' : 'no' });
      });
    }

    // Preview other crops on hover without changing the selected deliverables.
    planner.querySelector('.format-choices').addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') preview(lastFormat);
    });

    function clear() {
      attached = null;
      summary.hidden = true;
      brief.disabled = true;
      brief.value = '';
      document.getElementById('brief-text').textContent = '';
      attachText.textContent = 'Add to inquiry';
    }

    function reset() {
      clear();
      commissions.forEach(input => { input.checked = input.defaultChecked; });
      formats.forEach(input => { input.checked = false; });
      models.checked = false;
      updateService();
      lastFormat = formats[0];
      preview(lastFormat);
    }

    function metrics() {
      if (!attached) return { has_brief: 'no' };
      return {
        has_brief: 'yes',
        format_count: attached.formats.length,
        model_request: attached.casting ? 'yes' : 'no'
      };
    }

    attach.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (form.hasAttribute('aria-busy')) {
        event.preventDefault();
        return;
      }
      const selected = currentService();
      const outputs = choices();
      const service = services.get(selected.value);
      const casting = !models.disabled && models.checked;
      const lines = [service];
      if (outputs.length) {
        lines.push(outputs.map(input => formatLabel(input) + ' (' + input.dataset.ratio + ')').join(', '));
      }
      if (!outputs.length) lines.push('Formats to be decided');
      if (casting) lines.push('Interested in local models');
      attached = { service, formats: outputs, casting };
      brief.value = lines.join(' · ');
      brief.disabled = false;
      summary.hidden = false;
      document.getElementById('brief-text').textContent = lines.slice(1).join(' · ');
      attachText.textContent = 'Update inquiry';
      onAttach(service);
      track('brief_attach', { service_type: service, ...metrics() });
    });
    // Editing returns to the submitted choices even if the visitor explored another crop.
    document.getElementById('edit-brief').addEventListener('click', event => {
      if (!attached || form.hasAttribute('aria-busy')) {
        event.preventDefault();
        return;
      }
      commissions.forEach(input => { input.checked = services.get(input.value) === attached.service; });
      formats.forEach(input => { input.checked = attached.formats.includes(input); });
      models.checked = attached.casting;
      updateService();
      lastFormat = attached.formats.at(-1) || formats[0];
      preview(lastFormat);
    });
    remove.addEventListener('click', () => {
      track('brief_remove', metrics());
      clear();
      form.elements.serviceType.focus();
    });
    updateService();
    preview(lastFormat);
    controls.hidden = false;
    return {
      reset, metrics,
      reconcile(value) {
        if (attached && attached.service !== value) clear();
      }
    };
  }

  function initInquiry(form) {
    const fields = form.elements;
    const service = fields.serviceType;
    const message = fields.message;
    const details = form.querySelector('details');
    const submit = form.querySelector('[type="submit"]');
    const label = submit.querySelector('span');
    const submitNote = form.querySelector('.form-actions .form-note');
    const feedback = document.getElementById('metalumina-form-feedback');
    const directEmail = document.querySelector('.contact-email');
    const types = [...form.querySelectorAll('[name="inquiryType"]')].map(input => input.value);
    const services = new Map([...service.options].map(opt => [opt.dataset.service, opt.value]));
    const prompts = [
      "What's the idea? Share whatever details matter.",
      "What kind of work interests you? Tell us about any experience you’d like to share.",
      "What would you like to know?"
    ];
    let entry = 'direct';
    let started = false;
    let sending = false;
    let lastBooking = '';

    const isModel = () => service.value === services.get('talent');
    const brief = initBrief(form, services, choice => {
      service.value = choice;
      entry = 'commissions';
      syncService();
      clearFeedback();
    });
    function dimensions() {
      return {
        form_name: form.getAttribute('name'),
        inquiry_type: fields.inquiryType.value,
        service_type: service.value || 'undecided',
        entry_point: entry,
        ...brief.metrics()
      };
    }
    // One exposure per page, separate from the first real interaction.
    if ('IntersectionObserver' in window) {
      const seen = new IntersectionObserver(([item]) => {
        if (!item.isIntersecting) return;
        seen.disconnect();
        track('inquiry_view', dimensions());
      }, { rootMargin: '-90px 0px -15% 0px' });
      seen.observe(form.querySelector('.inquiry-purpose'));
    }
    function start() {
      if (started || fields._honeypot.checked) return;
      started = true;
      track('inquiry_start', dimensions());
    }
    function clearFeedback() {
      feedback.replaceChildren();
      feedback.classList.remove('has-error');
    }
    function syncPurpose() {
      const index = types.indexOf(fields.inquiryType.value);
      if (index === 1) service.value = services.get('talent');
      else if (index === 2) service.value = services.get('other');
      else if (isModel() || service.value === services.get('other')) service.value = lastBooking;
      syncService();
    }

    function syncService() {
      const modeling = isModel();
      const index = modeling ? 1 : service.value === services.get('other') ? 2 : 0;
      fields.inquiryType.value = types[index];
      if (index === 0) lastBooking = service.value;
      brief.reconcile(service.value);
      message.placeholder = prompts[index];
      form.querySelector('.model-intro').hidden = !modeling;
      form.querySelector('.service-field').hidden = index !== 0;
      form.querySelector('.prompt-label').textContent = modeling ? 'Introduce yourself' : 'Tell us about it';
      form.querySelector('.date-field').hidden = modeling;
      fields.preferredDate.disabled = modeling;
      form.classList.toggle('model-mode', modeling);
      form.querySelector('.details-title').textContent = modeling ? 'Your city and portfolio' : 'Add a date, location or link';
      form.querySelector('label[for="inquiry-link"]').textContent = modeling ? 'Portfolio or social profile' : 'Portfolio or reference link';
      fields.location.placeholder = modeling ? 'Your city' : 'City or venue';
      label.textContent = modeling ? 'Send introduction' : 'Send inquiry';
      submitNote.textContent = modeling ? 'We’ll be in touch if a project fits.' : 'We’ll reply by email.';
      if (modeling) details.open = true;
    }

    document.querySelector('.header .cta-btn')?.addEventListener('click', () => {
      if (!started && !service.value) entry = 'header';
    });
    if (service.value) syncService();
    else syncPurpose();

    form.addEventListener('input', event => {
      if (sending || event.target === fields._honeypot) return;
      clearFeedback();
      event.target.setCustomValidity('');
      if (event.target === service) syncService();
      if (event.target.name === 'inquiryType') syncPurpose();
      start();
    });
    fields.referenceLink.addEventListener('blur', () => {
      const url = fields.referenceLink.value.trim();
      if (/^[\w-]+(?:\.[\w-]+)+(?:[/?#]|$)/i.test(url)) fields.referenceLink.value = 'https://' + url;
    });
    // A previously entered optional link can be invalid even after closing the disclosure.
    form.addEventListener('invalid', event => {
      if (details.contains(event.target)) details.open = true;
    }, true);

    function showError(reason) {
      const email = document.createElement('a');
      email.href = directEmail.href;
      email.textContent = directEmail.textContent.trim();
      feedback.classList.add('has-error');
      const explanation = reason === 'timeout' || reason === 'unconfirmed'
        ? 'We couldn’t confirm delivery. Your draft is still here. You can email '
        : 'Your inquiry didn’t go through. Try again or email ';
      feedback.replaceChildren(explanation, email, '.');
      track('inquiry_error', { ...dimensions(), error_type: reason });
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (sending || fields._honeypot.checked) return;
      for (const field of [fields.namedItem('name'), message]) {
        field.setCustomValidity(field.value.trim() ? '' : 'Please enter more than spaces.');
      }
      if (!form.reportValidity()) return;
      start();
      const data = new FormData(form);
      const subject = data.get('_email.subject');
      const from = data.get('_email.from');
      for (const key of ['_email.subject', '_email.from', '_feedback.dark']) data.delete(key);
      const payload = Object.fromEntries(data);
      payload.name = payload.name.trim();
      payload.message = payload.message.trim();
      payload._email = { subject: subject + ' | ' + payload.inquiryType, from };
      payload.entryPoint = entry;
      const attribution = dimensions();

      sending = true;
      submit.disabled = true;
      label.textContent = 'Sending…';
      form.setAttribute('aria-busy', 'true');
      // Lock the submitted draft so edits made in flight cannot get erased on success.
      const controls = [...form.querySelectorAll('input:enabled, select:enabled, textarea:enabled, button[type="button"]:enabled')];
      controls.forEach(control => { control.disabled = true; });
      clearFeedback();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 18000);
      try {
        const response = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
          redirect: 'error'
        });
        if (!response.ok) {
          showError(response.status === 429 ? 'rate_limit' : 'rejected');
          return;
        }
        // Formspark returns a 200 JSON object. A proxy login or error page isn't a lead.
        const result = await response.json().catch(() => null);
        if (response.status !== 200 || !result || typeof result !== 'object' || Array.isArray(result)) {
          showError('unconfirmed');
          return;
        }
      } catch (error) {
        showError(error.name === 'AbortError' ? 'timeout' : 'network');
        return;
      } finally {
        clearTimeout(timeout);
        controls.forEach(control => { control.disabled = false; });
        form.removeAttribute('aria-busy');
        submit.disabled = false;
        label.textContent = isModel() ? 'Send introduction' : 'Send inquiry';
        sending = false;
      }

      form.reset();
      brief.reset();
      details.open = false;
      lastBooking = '';
      started = false;
      entry = 'direct';
      syncPurpose();
      const modelIntro = attribution.inquiry_type === types[1];
      feedback.textContent = modelIntro
        ? 'Thanks for introducing yourself. We’ll reach out if a project fits.'
        : 'Inquiry sent. Thanks for reaching out! We’ll reply by email.';
      track(modelIntro ? 'model_intro' : 'generate_lead', attribution);
    });
  }

  // Record destination and placement, never the mailto address or fields from the draft.
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented) return;
    if (link.dataset.lens) {
      track('portfolio_click', {
        brand: link.dataset.lens,
        placement: link.closest('footer') ? 'footer' : 'spectrum'
      });
    } else if (link.protocol === 'mailto:') {
      track('email_click', { placement: link.closest('form') ? 'form_error' : 'contact' });
    } else if (link.closest('.footer-social-links')) {
      track('social_click', { network: link.hostname, placement: 'footer' });
    } else if (link.closest('.hero-actions, .header') && link.hash && link.hash !== '#hero') {
      track('studio_cta', {
        destination: link.hash.slice(1),
        placement: link.closest('.header') ? 'header' : 'hero'
      });
    }
  });

  const toggle = document.querySelector('.mobile-nav-toggle');
  const nav = document.getElementById('navmenu');
  const links = [...nav.querySelectorAll('a')];
  const topLink = document.getElementById('scroll-top');
  const menuOpen = () => document.body.classList.contains('mobile-nav-active');
  function setMenu(open) {
    document.body.classList.toggle('mobile-nav-active', open);
    toggle.classList.toggle('bi-list', !open);
    toggle.classList.toggle('bi-x', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) links[0].focus();
  }
  toggle.addEventListener('click', () => setMenu(!menuOpen()));
  nav.addEventListener('click', event => {
    if (menuOpen() && (event.target === nav || event.target.closest('a'))) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (!menuOpen()) return;
    if (event.key === 'Escape') {
      setMenu(false);
      toggle.focus();
    } else if (event.key === 'Tab' && event.shiftKey && document.activeElement === links[0]) {
      event.preventDefault();
      toggle.focus();
    } else if (event.key === 'Tab' && !event.shiftKey && document.activeElement === toggle) {
      event.preventDefault();
      links[0].focus();
    }
  });
  matchMedia('(min-width: 1200px)').addEventListener('change', () => setMenu(false));

  const sections = [...document.querySelectorAll('main > section')];
  function updateNavigation() {
    const active = sections.find(section => section.getBoundingClientRect().bottom > 150)?.id;
    links.forEach(link => link.classList.toggle('active', link.hash === '#' + active));
    document.body.classList.toggle('scrolled', window.scrollY > 100);
    topLink.classList.toggle('active', window.scrollY > 500);
  }
  window.addEventListener('scroll', updateNavigation, { passive: true });
  window.addEventListener('resize', updateNavigation);
  updateNavigation();

  // Each decorative layer rests until its own section is visible.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(item => item.target.classList.toggle('in-view', item.isIntersecting));
    });
    document.querySelectorAll('.prism-photo, #about, #spectrum, #work, #contact, .contact-optics')
      .forEach(element => observer.observe(element));
    document.addEventListener('visibilitychange', () => {
      document.body.classList.toggle('page-hidden', document.hidden);
    });
  }
})();
