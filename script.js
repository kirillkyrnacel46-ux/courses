// ============== STATE ==============
let currentCat = 'all';
let courseSort = 'popular';
let viewMode = 'grid';
let visibleCount = 8;
let favCourses = JSON.parse(localStorage.getItem('favCourses') || '[]');
let currentCourse = null;
let currentPayOption = 'full';
let ptStep = 0;
let ptAnswers = [];
let ptResult = null;

// ============== NAVIGATION ==============
function showPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + name)?.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'events') renderEvents();
    if (name === 'blog') renderBlog('all');
    if (name === 'career') renderCareer();
    if (name === 'catalog') renderCatalogPage();
}

document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); showPage(el.dataset.page); });
});
document.getElementById('logoBtn').addEventListener('click', e => { e.preventDefault(); showPage('home'); });

// ============== TOAST ==============
function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}

// ============== FORMAT ==============
function fmtP(v) { return v.toLocaleString('ru') + ' ₽'; }

// ============== FAVORITES ==============
function toggleFavCourse(id) {
    const idx = favCourses.indexOf(id);
    if (idx > -1) { favCourses.splice(idx, 1); toast('Удалено из избранного'); }
    else { favCourses.push(id); toast('❤️ Добавлено в избранное!'); }
    localStorage.setItem('favCourses', JSON.stringify(favCourses));
    document.querySelectorAll(`.cc-fav[data-id="${id}"]`).forEach(b => b.classList.toggle('active', favCourses.includes(id)));
}

// ============== COURSE CARD ==============
function buildCourseCard(c) {
    const isFav = favCourses.includes(c.id);
    const card = document.createElement('div');
    card.className = 'course-card';
    card.innerHTML = `
        <div class="cc-img" style="background:${c.bg}">
            <div class="cc-img-bg">${c.emoji}</div>
            <span class="cc-level ${c.level}">${c.level === 'beginner' ? 'С нуля' : c.level === 'middle' ? 'Средний' : 'Продвинутый'}</span>
            <button class="cc-fav ${isFav ? 'active' : ''}" data-id="${c.id}" title="В избранное">${isFav ? '❤️' : '🤍'}</button>
        </div>
        <div class="cc-body">
            <div class="cc-cat">${CATEGORIES.find(cat => cat.id === c.cat)?.emoji} ${CATEGORIES.find(cat => cat.id === c.cat)?.name}</div>
            <div class="cc-title">${c.title}</div>
            <div class="cc-meta">
                <span class="cc-rating">★ ${c.rating} <span>(${c.reviews.toLocaleString('ru')})</span></span>
                <span>⏱ ${c.duration}</span>
                <span>📚 ${c.lessons} уроков</span>
                <span>👥 ${c.students.toLocaleString('ru')}</span>
            </div>
            <div class="cc-footer">
                <div><span class="cc-price">${fmtP(c.price)}</span>${c.oldPrice ? `<span class="cc-price-old">${fmtP(c.oldPrice)}</span>` : ''}</div>
                <button class="btn-buy" data-id="${c.id}">Подробнее</button>
            </div>
        </div>
    `;
    card.querySelector('.cc-fav').addEventListener('click', e => { e.stopPropagation(); toggleFavCourse(c.id); e.currentTarget.textContent = favCourses.includes(c.id) ? '❤️' : '🤍'; });
    card.querySelector('.btn-buy').addEventListener('click', e => { e.stopPropagation(); openCourseModal(c); });
    card.addEventListener('click', () => openCourseModal(c));
    return card;
}

// ============== HOME COURSES ==============
function getFilteredSorted() {
    let list = currentCat === 'all' ? [...COURSES] : COURSES.filter(c => c.cat === currentCat);
    if (courseSort === 'price-asc') list.sort((a,b) => a.price - b.price);
    else if (courseSort === 'price-desc') list.sort((a,b) => b.price - a.price);
    else if (courseSort === 'rating') list.sort((a,b) => b.rating - a.rating);
    else if (courseSort === 'duration') list.sort((a,b) => parseInt(a.duration) - parseInt(b.duration));
    else list.sort((a,b) => b.students - a.students);
    return list;
}

function renderCourses() {
    const grid = document.getElementById('coursesGrid');
    grid.innerHTML = '';
    grid.className = 'courses-grid' + (viewMode === 'list' ? ' list' : '');
    const list = getFilteredSorted().slice(0, visibleCount);
    list.forEach(c => grid.appendChild(buildCourseCard(c)));
    const total = getFilteredSorted().length;
    const btn = document.getElementById('loadMoreBtn');
    btn.style.display = visibleCount >= total ? 'none' : 'block';
}

document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCat = btn.dataset.cat;
        visibleCount = 8;
        const cat = CATEGORIES.find(c => c.id === currentCat);
        document.getElementById('coursesTitle').textContent = cat ? `${cat.emoji} ${cat.name}` : 'Все курсы и профессии';
        renderCourses();
    });
});

document.getElementById('courseSort').addEventListener('change', e => { courseSort = e.target.value; renderCourses(); });
document.getElementById('loadMoreBtn').addEventListener('click', () => { visibleCount += 4; renderCourses(); });
document.getElementById('vbGrid').addEventListener('click', () => { viewMode = 'grid'; document.getElementById('vbGrid').classList.add('active'); document.getElementById('vbList').classList.remove('active'); renderCourses(); });
document.getElementById('vbList').addEventListener('click', () => { viewMode = 'list'; document.getElementById('vbList').classList.add('active'); document.getElementById('vbGrid').classList.remove('active'); renderCourses(); });

// Category dropdown
document.querySelectorAll('.dd-item').forEach(el => {
    el.addEventListener('click', e => {
        e.preventDefault();
        currentCat = el.dataset.cat;
        visibleCount = 8;
        showPage('home');
        document.querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === currentCat));
        renderCourses();
        document.getElementById('coursesSection').scrollIntoView({ behavior: 'smooth' });
    });
});

// ============== COURSE MODAL ==============
function openCourseModal(c) {
    currentCourse = c;
    const cat = CATEGORIES.find(x => x.id === c.cat);
    document.getElementById('cmTop').innerHTML = `
        <div style="display:flex;align-items:center;gap:20px">
            <div style="width:80px;height:80px;background:rgba(255,255,255,0.1);border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:36px;flex-shrink:0">${c.emoji}</div>
            <div>
                <div style="color:rgba(255,255,255,0.5);font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">${cat?.emoji} ${cat?.name}</div>
                <h2 style="color:#fff;font-size:24px;font-weight:800;line-height:1.2;margin-bottom:8px">${c.title}</h2>
                <div style="display:flex;gap:16px;flex-wrap:wrap">
                    <span style="color:rgba(255,255,255,0.6);font-size:13px">★ <strong style="color:#ffd600">${c.rating}</strong> (${c.reviews.toLocaleString('ru')} отзывов)</span>
                    <span style="color:rgba(255,255,255,0.6);font-size:13px">👥 ${c.students.toLocaleString('ru')} студентов</span>
                    <span style="color:rgba(255,255,255,0.6);font-size:13px">⏱ ${c.duration}</span>
                </div>
            </div>
        </div>
    `;
    document.getElementById('cmMain').innerHTML = `
        <h3 style="font-size:18px;font-weight:800;margin-bottom:12px">О курсе</h3>
        <p style="color:#4a4a6a;line-height:1.8;margin-bottom:28px">${c.description}</p>
        <h3 style="font-size:18px;font-weight:800;margin-bottom:12px">Чему вы научитесь</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:28px">${c.skills.map(s => `<span style="padding:6px 14px;background:#ede9ff;color:#6c63ff;border-radius:8px;font-size:13px;font-weight:600">${s}</span>`).join('')}</div>
        <h3 style="font-size:18px;font-weight:800;margin-bottom:16px">Программа курса</h3>
        <div style="display:flex;flex-direction:column;gap:8px">
            ${c.program.map((m, i) => `<div style="display:flex;align-items:center;gap:12px;padding:12px;background:#f7f7fc;border-radius:10px"><span style="width:28px;height:28px;background:#6c63ff;color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0">${i+1}</span><span style="font-size:14px;font-weight:500">${m}</span></div>`).join('')}
        </div>
        <div style="margin-top:28px;padding:20px;background:#f0fdf4;border-radius:12px;border:1px solid #4caf50">
            <h4 style="font-size:15px;font-weight:700;color:#2e7d32;margin-bottom:8px">💼 После курса вы сможете зарабатывать</h4>
            <p style="font-size:22px;font-weight:900;color:#1b5e20">${c.salary}</p>
        </div>
    `;
    document.getElementById('cmSidebar').innerHTML = `
        <div style="margin-bottom:20px">
            <div style="font-size:28px;font-weight:900;color:#1a1a2e">${fmtP(c.price)}</div>
            ${c.oldPrice ? `<div style="font-size:14px;color:#9090b0;text-decoration:line-through">${fmtP(c.oldPrice)}</div>` : ''}
            <div style="font-size:12px;color:#00c853;font-weight:700;margin-top:4px">✅ Рассрочка без %</div>
        </div>
        <button class="btn-hero-primary" style="width:100%;padding:14px;margin-bottom:10px;font-size:15px" id="cmBuyBtn">Записаться на курс</button>
        <button style="width:100%;padding:13px;border:2px solid #6c63ff;color:#6c63ff;border-radius:12px;font-size:14px;font-weight:600;margin-bottom:20px;transition:all .2s" id="cmTrialBtn">Начать бесплатно (7 дней)</button>
        <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>📚</span><span>${c.lessons} видеоуроков</span></div>
            <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>⏱</span><span>Длительность: ${c.duration}</span></div>
            ${c.mentor ? '<div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>👨‍💼</span><span>Персональный ментор</span></div>' : ''}
            ${c.live ? '<div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>📡</span><span>Живые вебинары</span></div>' : ''}
            <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>🏆</span><span>Сертификат о профессии</span></div>
            <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>💼</span><span>Помощь с трудоустройством</span></div>
            <div style="display:flex;align-items:center;gap:10px;font-size:14px"><span>♾️</span><span>Доступ к материалам навсегда</span></div>
        </div>
        <div style="margin-top:20px;padding:14px;background:#ede9ff;border-radius:12px">
            <div style="font-size:13px;font-weight:700;color:#6c63ff;margin-bottom:6px">Следующий поток:</div>
            <div style="font-size:14px;color:#4a4a6a"><strong>20 апреля 2026</strong></div>
            <div style="font-size:12px;color:#9090b0;margin-top:4px">Осталось 12 мест</div>
        </div>
        <div style="margin-top:16px;padding:14px;background:#f7f7fc;border-radius:12px">
            <div style="display:flex;align-items:center;gap:10px">
                <div style="width:40px;height:40px;background:#6c63ff;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px">${c.teacher.split(' ').map(w=>w[0]).join('')}</div>
                <div>
                    <div style="font-size:14px;font-weight:700">${c.teacher}</div>
                    <div style="font-size:11px;color:#9090b0">${c.teacherExp}</div>
                </div>
            </div>
        </div>
    `;
    document.getElementById('cmBuyBtn').addEventListener('click', () => openPayModal(c, 'full'));
    document.getElementById('cmTrialBtn').addEventListener('click', () => openPayModal(c, 'trial'));
    document.getElementById('courseModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

document.getElementById('cmClose').addEventListener('click', () => { document.getElementById('courseModal').classList.remove('open'); document.body.style.overflow = ''; });
document.getElementById('courseModal').addEventListener('click', e => { if (e.target === document.getElementById('courseModal')) { document.getElementById('courseModal').classList.remove('open'); document.body.style.overflow = ''; } });

// ============== PAY MODAL ==============
function openPayModal(c, opt = 'full') {
    currentPayOption = opt;
    currentCourse = c;
    document.getElementById('payHeader').innerHTML = `<h3>Запись на курс</h3><p style="color:#4a4a6a;font-size:14px;margin-top:4px">${c.title}</p>`;
    document.querySelectorAll('.pay-opt').forEach(b => b.classList.toggle('active', b.dataset.pay === opt));
    renderPayOption(c, opt);
    document.getElementById('payForm').reset();
    document.getElementById('paySuccess').classList.remove('show');
    document.getElementById('payForm').style.display = 'block';
    document.getElementById('payBody').querySelector('.pay-options').style.display = 'flex';
    document.getElementById('payOptionContent').style.display = 'block';
    document.getElementById('payModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function renderPayOption(c, opt) {
    const content = document.getElementById('payOptionContent');
    const fields = document.getElementById('payFields');
    const submitBtn = document.getElementById('paySubmit');
    if (opt === 'full') {
        content.innerHTML = `<strong style="color:#1a1a2e;font-size:18px">${fmtP(c.price)}</strong> <span style="color:#9090b0;text-decoration:line-through">${fmtP(c.oldPrice)}</span><br><span style="color:#00c853;font-size:12px;font-weight:700">Скидка ${Math.round((1 - c.price/c.oldPrice)*100)}% — экономия ${fmtP(c.oldPrice - c.price)}</span>`;
        fields.innerHTML = '<input type="text" placeholder="Имя и фамилия *" required><input type="email" placeholder="Email *" required><input type="tel" placeholder="Телефон *" required>';
        submitBtn.textContent = `Оплатить ${fmtP(c.price)}`;
    } else if (opt === 'installment') {
        const monthly = Math.round(c.price / 12);
        content.innerHTML = `Рассрочка на <strong>12 месяцев</strong> без процентов<br><span style="font-size:20px;font-weight:900;color:#6c63ff">${fmtP(monthly)}/мес</span><br><span style="color:#9090b0;font-size:12px">Итого: ${fmtP(c.price)}</span>`;
        fields.innerHTML = '<input type="text" placeholder="Имя и фамилия *" required><input type="email" placeholder="Email *" required><input type="tel" placeholder="Телефон *" required>';
        submitBtn.textContent = `Оформить рассрочку (${fmtP(monthly)}/мес)`;
    } else {
        content.innerHTML = `<span style="color:#00c853;font-size:15px;font-weight:700">✅ Бесплатно</span><br><small style="color:#4a4a6a">7 дней доступа к первому модулю курса. После — оплата по желанию.</small>`;
        fields.innerHTML = '<input type="email" placeholder="Email *" required><input type="text" placeholder="Имя *" required>';
        submitBtn.textContent = 'Начать бесплатно →';
    }
}

document.querySelectorAll('.pay-opt').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.pay-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPayOption = btn.dataset.pay;
        renderPayOption(currentCourse, currentPayOption);
    });
});

document.getElementById('pmClose').addEventListener('click', () => { document.getElementById('payModal').classList.remove('open'); document.body.style.overflow = ''; });
document.getElementById('payModal').addEventListener('click', e => { if (e.target === document.getElementById('payModal')) { document.getElementById('payModal').classList.remove('open'); document.body.style.overflow = ''; } });

document.getElementById('payForm').addEventListener('submit', e => {
    e.preventDefault();
    const btn = document.getElementById('paySubmit');
    btn.textContent = 'Обрабатываем...';
    btn.classList.add('loading');
    setTimeout(() => {
        document.getElementById('payForm').style.display = 'none';
        document.getElementById('payBody').querySelector('.pay-options').style.display = 'none';
        document.getElementById('payOptionContent').style.display = 'none';
        document.getElementById('paySuccess').classList.add('show');
    }, 1500);
});

document.getElementById('closePaySuccess').addEventListener('click', () => { document.getElementById('payModal').classList.remove('open'); document.body.style.overflow = ''; });

// ============== PROF TEST ==============
function openProfTest() {
    ptStep = 0;
    ptAnswers = [];
    ptResult = null;
    renderProfTest();
    document.getElementById('profTestModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function renderProfTest() {
    const content = document.getElementById('ptContent');
    if (ptResult) {
        const course = COURSES.find(c => c.cat === ptResult) || COURSES[0];
        content.innerHTML = `
            <div class="pt-result">
                <div class="pt-result-icon">${CATEGORIES.find(c=>c.id===ptResult)?.emoji || '🎓'}</div>
                <h3>${CATEGORIES.find(c=>c.id===ptResult)?.name || 'IT-специалист'}</h3>
                <p>По итогам теста мы рекомендуем тебе начать с профессии <strong>${CATEGORIES.find(c=>c.id===ptResult)?.name}</strong>. Это направление соответствует твоим интересам и стилю работы.</p>
                <p style="margin-top:8px;color:#6c63ff;font-weight:600">Рекомендуемый курс: «${course.title}»</p>
                <button class="btn-see-courses" id="ptSeeCourse">Посмотреть курс →</button>
            </div>
        `;
        document.getElementById('ptSeeCourse').addEventListener('click', () => {
            document.getElementById('profTestModal').classList.remove('open');
            document.body.style.overflow = '';
            openCourseModal(course);
        });
        return;
    }
    const q = PROF_TEST[ptStep];
    const dots = PROF_TEST.map((_,i) => `<div class="pt-prog-dot ${i < ptStep ? 'done' : ''}"></div>`).join('');
    content.innerHTML = `
        <div class="pt-progress">${dots}</div>
        <div class="pt-question">${q.q}</div>
        <div class="pt-sub">${q.sub}</div>
        <div class="pt-options">
            ${q.opts.map((o,i) => `<button class="pt-option" data-idx="${i}">${o}</button>`).join('')}
        </div>
    `;
    content.querySelectorAll('.pt-option').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx);
            ptAnswers.push(q.results[idx]);
            ptStep++;
            if (ptStep >= PROF_TEST.length) {
                const freq = {};
                ptAnswers.forEach(a => freq[a] = (freq[a]||0)+1);
                ptResult = Object.keys(freq).sort((a,b) => freq[b]-freq[a])[0];
            }
            renderProfTest();
        });
    });
}

document.getElementById('ptClose').addEventListener('click', () => { document.getElementById('profTestModal').classList.remove('open'); document.body.style.overflow = ''; });
document.getElementById('profTestModal').addEventListener('click', e => { if (e.target === document.getElementById('profTestModal')) { document.getElementById('profTestModal').classList.remove('open'); document.body.style.overflow = ''; } });
document.getElementById('profTestBtn').addEventListener('click', openProfTest);
document.getElementById('heroProfBtn').addEventListener('click', openProfTest);
document.getElementById('heroStartBtn').addEventListener('click', () => { document.getElementById('coursesSection').scrollIntoView({ behavior: 'smooth' }); });

// ============== AUTH MODAL ==============
document.getElementById('loginBtn').addEventListener('click', () => { document.getElementById('authModal').classList.add('open'); });
document.getElementById('registerBtn').addEventListener('click', () => {
    document.getElementById('authModal').classList.add('open');
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.auth === 'reg'));
    document.getElementById('authLoginForm').style.display = 'none';
    document.getElementById('authRegForm').style.display = 'block';
});
document.getElementById('authClose').addEventListener('click', () => document.getElementById('authModal').classList.remove('open'));
document.getElementById('authModal').addEventListener('click', e => { if (e.target === document.getElementById('authModal')) document.getElementById('authModal').classList.remove('open'); });
document.querySelectorAll('.auth-tab').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.auth === btn.dataset.auth));
        document.getElementById('authLoginForm').style.display = btn.dataset.auth === 'login' ? 'block' : 'none';
        document.getElementById('authRegForm').style.display = btn.dataset.auth === 'reg' ? 'block' : 'none';
    });
});
document.getElementById('doLogin').addEventListener('click', () => { toast('👋 Добро пожаловать!'); document.getElementById('authModal').classList.remove('open'); });
document.getElementById('doRegister').addEventListener('click', () => { toast('✅ Аккаунт создан! Проверьте email.'); document.getElementById('authModal').classList.remove('open'); });

// ============== SEARCH ==============
document.getElementById('hdrSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        const q = e.target.value.toLowerCase();
        const found = COURSES.filter(c => c.title.toLowerCase().includes(q) || c.skills.some(s => s.toLowerCase().includes(q)));
        if (found.length > 0) { openCourseModal(found[0]); }
        else { toast('Курс не найден. Попробуйте другой запрос.'); }
    }
});

// ============== EVENTS ==============
function renderEvents() {
    const grid = document.getElementById('eventsGrid');
    grid.innerHTML = '';
    EVENTS.forEach(ev => {
        const el = document.createElement('div');
        el.className = 'event-card';
        el.innerHTML = `
            <div class="ev-img" style="background:${ev.bg}">${ev.emoji}</div>
            <div class="ev-body">
                <div class="ev-date">📅 ${ev.date}</div>
                <div class="ev-title">${ev.title}</div>
                <div class="ev-desc">${ev.desc}</div>
                <div class="ev-footer">
                    <span class="ev-free">${ev.free ? '🟢 Бесплатно' : '💛 Платное'}</span>
                    <button class="btn-ev" onclick="toast('✅ Вы зарегистрированы!')">Зарегистрироваться</button>
                </div>
            </div>
        `;
        grid.appendChild(el);
    });
}

// ============== BLOG ==============
let currentBlogCat = 'all';
function renderBlog(cat) {
    currentBlogCat = cat;
    document.querySelectorAll('.blog-cat-btn').forEach(b => b.classList.toggle('active', b.dataset.bc === cat));
    const grid = document.getElementById('blogGrid');
    grid.innerHTML = '';
    const list = cat === 'all' ? BLOG_POSTS : BLOG_POSTS.filter(p => p.cat === cat);
    list.forEach(p => {
        const el = document.createElement('div');
        el.className = 'blog-card';
        el.innerHTML = `
            <div class="bc-img" style="background:${p.bg}">${p.emoji}</div>
            <div class="bc-body">
                <div class="bc-tag">${p.tag}</div>
                <div class="bc-title">${p.title}</div>
                <div class="bc-excerpt">${p.excerpt}</div>
                <div class="bc-footer"><span>${p.date}</span><span>${p.readTime} чтения</span></div>
            </div>
        `;
        el.addEventListener('click', () => toast('📖 Открываем статью...'));
        grid.appendChild(el);
    });
}

document.querySelectorAll('.blog-cat-btn').forEach(b => b.addEventListener('click', () => renderBlog(b.dataset.bc)));

// ============== CAREER ==============
function renderCareer() {
    const list = document.getElementById('vacanciesList');
    list.innerHTML = '';
    VACANCIES.forEach(v => {
        const el = document.createElement('div');
        el.className = 'vacancy-card';
        el.innerHTML = `
            <div class="vc-logo">${v.logo}</div>
            <div class="vc-info">
                <div class="vc-title">${v.title}</div>
                <div class="vc-company">${v.company} • ${v.exp}</div>
                <div class="vc-tags">${v.tags.map(t => `<span class="vc-tag">${t}</span>`).join('')}</div>
            </div>
            <div class="vc-right">
                <div class="vc-salary">${v.salary}</div>
                <div class="vc-city">📍 ${v.city}</div>
                <button class="btn-apply-vc" onclick="toast('✅ Отклик отправлен!')">Откликнуться</button>
            </div>
        `;
        list.appendChild(el);
    });
}

// ============== CATALOG PAGE ==============
function renderCatalogPage(catFilter = 'all') {
    const title = catFilter === 'all' ? 'Все курсы и профессии' : CATEGORIES.find(c=>c.id===catFilter)?.name || 'Курсы';
    document.getElementById('catalogPageTitle').textContent = title;
    const sidebar = document.getElementById('catFilter');
    sidebar.innerHTML = `<label><input type="checkbox" ${catFilter==='all'?'checked':''} data-cf="all"> Все</label>` +
        CATEGORIES.map(c => `<label><input type="checkbox" ${catFilter===c.id?'checked':''} data-cf="${c.id}"> ${c.emoji} ${c.name}</label>`).join('');
    const list = catFilter === 'all' ? COURSES : COURSES.filter(c => c.cat === catFilter);
    document.getElementById('catCount').textContent = `Найдено ${list.length} курсов`;
    const grid = document.getElementById('catalogGrid');
    grid.innerHTML = '';
    list.forEach(c => grid.appendChild(buildCourseCard(c)));
}

// ============== SUCCESS STORIES ==============
function renderSuccessStories() {
    const grid = document.getElementById('successGrid');
    if (!grid) return;
    SUCCESS_STORIES.forEach(s => {
        const el = document.createElement('div');
        el.className = 'success-card';
        el.innerHTML = `
            <div class="sc-top">
                <div class="sc-avatar" style="background:${s.avatarBg}">${s.initials}</div>
                <div>
                    <div class="sc-name">${s.name}</div>
                    <div class="sc-course">Курс: ${s.course}</div>
                </div>
            </div>
            <div class="sc-story">«${s.story}»</div>
            <div class="sc-result">
                <div class="sc-r"><strong>${s.beforeSalary}</strong><span>Зарплата до</span></div>
                <div class="sc-r"><strong>→</strong></div>
                <div class="sc-r"><strong>${s.afterSalary}</strong><span>Зарплата после</span></div>
                <div class="sc-r"><strong>${s.timeToJob}</strong><span>До трудоустройства</span></div>
            </div>
        `;
        grid.appendChild(el);
    });
}

// ============== ABOUT FORM ==============
document.getElementById('aboutContactForm').addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('aboutFormOk').classList.add('show');
    e.target.reset();
});

// ============== APPLY FILTERS (catalog page) ==============
document.getElementById('applyFiltersBtn').addEventListener('click', () => {
    const maxPrice = Number(document.getElementById('priceRange').value);
    let list = COURSES.filter(c => c.price <= maxPrice);
    const lvl = document.querySelector('input[name="level"]:checked')?.value;
    if (lvl && lvl !== 'all') list = list.filter(c => c.level === lvl);
    if (document.getElementById('fMentor').checked) list = list.filter(c => c.mentor);
    if (document.getElementById('fLive').checked) list = list.filter(c => c.live);
    document.getElementById('catCount').textContent = `Найдено ${list.length} курсов`;
    const grid = document.getElementById('catalogGrid');
    grid.innerHTML = '';
    list.forEach(c => grid.appendChild(buildCourseCard(c)));
});

document.getElementById('resetFiltersBtn').addEventListener('click', () => {
    document.getElementById('priceRange').value = 150000;
    document.getElementById('priceRangeVal').textContent = '150 000 ₽';
    renderCatalogPage('all');
});

document.getElementById('priceRange').addEventListener('input', e => {
    const v = Number(e.target.value);
    document.getElementById('priceRangeVal').textContent = v.toLocaleString('ru') + ' ₽';
});

document.getElementById('catSort').addEventListener('change', e => {
    const sort = e.target.value;
    const grid = document.getElementById('catalogGrid');
    const cards = Array.from(grid.children);
    const sorted = COURSES.slice();
    if (sort === 'price-asc') sorted.sort((a,b) => a.price - b.price);
    else if (sort === 'price-desc') sorted.sort((a,b) => b.price - a.price);
    else if (sort === 'rating') sorted.sort((a,b) => b.rating - a.rating);
    grid.innerHTML = '';
    sorted.forEach(c => grid.appendChild(buildCourseCard(c)));
});

// ============== INIT ==============
renderCourses();
renderSuccessStories();
