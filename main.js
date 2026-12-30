(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
    nav.classList.remove('is-open');
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  const cards = [...document.querySelectorAll('.project-card')];
  const dialog = document.querySelector('.gallery-dialog');
  const modalImage = dialog.querySelector('.dialog-image');
  const modalTitle = dialog.querySelector('.dialog-title');
  const modalCount = dialog.querySelector('.dialog-count');
  const projectData = cards.map(card => ({
    title: card.querySelector('.project-meta strong').textContent,
    image: card.querySelector('img').src,
    alt: card.querySelector('img').alt
  }));
  let currentProject = 0;
  const showProject = index => {
    currentProject = (index + projectData.length) % projectData.length;
    const project = projectData[currentProject];
    modalImage.src = project.image.replace(/w=\d+/, 'w=2200');
    modalImage.alt = project.alt;
    modalTitle.textContent = project.title;
    modalCount.textContent = `${String(currentProject + 1).padStart(2, '0')} / ${String(projectData.length).padStart(2, '0')}`;
  };
  cards.forEach(card => card.addEventListener('click', () => {
    showProject(Number(card.dataset.project));
    dialog.showModal();
  }));
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.dialog-prev').addEventListener('click', () => showProject(currentProject - 1));
  dialog.querySelector('.dialog-next').addEventListener('click', () => showProject(currentProject + 1));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showProject(currentProject - 1);
    if (event.key === 'ArrowRight') showProject(currentProject + 1);
  });

  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const requiredFields = [...form.querySelectorAll('[required]')];
  const contactField = form.elements.namedItem('contact');
  const isValidContact = value => {
    const contact = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z0-9-]{2,}$/;
    if (emailPattern.test(contact)) return true;
    const phone = contact.replace(/[()\s.-]/g, '');
    return /^\+?\d{10,15}$/.test(phone);
  };
  requiredFields.forEach(field => field.addEventListener('input', () => {
    field.removeAttribute('aria-invalid');
    if (status.textContent) status.textContent = '';
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    let firstInvalid = null;
    let hasMissingRequiredField = false;
    let hasInvalidContact = false;
    requiredFields.forEach(field => {
      const empty = !field.value.trim();
      const invalidContact = field === contactField && !empty && !isValidContact(field.value);
      const invalid = empty || invalidContact;
      field.setAttribute('aria-invalid', String(invalid));
      if (empty) hasMissingRequiredField = true;
      if (invalidContact) hasInvalidContact = true;
      if (invalid && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      status.textContent = hasMissingRequiredField
        ? 'Заполните обязательные поля, отмеченные звёздочкой.'
        : hasInvalidContact
          ? 'Укажите корректный e-mail или номер телефона (от 10 до 15 цифр).'
          : 'Проверьте заполнение формы.';
      firstInvalid.focus();
      return;
    }
    status.textContent = 'Спасибо! Демонстрационная форма заполнена. Данные не отправлялись.';
    form.reset();
    requiredFields.forEach(field => field.removeAttribute('aria-invalid'));
  });
})();
