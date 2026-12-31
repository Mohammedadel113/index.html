
(() => {
    'use strict';

    function initializeMedicalSidebar() {

        // منع تشغيل الكود أكثر من مرة
        if (document.getElementById('medical_sidebar')) return;

        const $ = id => document.getElementById(id);

        const mainEl = document.querySelector('main');
        if (!mainEl) {
            console.warn('Medical sidebar: عنصر main غير موجود.');
            return;
        }

        // =====================================
        // 1. CSS
        // =====================================

        const style = document.createElement('style');

        style.textContent = `
            .menu-container {
                display: flex;
                justify-content: flex-end;
                margin-bottom: 15px;
            }

            .menu-btn {
                background: transparent;
                border: 1px solid var(--line);
                color: var(--pri);
                font-size: 1.2rem;
                cursor: pointer;
                padding: 10px 18px;
                border-radius: 10px;
                font-family: inherit;
                display: inline-flex;
                align-items: center;
                gap: 8px;
            }

            .sidebar {
                position: fixed;
                top: 0;
                right: -380px;
                width: 340px;
                max-width: 90vw;
                height: 100%;
                height: 100dvh;
                box-sizing: border-box;
                background: var(--card);
                border-left: 1px solid var(--line);
                box-shadow: -5px 0 20px rgba(0,0,0,0.2);
                transition: right 0.3s ease;
                z-index: 1000;
                padding: 24px;
                display: flex;
                flex-direction: column;
                gap: 16px;
                overflow-y: auto;
                text-align: right;
            }

            .sidebar.open {
                right: 0;
            }

            .sidebar-overlay {
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.5);
                display: none;
                z-index: 900;
            }

            .sidebar-overlay.active {
                display: block;
            }

            .sidebar-close {
                align-self: flex-start;
                background: transparent;
                color: var(--text);
                border: 1px solid var(--line);
                border-radius: 8px;
                padding: 7px 12px;
                cursor: pointer;
                font-family: inherit;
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
                padding: 12px;
                border-radius: 8px;
                cursor: pointer;
                font-family: inherit;
                margin-top: auto;
                font-weight: bold;
            }

            .sidebar label {
                display: block;
                margin-bottom: 6px;
            }

            .sidebar select,
            .sidebar input {
                width: 100%;
                padding: 8px;
                box-sizing: border-box;
                border-radius: 6px;
                border: 1px solid var(--line);
                background: var(--bg);
                color: var(--text);
                font-family: inherit;
            }

            .sidebar button:focus-visible,
            .menu-btn:focus-visible {
                outline: 2px solid var(--pri);
                outline-offset: 3px;
            }

            @media print {
                .menu-container,
                .sidebar,
                .sidebar-overlay {
                    display: none !important;
                }

                body {
                    background: white !important;
                    color: black !important;
                }
            }

            @media (prefers-reduced-motion: reduce) {
                .sidebar {
                    transition: none;
                }
            }
        `;

        document.head.appendChild(style);

        // =====================================
        // 2. إنشاء القائمة
        // =====================================

        const containerDiv = document.createElement('div');
        containerDiv.className = 'menu-container';

        const menuBtn = document.createElement('button');
        menuBtn.className = 'menu-btn';
        menuBtn.type = 'button';
        menuBtn.textContent = 'القائمة والإعدادات ☰';
        menuBtn.setAttribute('aria-label', 'فتح القائمة والإعدادات');

        containerDiv.appendChild(menuBtn);
        mainEl.prepend(containerDiv);

        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        document.body.appendChild(overlay);

        const sidebar = document.createElement('div');
        sidebar.className = 'sidebar';
        sidebar.id = 'medical_sidebar';
        sidebar.setAttribute('role', 'dialog');
        sidebar.setAttribute('aria-label', 'الإعدادات والحفظ الطبي');
        sidebar.setAttribute('aria-modal', 'true');

        sidebar.innerHTML = `
            <button type="button"
                class="sidebar-close"
                id="close_sidebar_btn">
                ✕ إغلاق
            </button>

            <h3 style="text-align:center; margin-bottom:10px;">
                الإعدادات والحفظ الطبي
            </h3>

            <label>
                تحميل الحالات المحفوظة
                <select id="load_pet_select">
                    <option value="">اختر حالة للتحميل...</option>
                </select>
            </label>

            <div class="profile-card">
                <h4>حفظ النظام الحالي</h4>

                <input
                    type="text"
                    id="pet_name"
                    maxlength="100"
                    placeholder="اسم الحيوان (مثال: بسبس)"
                    style="margin-bottom:8px;"
                >

                <button type="button" id="save_pet_btn">
                    حفظ النظام الحالي
                </button>
            </div>

            <label>
                الوضع
                <select id="theme_toggle">
                    <option value="system">تلقائي حسب الجهاز</option>
                    <option value="light">وضع نهاري (Light)</option>
                    <option value="dark">وضع ليلي (Dark)</option>
                </select>
            </label>

            <label>
                مدة النظام (أيام)
                <input
                    type="number"
                    id="plan_days"
                    value="7"
                    min="1"
                    max="90"
                >
            </label>

            <div id="disease_warning" class="warning-box"></div>

            <button type="button" id="print_plan_btn" class="print-btn">
                طباعة الخطة / حفظ PDF
            </button>

            <button
                type="button"
                id="clear_data_btn"
                style="
                    color:var(--bad);
                    background:none;
                    border:none;
                    cursor:pointer;
                    text-align:right;
                    margin-top:20px;
                    font-family:inherit;
                ">
                مسح البيانات المحفوظة
            </button>
        `;

        document.body.appendChild(sidebar);

        // =====================================
        // 3. أدوات مساعدة
        // =====================================

        function safeGet(key, fallback = null) {
            try {
                const value = localStorage.getItem(key);
                return value === null ? fallback : value;
            } catch (error) {
                console.error('Storage read error:', error);
                return fallback;
            }
        }

        function safeSet(key, value) {
            try {
                localStorage.setItem(key, value);
                return true;
            } catch (error) {
                console.error('Storage write error:', error);
                alert('تعذر حفظ البيانات. تحقق من مساحة التخزين.');
                return false;
            }
        }

        function safeRemove(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (error) {
                console.error('Storage remove error:', error);
                return false;
            }
        }

        function getElementValue(id) {
            const el = $(id);
            return el ? el.value : '';
        }

        function setElementValue(id, value) {
            const el = $(id);

            if (el && value !== undefined && value !== null) {
                el.value = value;
            }
        }

        function getSavedPets() {
            try {
                return JSON.parse(
                    safeGet('saved_pets', '{}')
                ) || {};
            } catch (error) {
                console.error('Invalid saved data:', error);
                return {};
            }
        }

        // =====================================
        // 4. إدارة القائمة
        // =====================================

        let sidebarHistoryActive = false;
        let isOpen = false;

        const historyToken = 'medical_sidebar_' + Date.now();

        function showSidebar() {
            if (isOpen) return;

            isOpen = true;

            sidebar.classList.add('open');
            overlay.classList.add('active');

            menuBtn.setAttribute('aria-expanded', 'true');

            try {
                history.pushState(
                    {
                        ...(history.state || {}),
                        sidebarOpen: true,
                        sidebarToken: historyToken
                    },
                    ''
                );

                sidebarHistoryActive = true;
            } catch (error) {
                console.warn('History API unavailable:', error);
            }

            $('close_sidebar_btn').focus();
        }

        function hideSidebar(useHistory = true) {
            if (!isOpen) return;

            isOpen = false;

            sidebar.classList.remove('open');
            overlay.classList.remove('active');

            menuBtn.setAttribute('aria-expanded', 'false');

            if (
                useHistory &&
                sidebarHistoryActive &&
                history.state?.sidebarToken === historyToken
            ) {
                sidebarHistoryActive = false;
                history.back();
            } else {
                sidebarHistoryActive = false;
            }

            menuBtn.focus();
        }

        menuBtn.onclick = showSidebar;

        overlay.onclick = () => hideSidebar();

        $('close_sidebar_btn').onclick = () => hideSidebar();

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && isOpen) {
                hideSidebar();
            }
        });

        window.addEventListener('popstate', () => {
            if (isOpen) {
                hideSidebar(false);
            }
        });

        // =====================================
        // 5. إعدادات المظهر
        // =====================================

        function applyTheme(theme) {
            if (theme === 'light' || theme === 'dark') {
                document.documentElement.setAttribute(
                    'data-theme',
                    theme
                );
            } else {
                document.documentElement.removeAttribute(
                    'data-theme'
                );
            }

            $('theme_toggle').value = theme;
        }

        const savedTheme = safeGet('theme', 'system');

        applyTheme(
            ['light', 'dark'].includes(savedTheme)
                ? savedTheme
                : 'system'
        );

        $('theme_toggle').onchange = event => {
            const theme = event.target.value;

            if (!['system', 'light', 'dark'].includes(theme)) {
                return;
            }

            if (theme === 'system') {
                safeRemove('theme');
            } else {
                if (!safeSet('theme', theme)) return;
            }

            applyTheme(theme);
        };

        // =====================================
        // 6. تحديث قائمة الحالات
        // =====================================

        function updatePetSelect() {
            const pets = getSavedPets();
            const select = $('load_pet_select');

            const previousValue = select.value;

            select.innerHTML = '';

            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = 'اختر حالة للتحميل...';

            select.appendChild(defaultOption);

            Object.keys(pets).forEach(name => {
                const option = document.createElement('option');

                option.value = name;
                option.textContent = name;

                select.appendChild(option);
            });

            if (Object.prototype.hasOwnProperty.call(pets, previousValue)) {
                select.value = previousValue;
            }
        }

        updatePetSelect();

        // =====================================
        // 7. جمع بيانات الحالة
        // =====================================

        const fieldIds = [
            'sp',
            'w',
            'bcs',
            'st',
            'ph',
            'neu',
            'fk',
            'fm',
            'fp',
            'fph',
            'fc'
        ];

        function collectCurrentData() {
            const data = {};

            fieldIds.forEach(id => {
                data[id] = getElementValue(id);
            });

            const prElement = $('pr');
            data.pr = prElement ? prElement.checked : false;

            data.c = Array.from(
                document.querySelectorAll(
                    'input[name="c"]:checked'
                )
            ).map(el => el.value);

            const days = parseInt(
                getElementValue('plan_days'),
                10
            );

            data.days = Number.isFinite(days)
                ? Math.min(90, Math.max(1, days))
                : 7;

            data.savedAt = new Date().toISOString();

            return data;
        }

        // =====================================
        // 8. حفظ الحالة
        // =====================================

        $('save_pet_btn').onclick = () => {
            const name = $('pet_name').value.trim();

            if (!name) {
                alert('يرجى كتابة اسم الحيوان أولاً.');
                $('pet_name').focus();
                return;
            }

            const pets = getSavedPets();

            pets[name] = collectCurrentData();

            if (
                !safeSet(
                    'saved_pets',
                    JSON.stringify(pets)
                )
            ) {
                return;
            }

            alert('تم حفظ نظام ' + name + ' بنجاح!');

            updatePetSelect();
            $('load_pet_select').value = name;
        };

        // =====================================
        // 9. تحميل الحالة
        // =====================================

        function loadPet(name) {
            if (!name) return;

            const pets = getSavedPets();
            const data = pets[name];

            if (!data || typeof data !== 'object') {
                alert('تعذر العثور على بيانات الحالة.');
                return;
            }

            // استرجاع جميع الحقول
            fieldIds.forEach(id => {
                setElementValue(id, data[id]);
            });

            // استرجاع checkbox
            if ($('pr')) {
                $('pr').checked = Boolean(data.pr);
            }

            // استرجاع الأمراض
            const selectedConditions = Array.isArray(data.c)
                ? data.c
                : [];

            document.querySelectorAll(
                'input[name="c"]'
            ).forEach(el => {
                el.checked = selectedConditions.includes(el.value);
            });

            // استرجاع مدة النظام
            setElementValue(
                'plan_days',
                data.days || 7
            );

            // تحديث الأقسام حسب الأمراض
            document.querySelectorAll('.k, .p, .d').forEach(el => {
                el.hidden = true;
            });

            selectedConditions.forEach(code => {
                const classMap = {
                    ckd: '.k',
                    p: '.p',
                    d: '.d'
                };

                const selector = classMap[code];

                if (selector) {
                    document.querySelectorAll(selector).forEach(el => {
                        el.hidden = false;
                    });
                }
            });

            runUpdate();

            hideSidebar();

            alert('تم تحميل نظام ' + name + ' بنجاح!');
        }

        $('load_pet_select').onchange = event => {
            loadPet(event.target.value);
        };

        // =====================================
        // 10. مسح البيانات
        // =====================================

        $('clear_data_btn').onclick = () => {
            const pets = getSavedPets();

            if (Object.keys(pets).length === 0) {
                alert('لا توجد حالات محفوظة.');
                return;
            }

            if (
                !confirm(
                    'هل أنت متأكد من مسح جميع الحالات المحفوظة؟'
                )
            ) {
                return;
            }

            if (safeRemove('saved_pets')) {
                updatePetSelect();
                $('pet_name').value = '';

                alert('تم مسح جميع الحالات المحفوظة.');
            }
        };

        // =====================================
        // 11. الطباعة
        // =====================================

        $('print_plan_btn').onclick = () => {
            hideSidebar();
            window.print();
        };

        // =====================================
        // 12. تحديث الخطة والسعرات
        // =====================================

        const originalUpdate =
            typeof window.update === 'function'
                ? window.update.bind(window)
                : null;

        function updateDiseaseWarning() {
            const ckd = !!document.querySelector(
                'input[name="c"][value="ckd"]'
            )?.checked;

            const p = !!document.querySelector(
                'input[name="c"][value="p"]'
            )?.checked;

            const d = !!document.querySelector(
                'input[name="c"][value="d"]'
            )?.checked;

            const warnBox = $('disease_warning');

            if (!warnBox) return;

            if (ckd && p) {
                warnBox.textContent =
                    'تنبيه سريري: تتطلب حالات CKD والتهاب البنكرياس مراقبة دقيقة لنسبة الدهون مع تقييد الفوسفور.';

                warnBox.style.display = 'block';

            } else if (ckd && d) {
                warnBox.textContent =
                    'تنبيه سريري: إدارة حالات CKD بالتزامن مع السكري تتطلب توقيتًا دقيقًا لوجبات الأنسولين.';

                warnBox.style.display = 'block';

            } else {
                warnBox.style.display = 'none';
                warnBox.textContent = '';
            }
        }

        function updateTotalCalories() {
            const daysInput = $('plan_days');

            let days = parseInt(daysInput?.value, 10);

            if (!Number.isFinite(days)) days = 1;

            days = Math.min(90, Math.max(1, days));

            if (daysInput) {
                daysInput.value = days;
            }

            const kcalEl = document.querySelector('.big');

            if (!kcalEl) return;

            // قراءة السعرات اليومية الأصلية
            let dailyKcal = parseFloat(
                kcalEl.dataset.originalKcal
            );

            if (!Number.isFinite(dailyKcal)) {
                const match = kcalEl.textContent.match(
                    /-?\d+(?:\.\d+)?/
                );

                dailyKcal = match
                    ? parseFloat(match[0])
                    : NaN;

                if (Number.isFinite(dailyKcal)) {
                    kcalEl.dataset.originalKcal = dailyKcal;
                }
            }

            if (!Number.isFinite(dailyKcal)) return;

            const total = Math.round(dailyKcal * days);

            kcalEl.innerHTML =
                `${total} <small>kcal لإجمالي ${days} أيام (${Math.round(dailyKcal)} يومياً)</small>`;
        }

        function runUpdate() {
            try {
                if (originalUpdate) {
                    originalUpdate();
                }

                updateTotalCalories();
                updateDiseaseWarning();

            } catch (error) {
                console.error('Plan update error:', error);
            }
        }

        // إتاحة التحديث لباقي أجزاء النظام
        window.update = runUpdate;

        // تحديث الخطة عند تغيير المدة
        $('plan_days').addEventListener('change', runUpdate);

        // تحديث التحذيرات عند تغيير الأمراض
        document.querySelectorAll(
            'input[name="c"]'
        ).forEach(el => {
            el.addEventListener('change', runUpdate);
        });

        // =====================================
        // 13. التحديث الأولي
        // =====================================

        runUpdate();

        console.log(
            'Medical sidebar initialized successfully.'
        );
    }

    // تشغيل الكود سواء الصفحة حملت أم لا
    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            initializeMedicalSidebar,
            { once: true }
        );
    } else {
        initializeMedicalSidebar();
    }

})();
