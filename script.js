const projects = [
  {
    id: 'mektep-sozdik',
    name: 'Mektep.Sozdik',
    author: 'Адиль Хамит',
    category: 'EdTech',
    description:
      'Цифровая экосистема для школ: интеллектуальный словарь терминов, ассистент по учебным материалам и инструменты для преподавателей.',
    featured: true,
  },
  {
    id: 'agrovision-ai',
    name: 'AgroVision AI',
    author: 'Команда GreenData',
    category: 'AgriTech',
    description:
      'Платформа мониторинга полей на базе спутниковых снимков и ИИ для повышения урожайности и снижения расходов фермеров.',
  },
  {
    id: 'qalamflow',
    name: 'QalamFlow',
    author: 'Сания Токтар',
    category: 'Productivity',
    description:
      'Сервис совместной работы для креативных команд с живыми mind-map досками и автоматическим резюме встреч.',
  },
  {
    id: 'medlink-kids',
    name: 'MedLink Kids',
    author: 'HealthCore Lab',
    category: 'HealthTech',
    description:
      'Телемедицинский сервис для родителей: быстрые онлайн-консультации педиатров и персональные рекомендации по развитию ребенка.',
  },
  {
    id: 'charge-step',
    name: 'ChargeStep',
    author: 'Arman & Co',
    category: 'CleanTech',
    description:
      'Умная сеть зарядных станций для электромобилей с предиктивной аналитикой и единым мобильным кошельком.',
  },
  {
    id: 'neurohr',
    name: 'NeuroHR Match',
    author: 'TalentForge',
    category: 'HRTech',
    description:
      'Система подбора сотрудников, оценивающая soft-skills и культурную совместимость на основе поведенческой аналитики.',
  },
  {
    id: 'citypulse',
    name: 'CityPulse',
    author: 'Urban Dynamics',
    category: 'Smart City',
    description:
      'Платформа для городских администраций: прогноз пробок, качество воздуха и визуальная карта приоритетных зон развития.',
  },
  {
    id: 'finpilot',
    name: 'FinPilot',
    author: 'Amanzhol Dev Team',
    category: 'FinTech',
    description:
      'Личный финансовый навигатор для малого бизнеса с автоматизацией отчётов, налоговым календарём и cashflow-прогнозом.',
  },
  {
    id: 'langmate-vr',
    name: 'LangMate VR',
    author: 'Steppe Reality',
    category: 'XR / EdTech',
    description:
      'Изучение языков в VR-среде с иммерсивными сценариями общения и адаптивным уровнем сложности.',
  },
  {
    id: 'ecopack-loop',
    name: 'EcoPack Loop',
    author: 'ZeroWaste Factory',
    category: 'Sustainability',
    description:
      'Маркетплейс оборотной упаковки для кафе и доставки: трекинг циклов использования и аналитика сокращения отходов.',
  },
];

const votesKey = 'startup-voice-votes';
const selectedVoteKey = 'startup-voice-selected';
const verifiedPhoneKey = 'startup-voice-verified-phone';
const verificationCodeKey = 'startup-voice-code';

const projectsContainer = document.getElementById('projects');
const template = document.getElementById('projectTemplate');
const totalVotesElement = document.getElementById('totalVotes');
const toast = document.getElementById('toast');
const verificationPanel = document.getElementById('verificationPanel');
const phoneForm = document.getElementById('phoneForm');
const codeForm = document.getElementById('codeForm');
const phoneInput = document.getElementById('phoneInput');
const codeInput = document.getElementById('codeInput');
const codeHint = document.getElementById('codeHint');

const voteState = loadVotes();

renderProjects();
updateVerificationUI();
updateVoteUI();

phoneForm.addEventListener('submit', handleSendCode);
codeForm.addEventListener('submit', handleVerifyCode);

function loadVotes() {
  const savedVotes = localStorage.getItem(votesKey);

  if (savedVotes) {
    return JSON.parse(savedVotes);
  }

  const initialVotes = projects.reduce((acc, project) => {
    acc[project.id] = Math.floor(Math.random() * 20) + 12;
    return acc;
  }, {});

  saveVotes(initialVotes);
  return initialVotes;
}

function saveVotes(votes) {
  localStorage.setItem(votesKey, JSON.stringify(votes));
}

function renderProjects() {
  projects.forEach((project) => {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.project-card');

    card.dataset.id = project.id;

    if (project.featured) {
      card.classList.add('featured');
    }

    clone.querySelector('.project-name').textContent = project.name;
    clone.querySelector('.project-author').textContent = `Автор: ${project.author}`;
    clone.querySelector('.project-category').textContent = project.category;
    clone.querySelector('.project-description').textContent = project.description;

    const voteButton = clone.querySelector('.vote-button');
    voteButton.addEventListener('click', () => handleVote(project.id));

    projectsContainer.appendChild(clone);
  });
}

function normalizePhone(phone) {
  return phone.replace(/[^\d+]/g, '');
}

function isValidPhone(phone) {
  const cleaned = normalizePhone(phone);
  return /^\+?\d{10,15}$/.test(cleaned);
}

function handleSendCode(event) {
  event.preventDefault();

  const phone = phoneInput.value.trim();

  if (!isValidPhone(phone)) {
    codeHint.textContent = 'Введите корректный номер телефона в международном формате.';
    codeHint.classList.add('error');
    codeForm.classList.remove('hidden');
    return;
  }

  const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
  localStorage.setItem(verificationCodeKey, verificationCode);
  localStorage.setItem('startup-voice-phone-pending', normalizePhone(phone));

  codeHint.textContent = `Код отправлен на номер ${phone}. (Демо-код: ${verificationCode})`;
  codeHint.classList.remove('error');
  codeForm.classList.remove('hidden');
  codeInput.focus();
  showToast('SMS-код отправлен. Подтвердите номер.');
}

function handleVerifyCode(event) {
  event.preventDefault();

  const enteredCode = codeInput.value.trim();
  const expectedCode = localStorage.getItem(verificationCodeKey);

  if (!expectedCode) {
    codeHint.textContent = 'Сначала запросите код подтверждения.';
    codeHint.classList.add('error');
    return;
  }

  if (enteredCode !== expectedCode) {
    codeHint.textContent = 'Неверный код. Попробуйте ещё раз.';
    codeHint.classList.add('error');
    return;
  }

  const pendingPhone = localStorage.getItem('startup-voice-phone-pending');

  localStorage.setItem(verifiedPhoneKey, pendingPhone || phoneInput.value.trim());
  localStorage.removeItem(verificationCodeKey);
  localStorage.removeItem('startup-voice-phone-pending');

  updateVerificationUI(true);
  showToast('Номер подтверждён. Голосование открыто!');
}

function updateVerificationUI(justVerified = false) {
  const verifiedPhone = localStorage.getItem(verifiedPhoneKey);

  if (verifiedPhone) {
    verificationPanel.innerHTML = `
      <h2>Проверка участника пройдена ✅</h2>
      <p>Номер <strong>${verifiedPhone}</strong> подтвержден. Вы можете проголосовать только один раз.</p>
    `;
    projectsContainer.classList.remove('locked');

    if (justVerified) {
      window.scrollTo({ top: verificationPanel.offsetTop + 160, behavior: 'smooth' });
    }

    return;
  }

  projectsContainer.classList.add('locked');
}

function handleVote(projectId) {
  const verifiedPhone = localStorage.getItem(verifiedPhoneKey);

  if (!verifiedPhone) {
    showToast('Сначала подтвердите номер телефона.');
    return;
  }

  const alreadySelected = localStorage.getItem(selectedVoteKey);

  if (alreadySelected && alreadySelected !== projectId) {
    showToast('Вы уже проголосовали. Разрешен только один голос.');
    return;
  }

  if (!alreadySelected) {
    voteState[projectId] += 1;
    localStorage.setItem(selectedVoteKey, projectId);
    saveVotes(voteState);
    showToast('Спасибо! Ваш голос учтён 🎉');
  } else {
    showToast('Ваш голос уже сохранён за этим проектом.');
  }

  updateVoteUI();
}

function updateVoteUI() {
  const totalVotes = Object.values(voteState).reduce((sum, value) => sum + value, 0);
  totalVotesElement.textContent = totalVotes;

  const cards = document.querySelectorAll('.project-card');
  const selected = localStorage.getItem(selectedVoteKey);
  const verifiedPhone = localStorage.getItem(verifiedPhoneKey);

  cards.forEach((card) => {
    const id = card.dataset.id;
    const votes = voteState[id];
    const ratio = totalVotes === 0 ? 0 : (votes / totalVotes) * 100;

    card.querySelector('.progress-fill').style.width = `${ratio.toFixed(2)}%`;
    card.querySelector('.progress-text').textContent = `${votes} голосов • ${ratio.toFixed(1)}%`;

    const button = card.querySelector('.vote-button');
    button.disabled = !verifiedPhone || Boolean(selected && selected !== id);

    if (selected === id) {
      button.classList.add('voted');
      button.textContent = 'Ваш выбор';
    } else {
      button.classList.remove('voted');
      button.textContent = verifiedPhone ? 'Проголосовать' : 'Доступно после проверки';
    }
  });
}

let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 1800);
}
