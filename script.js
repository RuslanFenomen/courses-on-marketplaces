// ====== Настройки ======
// Если есть адрес для приема заявок (Formspree, Make, Google Apps Script и т.п.), вставьте сюда.
// Пока пусто: окно работает как демо, данные никуда не отправляются.
const SEND_URL = '';

const overlay = document.getElementById('overlay');
const form = document.getElementById('lead-form');
const thanks = document.getElementById('thanks');
const errorBox = document.getElementById('form-error');
const tariffSelect = document.getElementById('f-tariff');
const nameInput = document.getElementById('f-name');
const phoneInput = document.getElementById('f-phone');
let lastFocused = null;

function openModal(tariff) {
  lastFocused = document.activeElement;
  form.hidden = false;
  thanks.hidden = true;
  errorBox.hidden = true;
  if (tariff) tariffSelect.value = tariff;
  overlay.hidden = false;
  document.body.classList.add('lock');
  nameInput.focus();
}

function closeModal() {
  overlay.hidden = true;
  document.body.classList.remove('lock');
  if (lastFocused) lastFocused.focus();
}

document.querySelectorAll('[data-open-modal]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.dataset.tariff));
});
document.querySelectorAll('[data-close-modal]').forEach(btn => {
  btn.addEventListener('click', closeModal);
});
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) closeModal(); });

// Фото: если файла нет, остаётся заглушка с подписью
document.querySelectorAll('.photo img, .shot img').forEach(img => {
  img.addEventListener('error', () => img.remove());
});

// Простая проверка телефона: минимум 9 цифр
function validPhone(value) {
  return value.replace(/\D/g, '').length >= 9;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  nameInput.classList.remove('invalid');
  phoneInput.classList.remove('invalid');
  errorBox.hidden = true;

  if (nameInput.value.trim().length < 2) {
    nameInput.classList.add('invalid');
    errorBox.textContent = 'Введите ваше имя';
    errorBox.hidden = false;
    nameInput.focus();
    return;
  }
  if (!validPhone(phoneInput.value)) {
    phoneInput.classList.add('invalid');
    errorBox.textContent = 'Введите номер телефона, например +998 90 123 45 67';
    errorBox.hidden = false;
    phoneInput.focus();
    return;
  }

  const data = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    tariff: tariffSelect.value
  };

  if (SEND_URL) {
    try {
      const res = await fetch(SEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error('bad response');
    } catch (err) {
      errorBox.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз.';
      errorBox.hidden = false;
      return;
    }
  }

  form.hidden = true;
  thanks.hidden = false;
  form.reset();
});
