document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
        .menu-btn {
            background: transparent;
            border: 1px solid var(--line);
            color: var(--pri);
            font-size: 1.2rem;
            cursor: pointer;
            padding: 8px 14px;
            border-radius: 8px;
            margin-bottom: 12px;
            font-family: inherit;
            display: inline-block;
            float: right;
        }
        .clearfix::after {
            content: "";
            clear: both;
            display: table;
        }
        .sidebar {
            position: fixed;
            top: 0;
            right: -325px;
            width: 325px;
            height: 100%;
            background: var(--card);
            border-left: 1px solid var(--line);
            box-shadow: -5px 0 15px rgba(0,0,0,0.15);
            transition: right 0.3s ease;
            z-index: 1000;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            overflow-y: auto;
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
            padding: 12px;
            border-radius: 8px;
            border: 1px solid var(--line);
            margin-top: 8px;
        }
        .warning-box {
            background: rgba(255, 152, 0, 0.1);
            border: 1px solid #FF9800;
            color: var(--text);
            padding: 10px;
            border-radius: 6px;
            font-size: 0.9rem;
            display: none;
        }
        .print-btn {
            background: var(--pri);
            color: #fff;
            border: none;
            padding: 10px;
            border-radius: 8px;
            cursor: pointer;
            font-family: inherit;
            margin-top: auto;
        }
    `;
    document.head.appendChild(style);

    const $ = id => document.getElementById(id);

    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    const containerDiv = document.createElement('div');
    containerDiv.className = 'clearfix';

    const menuBtn = document.createElement('button');
    menuBtn.className = 'menu-btn';
    menuBtn.innerHTML = '☰ القائمة والإعدادات';
    
    containerDiv.appendChild(menuBtn);
    mainEl.prepend(containerDiv);

    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    const sidebar = document.createElement('div');
    sidebar.className = 'sidebar';
    sidebar.innerHTML = `
        <h3>الإعدادات والحفظ الطبي</h3>
        <label>الوضع
            <select id="theme_toggle">
                <option value="system">تلقائي حسب الجهاز</option>
                <option value="light">وضع نهاري (Light)</option>
                <option value="dark">وضع ليلي (Dark)</option>
            </select>
        </label>
        
        <div class="profile-card">
            <h4>حفظ النظام الحالي</h4>
            <input type="text" id="pet_name" placeholder="اسم الحيوان (مثال: بسبس)" style="margin-bottom:8px; width:90%;">
            <button id="save_pet_btn">حفظ النظام الحالي</button>
        </div>

        <label>تحميل الحالات المحفوظة
            <select id="load_pet_select">
                <option value="">اختر حالة للتحميل...</option>
            </select>
        </label>

        <label>مدة النظام (أيام)
            <input type="number" id="plan_days" value="7" min="1" max="90">
        </label>

        <div id="disease_warning" class="warning-box"></div>
        
        <button id="print_plan_btn" class="print-btn">طباعة الخطة / حفظ PDF</button>

        <button id="clear_data_btn" style="color: var(--bad); background:none; border:none; cursor:pointer; text-align:right; margin-top:20px;">مسح البيانات المحفوظة</button>
    `;
    document.body.appendChild(sidebar);

    function closeSidebar() {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        if (history.state && history.state.sidebarOpen) {
            history.back();
        }
    }

    menuBtn.onclick = () => {
        sidebar.classList.add('open');
        overlay.classList.add('active');
        history.pushState({ sidebarOpen: true }, '');
    };

    overlay.onclick = closeSidebar;

    window.addEventListener('popstate', (e) => {
        if (sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        }
    });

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

    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        $('theme_toggle').value = savedTheme;
    }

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
            c: Array.from(document.querySelectorAll('input[name="c"]:checked')).map(el => el.value),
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
        if (pets[name]) {
            if (!confirm('الاسم موجود بالفعل. هل تريد استبدال البيانات؟')) return;
        }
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

        if (data.sp) $('sp').value = data.sp;
        if (data.w) $('w').value = data.w;
        if (data.bcs) $('bcs').value = data.bcs;
        if (data.st) $('st').value = data.st;
        if (data.ph) $('ph').value = data.ph;
        if (data.days) $('plan_days').value = data.days;

        document.querySelectorAll('input[name="c"]').forEach(el => {
            el.checked = data.c && data.c.includes(el.value);
        });

        document.querySelectorAll('.k, .p, .d').forEach(el => el.hidden = true);
        if (data.c) {
            data.c.forEach(code => {
                if (code === 'ckd') document.querySelectorAll('.k').forEach(el => el.hidden = false);
                if (code === 'p') document.querySelectorAll('.p').forEach(el => el.hidden = false);
                if (code === 'd') document.querySelectorAll('.d').forEach(el => el.hidden = false);
            });
        }

        if (typeof update === 'function') update();
        closeSidebar();
    };

    $('clear_data_btn').onclick = () => {
        if (confirm('هل أنت متأكد من مسح جميع الحالات المحفوظة؟')) {
            localStorage.removeItem('saved_pets');
            updatePetSelect();
            alert('تم المسح.');
        }
    };

    $('print_plan_btn').onclick = () => {
        window.print();
    };

    const originalUpdate = typeof update === 'function' ? update : () => {};
    update = function() {
        originalUpdate();

        const days = parseInt($('plan_days').value) || 1;
        const kcalEl = document.querySelector('.big');
        if (kcalEl) {
            const rawKcal = parseFloat(kcalEl.dataset.originalKcal) || parseFloat(kcalEl.textContent);
            if (!isNaN(rawKcal)) {
                if (!kcalEl.dataset.originalKcal) kcalEl.dataset.originalKcal = rawKcal;
                kcalEl.innerHTML = `${Math.round(rawKcal * days)} <small>kcal لإجمالي ${days} أيام (${Math.round(rawKcal)} يومياً)</small>`;
            }
        }

        const ckd = document.querySelector('input[name="c"][value="ckd"]').checked;
        const p = document.querySelector('input[name="c"][value="p"]').checked;
        const d = document.querySelector('input[name="c"][value="d"]').checked;
        const warnBox = $('disease_warning');

        if (ckd && p) {
            warnBox.textContent = 'تنبيه سريري: تتطلب حالات CKD والتهاب البنكرياس مراقبة دقيقة لنسبة الدهون مع تقييد الفوسفور.';
            warnBox.style.display = 'block';
        } else if (ckd && d) {
            warnBox.textContent = 'تنبيه سريري: إدارة حالات CKD بالتزامن مع السكري تتطلب توقيتًا دقيقًا لوجبات الأنسولين.';
            warnBox.style.display = 'block';
        } else {
            warnBox.style.display = 'none';
        }
    };
});
