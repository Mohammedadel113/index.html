/* إضافة القائمة الجانبية والواجهة */
const style = document.createElement('style');
style.textContent = `
    .menu-btn {
        background: transparent;
        border: 1px solid var(--line);
        color: var(--pri);
        font-size: 1.2rem;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 8px;
        margin-bottom: 10px;
    }
    .sidebar {
        position: fixed;
        top: 0;
        right: -300px;
        width: 300px;
        height: 100%;
        background: var(--card);
        border-left: 1px solid var(--line);
        box-shadow: -5px 0 15px rgba(0,0,0,0.1);
        transition: right 0.3s ease;
        z-index: 1000;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    .sidebar.open {
        right: 0;
    }
    .sidebar-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: none;
        z-index: 900;
    }
    .sidebar-overlay.active {
        display: block;
    }
    .profile-card {
        background: var(--bg);
        padding: 10px;
        border-radius: 8px;
        margin-top: 10px;
    }
`;
document.head.appendChild(style);

const $ = id => document.getElementById(id);

// إنشاء زر القائمة والقائمة الجانبية
const menuBtn = document.createElement('button');
menuBtn.className = 'menu-btn';
menuBtn.innerHTML = '☰ القائمة والإعدادات';
document.querySelector('main').prepend(menuBtn);

const overlay = document.createElement('div');
overlay.className = 'sidebar-overlay';
document.body.appendChild(overlay);

const sidebar = document.createElement('div');
sidebar.className = 'sidebar';
sidebar.innerHTML = `
    <h3>الإعدادات والحفظ</h3>
    <label>الوضع
        <select id="theme_toggle">
            <option value="system">تلقائي حسب الجهاز</option>
            <option value="light">وضع نهاري (Light)</option>
            <option value="dark">وضع ليلي (Dark)</option>
        </select>
    </label>
    <div class="profile-card">
        <h4>حفظ حالة القطة/الكلب</h4>
        <input type="text" id="pet_name" placeholder="اسم الحيوان (مثال: بسبس)" style="margin-bottom:8px;">
        <button id="save_pet_btn">حفظ النظام الحالي</button>
    </div>
    <label>تحميل ملف محفوظ
        <select id="load_pet_select">
            <option value="">اختر حالة للحميل...</option>
        </select>
    </label>
    <label>مدة النظام (أيام)
        <input type="number" id="plan_days" value="7" min="1" max="90">
    </label>
    <button id="clear_data_btn" style="color: var(--bad);">مسح البيانات المحفوظة</button>
`;
document.body.appendChild(sidebar);

menuBtn.onclick = () => {
    sidebar.classList.add('open');
    overlay.classList.add('active');
};

overlay.onclick = () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
};

// التحكم في الوضع الليلي/النهاري
$('theme_toggle').onchange = (e) => {
    const val = e.target.value;
    if (val === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    } else if (val === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
        localStorage.removeItem('theme');
    }
};

// تطبيق الوضع المحفوظ سابقاً
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
    $('theme_toggle').value = savedTheme;
}

// حفظ الحالات (Profiles) في LocalStorage
function getSavedPets() {
    try {
        return JSON.parse(localStorage.getItem('saved_pets') || '{}');
    } catch {
        return {};
    }
}

function updatePetSelect() {
    const pets = getSavedPets();
    const select = $('load_pet_select');
    select.innerHTML = '<option value="">اختر حالة للتحميل...</option>';
    Object.keys(pets).forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.text = name;
        select.appendChild(option);
    });
}
updatePetSelect();

$('save_pet_btn').onclick = () => {
    const name = $('pet_name').value.trim();
    if (!name) {
        alert('يرجى كتابة اسم الحيوان أولاً.');
        return;
    }
    const currentData = {
        sp: $('sp').value,
        w: $('w').value,
        bcs: $('bcs').value,
        c: $('c').value,
        st: $('st').value,
        ph: $('ph').value,
        pr: $('pr').checked,
        neu: $('neu').value,
        fk: $('fk').value,
        fm: $('fm').value,
        fp: $('fp').value,
        fph: $('fph').value,
        fc: $('fc').value,
        days: $('plan_days').value
    };
    
    const pets = getSavedPets();
    pets[name] = currentData;
    localStorage.setItem('saved_pets', JSON.stringify(pets));
    alert('تم حفظ نظام ' + name + ' بنجاح!');
    updatePetSelect();
};

$('load_pet_select').onchange = (e) => {
    const name = e.target.value;
    if (!name) return;
    const pets = getSavedPets();
    const data = pets[name];
    if (!data) return;

    Object.entries(data).forEach(([id, val]) => {
        const el = $(id);
        if (!el) return;
        if (id === 'pr') el.checked = val;
        else el.value = val;
    });
    
    // إخفاء/إظهار حقول الكلى
    if (data.c && data.c.includes('ckd')) {
        document.querySelectorAll('.k').forEach(el => el.hidden = false);
    } else {
        document.querySelectorAll('.k').forEach(el => el.hidden = true);
    }
    
    if (typeof update === 'function') update();
};

$('clear_data_btn').onclick = () => {
    if (confirm('هل أنت متأكد من مسح جميع الحالات المحفوظة؟')) {
        localStorage.removeItem('saved_pets');
        updatePetSelect();
        alert('تم المسح.');
    }
};

// تعديل دالة update القديمة لتأخذ عدد الأيام في الاعتبار
const originalUpdate = typeof update === 'function' ? update : () => {};
update = function() {
    originalUpdate();
    const days = parseInt($('plan_days').value) || 1;
    const kcalEl = document.querySelector('.big');
    if (kcalEl && !kcalEl.dataset.multiplied) {
        const dailyKcal = parseInt(kcalEl.textContent);
        if (!isNaN(dailyKcal)) {
            kcalEl.innerHTML = `${dailyKcal * days} <small>kcal لإجمالي ${days} أيام (${dailyKcal} يومياً)</small>`;
            kcalEl.dataset.multiplied = "true";
        }
    }
};
