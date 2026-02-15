/* ===================================================
   LSOP v2.0 — Application Logic
   Enhanced: Theme, History, Animated Counters,
   Keyboard Shortcuts, Print, Fullscreen
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => document.getElementById('loading-screen').classList.add('hidden'), 1400);

    initTheme();
    initNavigation();
    initLocationDropdowns();
    initEquipmentDropdowns();
    initTransportEngine();
    initSeaFreight();
    initRateFinder();
    initCargoCalculator();
    initVesselFinder();
    initHeaderScroll();
    initExport();
    initPrint();
    initFullscreen();
    initLiveConverters();
    initKeyboardShortcuts();
    loadHistory();
});

// ========================================
//  THEME SYSTEM
// ========================================
function initTheme() {
    let saved = 'light';
    try {
        saved = localStorage.getItem('lsop-theme-corp') || 'light';
    } catch (e) {
        console.warn('LocalStorage access denied', e);
    }
    applyTheme(saved);

    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
        toggle.onclick = function (e) {
            e.stopPropagation();
            toggleTheme();
        };
    }
    const mobileTog = document.getElementById('theme-toggle-mobile');
    if (mobileTog) {
        mobileTog.onclick = function (e) {
            e.stopPropagation();
            toggleTheme();
        };
    }

    // Expose for debugging
    window.toggleTheme = toggleTheme;
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';

    applyTheme(next);

    try {
        localStorage.setItem('lsop-theme-corp', next);
    } catch (e) { }

    showToast('Switched to ' + (next === 'dark' ? 'Dark' : 'Light') + ' mode', 'info');
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
}

// ========================================
//  NAVIGATION
// ========================================
function initNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    const mobileItems = document.querySelectorAll('.mobile-nav-item');
    const panels = document.querySelectorAll('.tab-panel');
    const mobileOverlay = document.getElementById('mobile-nav-overlay');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileCloseBtn = document.getElementById('mobile-nav-close');

    function switchTab(tabId) {
        navTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
        mobileItems.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
        panels.forEach(p => {
            p.classList.remove('active');
            if (p.id === `panel-${tabId}`) {
                p.classList.add('active');
                p.querySelectorAll('.animate-in').forEach(el => {
                    el.style.animation = 'none';
                    el.offsetHeight;
                    el.style.animation = '';
                });
            }
        });
        closeMobileNav();
    }
    window._switchTab = switchTab;

    navTabs.forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    mobileItems.forEach(item => item.addEventListener('click', () => switchTab(item.dataset.tab)));

    function openMobileNav() { mobileOverlay.classList.add('open'); mobileDrawer.classList.add('open'); }
    function closeMobileNav() { mobileOverlay.classList.remove('open'); mobileDrawer.classList.remove('open'); }
    mobileMenuBtn.addEventListener('click', openMobileNav);
    mobileCloseBtn.addEventListener('click', closeMobileNav);
    mobileOverlay.addEventListener('click', closeMobileNav);
}

function initHeaderScroll() {
    const header = document.getElementById('app-header');
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                header.classList.toggle('scrolled', window.scrollY > 16);
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ========================================
//  KEYBOARD SHORTCUTS
// ========================================
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Don't trigger in input fields
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;

        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case '1': e.preventDefault(); window._switchTab('transport'); break;
                case '2': e.preventDefault(); window._switchTab('sea'); break;
                case '3': e.preventDefault(); window._switchTab('rates'); break;
                case '4': e.preventDefault(); window._switchTab('calculator'); break;
                case '5': e.preventDefault(); window._switchTab('vessel'); break;
                case 'e': e.preventDefault(); exportCurrentTab(); break;
                case 'p': e.preventDefault(); window.print(); break;
            }
        }
        // Enter to analyze on current tab
        if (e.key === 'Enter' && !e.ctrlKey) {
            const active = document.querySelector('.tab-panel.active');
            if (active.id === 'panel-transport') document.getElementById('btn-transport-analyze').click();
            else if (active.id === 'panel-sea') document.getElementById('btn-sea-analyze').click();
            else if (active.id === 'panel-rates') document.getElementById('btn-rate-search').click();
            else if (active.id === 'panel-calculator') document.getElementById('btn-cbm-calc').click();
        }
    });
}

// ========================================
//  PRINT & FULLSCREEN
// ========================================
function initPrint() {
    document.getElementById('btn-print').addEventListener('click', () => window.print());
}

function initFullscreen() {
    const btn = document.getElementById('btn-fullscreen');
    btn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => { });
            btn.querySelector('i').className = 'fas fa-compress';
        } else {
            document.exitFullscreen();
            btn.querySelector('i').className = 'fas fa-expand';
        }
    });
    document.addEventListener('fullscreenchange', () => {
        btn.querySelector('i').className = document.fullscreenElement ? 'fas fa-compress' : 'fas fa-expand';
    });
}

// ========================================
//  DROPDOWNS
// ========================================
function initLocationDropdowns() {
    ['t-origin', 't-destination', 'r-from', 'r-to'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        LOCATIONS.forEach(loc => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.textContent = loc;
            sel.appendChild(opt);
        });
    });
}

function initEquipmentDropdowns() {
    const sel = document.getElementById('r-equipment');
    if (!sel) return;
    EQUIPMENT_LIST.forEach(eq => {
        const opt = document.createElement('option');
        opt.value = eq;
        opt.textContent = eq;
        sel.appendChild(opt);
    });
}

// ========================================
//  ANIMATED COUNTER
// ========================================
function animateValue(element, endVal, suffix = '', duration = 600, decimals = 0) {
    const start = 0;
    const startTime = performance.now();
    element.classList.add('counting');

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // ease out
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = start + (endVal - start) * ease;
        element.textContent = formatNum(current, decimals) + suffix;
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = formatNum(endVal, decimals) + suffix;
            element.classList.remove('counting');
        }
    }
    requestAnimationFrame(update);
}

// ========================================
//  HISTORY SYSTEM
// ========================================
const HISTORY_KEY = 'lsop-history';
const MAX_HISTORY = 8;

function getHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
}

function saveToHistory(entry) {
    const hist = getHistory();
    hist.unshift(entry);
    if (hist.length > MAX_HISTORY) hist.length = MAX_HISTORY;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(hist));
    renderHistory();
}

function loadHistory() {
    renderHistory();
    document.getElementById('btn-clear-history').addEventListener('click', () => {
        localStorage.removeItem(HISTORY_KEY);
        renderHistory();
        showToast('History cleared.', 'info');
    });
}

function renderHistory() {
    const container = document.getElementById('transport-history');
    const hist = getHistory();

    if (hist.length === 0) {
        container.innerHTML = `<div class="empty-state" style="padding:var(--space-xl);"><i class="fas fa-clock-rotate-left"></i><p>No recent analyses yet.</p></div>`;
        return;
    }

    container.innerHTML = hist.map((h, i) => `
        <div class="history-item" data-idx="${i}" onclick="loadHistoryItem(${i})">
            <div>
                <span class="hi-label">${h.label}</span>
            </div>
            <div style="text-align:right;">
                <span class="hi-value">${h.vehicle || h.container || ''}</span><br>
                <span class="hi-time">${h.time}</span>
            </div>
        </div>
    `).join('');
}

window.loadHistoryItem = function (idx) {
    const hist = getHistory();
    const h = hist[idx];
    if (!h) return;
    document.getElementById('t-length').value = h.length || '';
    document.getElementById('t-width').value = h.width || '';
    document.getElementById('t-height').value = h.height || '';
    document.getElementById('t-weight').value = h.weight || '';
    document.getElementById('t-qty').value = h.qty || 1;
    showToast('Loaded from history. Click Analyze to re-run.', 'info');
};

// ========================================
//  MODULE 1: TRANSPORT ENGINE
// ========================================
function initTransportEngine() {
    document.getElementById('btn-transport-analyze').addEventListener('click', analyzeTransport);
    document.getElementById('btn-transport-clear').addEventListener('click', clearTransport);
    document.getElementById('btn-transport-to-rates').addEventListener('click', sendTransportToRates);
}

function analyzeTransport() {
    const length = parseFloat(document.getElementById('t-length').value);
    const width = parseFloat(document.getElementById('t-width').value);
    const height = parseFloat(document.getElementById('t-height').value);
    const unitWeight = parseFloat(document.getElementById('t-weight').value);
    const qty = parseInt(document.getElementById('t-qty').value) || 1;
    const mode = document.getElementById('t-mode').value;

    if (isNaN(length) || isNaN(width) || isNaN(height) || isNaN(unitWeight)) {
        showToast('Please fill in all cargo dimensions and weight.', 'error');
        return;
    }
    if (length <= 0 || width <= 0 || height <= 0 || unitWeight <= 0) {
        showToast('All values must be greater than zero.', 'error');
        return;
    }

    const totalWeight = unitWeight * qty;
    const cbm = length * width * height * qty;
    const density = cbm > 0 ? totalWeight / cbm : 0;

    // Animated dashboard values
    animateValue(document.getElementById('d-total-weight'), totalWeight, ' kg', 700);
    animateValue(document.getElementById('d-cbm'), cbm, ' m³', 700, 3);
    animateValue(document.getElementById('d-density'), density, ' kg/m³', 700, 1);

    // Road analysis
    if (mode === 'road' || mode === 'auto') {
        performRoadAnalysis(length, width, height, totalWeight, cbm, density);
    }

    // Sea auto-fill
    if (mode === 'sea' || mode === 'auto') {
        document.getElementById('s-length').value = length;
        document.getElementById('s-width').value = width;
        document.getElementById('s-height').value = height;
        document.getElementById('s-weight').value = unitWeight;
        document.getElementById('s-qty').value = qty;
        if (mode === 'sea') {
            window._switchTab('sea');
            setTimeout(() => analyzeSeaFreight(), 200);
        }
    }

    showToast('Transport analysis completed!', 'success');
}

function performRoadAnalysis(length, width, height, totalWeight, cbm, density) {
    const resultsEl = document.getElementById('transport-results');
    const comparisonEl = document.getElementById('vehicle-comparison');
    const resultGrid = document.getElementById('road-result-grid');
    const complianceFlags = document.getElementById('road-compliance-flags');
    const operationalNotes = document.getElementById('road-operational-notes');
    const riskBadge = document.getElementById('road-risk-badge');
    const tbody = document.querySelector('#vehicle-table tbody');

    // Build feasibility
    const feasibility = VEHICLES.map(v => {
        const transportHeight = v.deckHeight + height;
        const weightOk = totalWeight <= v.payload;
        const lengthOk = length <= v.deckLength;
        const feasible = weightOk && lengthOk;
        return { ...v, transportHeight, weightOk, lengthOk, feasible };
    });

    // Sort: feasible first, by payload asc
    const sorted = [...feasibility].sort((a, b) => {
        if (a.feasible && !b.feasible) return -1;
        if (!a.feasible && b.feasible) return 1;
        return a.payload - b.payload;
    });
    const recommended = sorted.find(v => v.feasible);
    const feasibleCount = feasibility.filter(v => v.feasible).length;

    const refDeckHeight = recommended ? recommended.deckHeight : 1.5;
    const transportHeight = refDeckHeight + height;

    animateValue(document.getElementById('d-transport-height'), transportHeight, ' m', 700, 2);

    // Badge count
    document.getElementById('vehicle-count-badge').textContent = `${feasibleCount}/${feasibility.length} feasible`;

    // OOG & Compliance
    const isOverwidth = width > PERMIT_RULES.overwidth.threshold;
    const isOverheight = transportHeight > PERMIT_RULES.overheight.threshold;
    const needsEscort = width > PERMIT_RULES.escortRequired.widthThreshold;
    const needsRouteSurvey = width > PERMIT_RULES.routeSurvey.widthThreshold || transportHeight > PERMIT_RULES.routeSurvey.heightThreshold;
    const needsNightMove = width > PERMIT_RULES.nightMovement.widthThreshold || transportHeight > PERMIT_RULES.nightMovement.heightThreshold || totalWeight > PERMIT_RULES.nightMovement.weightThreshold;
    const rtaPermit = isOverwidth || isOverheight;

    let riskLevel = 'Low';
    if (rtaPermit || needsEscort) riskLevel = 'Medium';
    if (needsRouteSurvey || needsNightMove) riskLevel = 'High';
    if (!recommended) riskLevel = 'High';

    // Result Grid
    resultGrid.innerHTML = `
        <div class="result-item">
            <div class="result-label">Recommended Vehicle</div>
            <div class="result-value" style="color:var(--accent-primary)">${recommended ? recommended.name : 'No Feasible Vehicle'}</div>
        </div>
        <div class="result-item">
            <div class="result-label">Feasibility</div>
            <div class="result-value" style="color:${recommended ? 'var(--accent-success)' : 'var(--accent-danger)'}">
                <i class="fas fa-${recommended ? 'circle-check' : 'circle-xmark'}"></i> ${recommended ? 'Feasible' : 'Not Feasible'}
            </div>
        </div>
        <div class="result-item">
            <div class="result-label">RTA Permit</div>
            <div class="result-value" style="color:${rtaPermit ? 'var(--accent-danger)' : 'var(--accent-success)'}">
                <i class="fas fa-${rtaPermit ? 'shield-exclamation' : 'shield-check'}"></i> ${rtaPermit ? 'Required' : 'Not Required'}
            </div>
        </div>
        <div class="result-item">
            <div class="result-label">Escort Vehicle</div>
            <div class="result-value" style="color:${needsEscort ? 'var(--accent-danger)' : 'var(--accent-success)'}">
                ${needsEscort ? 'Required' : 'Not Required'}
            </div>
        </div>
        <div class="result-item">
            <div class="result-label">Transport Height</div>
            <div class="result-value">${formatNum(transportHeight, 2)} m</div>
        </div>
        <div class="result-item">
            <div class="result-label">Total Weight</div>
            <div class="result-value">${formatNum(totalWeight)} kg (${formatNum(totalWeight / 1000, 2)} T)</div>
        </div>
    `;

    riskBadge.textContent = `${riskLevel} Risk`;
    riskBadge.className = `risk-badge ${riskLevel.toLowerCase()}`;

    // Compliance flags
    complianceFlags.innerHTML = '';
    const flags = [
        { condition: isOverwidth, label: `Overwidth (${formatNum(width, 2)}m > 2.55m)`, cls: 'flag-yes' },
        { condition: isOverheight, label: `Overheight (${formatNum(transportHeight, 2)}m > 4.2m)`, cls: 'flag-yes' },
        { condition: rtaPermit, label: 'RTA Permit Required', cls: 'flag-yes' },
        { condition: needsEscort, label: 'Escort Vehicle Required', cls: 'flag-yes' },
        { condition: needsRouteSurvey, label: 'Route Survey Required', cls: 'flag-warn' },
        { condition: needsNightMove, label: 'Night Movement Only', cls: 'flag-warn' },
    ];
    let hasFlags = false;
    flags.forEach(f => {
        if (f.condition) {
            hasFlags = true;
            complianceFlags.innerHTML += `<span class="compliance-flag ${f.cls}"><i class="fas fa-triangle-exclamation"></i> ${f.label}</span>`;
        }
    });
    if (!hasFlags) {
        complianceFlags.innerHTML = `<span class="compliance-flag flag-no"><i class="fas fa-circle-check"></i> No compliance flags — standard movement</span>`;
    }

    // Notes
    let notes = [];
    if (recommended) notes.push(`<strong>Vehicle:</strong> ${recommended.name} — ${recommended.notes}`);
    else notes.push(`<strong>⚠ No standard vehicle can handle this cargo.</strong> Consider SPMT or multi-axle modular transport.`);
    if (isOverwidth) notes.push(`<strong>Overwidth:</strong> ${formatNum(width, 2)}m exceeds 2.55m road limit.`);
    if (isOverheight) notes.push(`<strong>Overheight:</strong> ${formatNum(transportHeight, 2)}m exceeds 4.2m clearance.`);
    if (needsEscort) notes.push(`<strong>Escort:</strong> Width >3.0m — escort/pilot vehicle mandatory.`);
    if (needsRouteSurvey) notes.push(`<strong>Route Survey:</strong> Extreme OOG requires pre-survey.`);
    if (needsNightMove) notes.push(`<strong>Night Movement:</strong> Restricted to night-time only.`);
    if (density > 1000) notes.push(`<strong>Heavy Cargo:</strong> Density ${formatNum(density, 0)} kg/m³ — check deck weight distribution.`);
    operationalNotes.innerHTML = notes.join('<br>');

    // Vehicle table
    tbody.innerHTML = '';
    feasibility.forEach(v => {
        const isRec = recommended && v.name === recommended.name;
        const tr = document.createElement('tr');
        tr.className = v.feasible ? (isRec ? 'row-success recommended-row' : 'row-success') : 'row-fail';
        tr.innerHTML = `
            <td><strong>${v.name}</strong> ${isRec ? '<span class="risk-badge low" style="font-size:0.58rem;padding:1px 6px;">★ BEST</span>' : ''}</td>
            <td>${formatNum(v.payload)}</td>
            <td>${formatNum(v.deckLength, 1)}</td>
            <td>${formatNum(v.deckWidth, 1)}</td>
            <td>${formatNum(v.deckHeight, 1)}</td>
            <td class="${v.weightOk ? 'icon-check' : 'icon-cross'}"><i class="fas fa-${v.weightOk ? 'check' : 'xmark'}"></i></td>
            <td class="${v.lengthOk ? 'icon-check' : 'icon-cross'}"><i class="fas fa-${v.lengthOk ? 'check' : 'xmark'}"></i></td>
            <td class="${v.feasible ? 'icon-check' : 'icon-cross'}"><i class="fas fa-${v.feasible ? 'circle-check' : 'circle-xmark'}"></i> ${v.feasible ? 'Pass' : 'Fail'}</td>
        `;
        tbody.appendChild(tr);
    });

    resultsEl.style.display = 'block';
    comparisonEl.style.display = 'block';
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Add to history
    const now = new Date();
    saveToHistory({
        label: `${formatNum(length, 1)}×${formatNum(width, 1)}×${formatNum(height, 1)}m · ${formatNum(totalWeight)} kg`,
        vehicle: recommended ? recommended.name : 'No match',
        length, width, height, weight: document.getElementById('t-weight').value, qty: document.getElementById('t-qty').value,
        risk: riskLevel,
        time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' · ' + now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    });

    // Activate sea badge if auto mode
    if (document.getElementById('t-mode').value === 'auto') {
        const seaBadge = document.getElementById('badge-sea');
        seaBadge.classList.add('visible');
        setTimeout(() => seaBadge.classList.remove('visible'), 5000);
    }
}

function clearTransport() {
    ['t-length', 't-width', 't-height', 't-weight'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('t-qty').value = '1';
    document.getElementById('t-mode').value = 'auto';
    document.getElementById('t-origin').value = '';
    document.getElementById('t-destination').value = '';
    document.getElementById('transport-results').style.display = 'none';
    document.getElementById('vehicle-comparison').style.display = 'none';
    ['d-total-weight', 'd-cbm', 'd-transport-height', 'd-density'].forEach(id => {
        document.getElementById(id).textContent = '—';
    });
    showToast('Cleared.', 'info');
}

function sendTransportToRates() {
    const origin = document.getElementById('t-origin').value;
    const destination = document.getElementById('t-destination').value;
    if (!origin && !destination) {
        showToast('Select origin and destination first.', 'warning');
        return;
    }
    document.getElementById('r-from').value = origin;
    document.getElementById('r-to').value = destination;
    document.getElementById('r-service').value = 'Road';
    window._switchTab('rates');
    showToast('Route sent to Rate Finder!', 'success');
}

// ========================================
//  MODULE 2: SEA FREIGHT
// ========================================
function initSeaFreight() {
    document.getElementById('btn-sea-analyze').addEventListener('click', analyzeSeaFreight);
    document.getElementById('btn-sea-clear').addEventListener('click', clearSeaFreight);
}

function analyzeSeaFreight() {
    const length = parseFloat(document.getElementById('s-length').value);
    const width = parseFloat(document.getElementById('s-width').value);
    const height = parseFloat(document.getElementById('s-height').value);
    const weight = parseFloat(document.getElementById('s-weight').value);
    const qty = parseInt(document.getElementById('s-qty').value) || 1;

    if (isNaN(length) || isNaN(width) || isNaN(height) || isNaN(weight)) {
        showToast('Please fill in all cargo dimensions and weight.', 'error');
        return;
    }

    const totalWeight = weight * qty;
    const cbm = length * width * height * qty;

    const isOOGWidth = width > 2.35;
    const isOOGHeight = height > 2.69;
    const oogStatus = (isOOGWidth || isOOGHeight) ? 'OOG' : 'Standard';

    // Animated dashboard
    animateValue(document.getElementById('sd-weight'), totalWeight, ' kg', 600);
    animateValue(document.getElementById('sd-cbm'), cbm, ' m³', 600, 3);
    const oogEl = document.getElementById('sd-oog');
    oogEl.textContent = oogStatus;
    oogEl.style.color = oogStatus === 'OOG' ? 'var(--accent-danger)' : 'var(--accent-success)';

    // Container feasibility
    const feasibility = CONTAINERS.map(c => {
        const lengthOk = length <= c.intLength;
        const widthOk = width <= c.intWidth;
        const heightOk = height <= c.intHeight;
        const weightOk = totalWeight <= c.payload;
        const fits = lengthOk && widthOk && heightOk && weightOk;
        let oog = false;
        if (c.name !== 'Breakbulk') {
            oog = (width > c.intWidth || height > c.intHeight || length > c.intLength);
        }
        return { ...c, lengthOk, widthOk, heightOk, weightOk, fits, oog };
    });

    const standardFit = feasibility.filter(c => c.fits && c.type === 'standard');
    const specialFit = feasibility.filter(c => c.fits && c.type === 'special');
    const recommended = standardFit[0] || specialFit[0] || feasibility.find(c => c.name === 'Breakbulk');
    const feasibleCount = feasibility.filter(c => c.fits).length;

    document.getElementById('sd-recommended').textContent = recommended.name;
    document.getElementById('container-count-badge').textContent = `${feasibleCount}/${feasibility.length} feasible`;

    let riskLevel = 'Low', specialHandling = 'No', carrierApproval = 'No';
    if (!standardFit.length && specialFit.length) { riskLevel = 'Medium'; specialHandling = 'Yes'; }
    if (isOOGWidth || isOOGHeight) { riskLevel = 'Medium'; specialHandling = 'Yes'; carrierApproval = 'Yes'; }
    if (!standardFit.length && !specialFit.length) { riskLevel = 'High'; specialHandling = 'Yes'; carrierApproval = 'Yes'; }

    const resultGrid = document.getElementById('sea-result-grid');
    resultGrid.innerHTML = `
        <div class="result-item">
            <div class="result-label">Recommended Container</div>
            <div class="result-value" style="color:var(--accent-primary)">${recommended.name}</div>
        </div>
        <div class="result-item">
            <div class="result-label">OOG Status</div>
            <div class="result-value" style="color:${oogStatus === 'OOG' ? 'var(--accent-danger)' : 'var(--accent-success)'}">
                <i class="fas fa-${oogStatus === 'OOG' ? 'triangle-exclamation' : 'circle-check'}"></i> ${oogStatus}
            </div>
        </div>
        <div class="result-item">
            <div class="result-label">Special Handling</div>
            <div class="result-value" style="color:${specialHandling === 'Yes' ? 'var(--accent-warning)' : 'var(--accent-success)'}">
                ${specialHandling}
            </div>
        </div>
        <div class="result-item">
            <div class="result-label">Carrier Approval</div>
            <div class="result-value" style="color:${carrierApproval === 'Yes' ? 'var(--accent-warning)' : 'var(--accent-success)'}">
                ${carrierApproval}
            </div>
        </div>
        <div class="result-item">
            <div class="result-label">Total Weight</div>
            <div class="result-value">${formatNum(totalWeight)} kg</div>
        </div>
        <div class="result-item">
            <div class="result-label">Volume</div>
            <div class="result-value">${formatNum(cbm, 3)} m³</div>
        </div>
    `;

    const riskBadge = document.getElementById('sea-risk-badge');
    riskBadge.textContent = `${riskLevel} Risk`;
    riskBadge.className = `risk-badge ${riskLevel.toLowerCase()}`;

    // Flags
    const compFlags = document.getElementById('sea-compliance-flags');
    compFlags.innerHTML = '';
    const seaFlags = [
        { condition: isOOGWidth, label: `Width OOG (${formatNum(width, 2)}m > 2.35m)` },
        { condition: isOOGHeight, label: `Height OOG (${formatNum(height, 2)}m > 2.69m)` },
        { condition: specialHandling === 'Yes', label: 'Special Handling Required' },
        { condition: carrierApproval === 'Yes', label: 'Carrier Approval Needed' },
    ];
    let hasSF = false;
    seaFlags.forEach(f => {
        if (f.condition) {
            hasSF = true;
            compFlags.innerHTML += `<span class="compliance-flag flag-warn"><i class="fas fa-circle-exclamation"></i> ${f.label}</span>`;
        }
    });
    if (!hasSF) {
        compFlags.innerHTML = `<span class="compliance-flag flag-no"><i class="fas fa-circle-check"></i> Standard containerized shipment</span>`;
    }

    // Container table
    const tbody = document.querySelector('#container-table tbody');
    tbody.innerHTML = '';
    feasibility.forEach(c => {
        const isRec = c.name === recommended.name;
        const tr = document.createElement('tr');
        tr.className = c.fits ? (isRec ? 'row-success recommended-row' : 'row-success') : 'row-fail';
        tr.innerHTML = `
            <td><strong>${c.name}</strong> ${isRec ? '<span class="risk-badge low" style="font-size:0.58rem;padding:1px 6px;">★ BEST</span>' : ''}</td>
            <td>${c.intLength >= 999 ? '∞' : formatNum(c.intLength, 2)}</td>
            <td>${c.intWidth >= 999 ? '∞' : formatNum(c.intWidth, 2)}</td>
            <td>${c.intHeight >= 999 ? '∞' : formatNum(c.intHeight, 2)}</td>
            <td>${formatNum(c.payload)}</td>
            <td>${c.cbm ? formatNum(c.cbm, 1) : '—'}</td>
            <td class="${c.fits ? 'icon-check' : 'icon-cross'}"><i class="fas fa-${c.fits ? 'circle-check' : 'circle-xmark'}"></i></td>
            <td>${c.name === 'Breakbulk' ? '—' : `<span class="${c.oog ? 'icon-cross' : 'icon-check'}"><i class="fas fa-${c.oog ? 'triangle-exclamation' : 'check'}"></i></span>`}</td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('sea-results').style.display = 'block';
    document.getElementById('container-comparison').style.display = 'block';
    document.getElementById('sea-results').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showToast('Sea freight analysis completed!', 'success');
}

function clearSeaFreight() {
    ['s-length', 's-width', 's-height', 's-weight'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('s-qty').value = '1';
    document.getElementById('sea-results').style.display = 'none';
    document.getElementById('container-comparison').style.display = 'none';
    ['sd-weight', 'sd-cbm', 'sd-oog', 'sd-recommended'].forEach(id => document.getElementById(id).textContent = '—');
    showToast('Cleared.', 'info');
}

// ========================================
//  MODULE 3: RATE FINDER
// ========================================
function initRateFinder() {
    document.getElementById('btn-rate-search').addEventListener('click', searchRates);
    document.getElementById('btn-rate-clear').addEventListener('click', clearRates);
}

function searchRates() {
    const from = document.getElementById('r-from').value;
    const to = document.getElementById('r-to').value;
    const service = document.getElementById('r-service').value;
    const equipment = document.getElementById('r-equipment').value;

    let results = [...RATE_CARDS];
    if (from) results = results.filter(r => r.from === from);
    if (to) results = results.filter(r => r.to === to);
    if (service) results = results.filter(r => r.service === service);
    if (equipment) results = results.filter(r => r.equipment === equipment);

    const container = document.getElementById('rate-results-container');
    const badge = document.getElementById('rate-count-badge');
    badge.textContent = `${results.length} result${results.length !== 1 ? 's' : ''}`;

    if (results.length === 0) {
        let suggestions = [...RATE_CARDS];
        if (from) suggestions = suggestions.filter(r => r.from === from);
        if (service) suggestions = suggestions.filter(r => r.service === service);
        const sugText = suggestions.length > 0
            ? `<p style="margin-top:12px;font-size:0.8rem;color:var(--accent-info);"><i class="fas fa-lightbulb"></i> <strong>Tip:</strong> ${suggestions.length} rate(s) from same origin. Try different destination or equipment.</p>`
            : '';

        container.innerHTML = `<div class="empty-state"><i class="fas fa-magnifying-glass-minus"></i><p><strong>Rate Not Found</strong></p><p>No matching rates for selected criteria.</p>${sugText}</div>`;
        showToast('No rates found.', 'warning');
        return;
    }

    container.innerHTML = results.map(r => {
        const today = new Date();
        const validTo = new Date(r.validTo);
        const isExpired = validTo < today;
        const soon = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
        const isExpiringSoon = !isExpired && validTo < soon;
        let vBadge = `<span class="risk-badge low" style="font-size:0.6rem">Valid</span>`;
        if (isExpired) vBadge = `<span class="risk-badge high" style="font-size:0.6rem">Expired</span>`;
        else if (isExpiringSoon) vBadge = `<span class="risk-badge medium" style="font-size:0.6rem">Expiring Soon</span>`;

        return `
            <div class="rate-card">
                <div class="rate-card-header">
                    <span class="part-id">${r.partId}</span>
                    ${vBadge}
                </div>
                <div class="rate-card-body">
                    <div class="rate-detail"><span class="rate-detail-label">From</span><span class="rate-detail-value">${r.from}</span></div>
                    <div class="rate-detail"><span class="rate-detail-label">To</span><span class="rate-detail-value">${r.to}</span></div>
                    <div class="rate-detail"><span class="rate-detail-label">Service</span><span class="rate-detail-value">${r.service}</span></div>
                    <div class="rate-detail"><span class="rate-detail-label">Equipment</span><span class="rate-detail-value">${r.equipment}</span></div>
                    <div class="rate-detail"><span class="rate-detail-label">Rate</span><span class="rate-detail-value" style="color:var(--accent-success);font-family:var(--font-mono);">${r.currency} ${formatNum(r.rate)}</span></div>
                    <div class="rate-detail"><span class="rate-detail-label">Validity</span><span class="rate-detail-value">${r.validFrom} → ${r.validTo}</span></div>
                    ${r.remarks ? `<div class="rate-detail" style="grid-column:1/-1;"><span class="rate-detail-label">Remarks</span><span class="rate-detail-value" style="color:var(--text-secondary);font-weight:400;">${r.remarks}</span></div>` : ''}
                </div>
            </div>
        `;
    }).join('');

    showToast(`Found ${results.length} rate(s).`, 'success');
}

function clearRates() {
    ['r-from', 'r-to', 'r-service', 'r-equipment'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('rate-results-container').innerHTML = `<div class="empty-state"><i class="fas fa-search"></i><p>Search for rates using the filters.</p></div>`;
    document.getElementById('rate-count-badge').textContent = '0 results';
    showToast('Cleared.', 'info');
}

// ========================================
//  MODULE 4: CARGO CALCULATOR
// ========================================
function initCargoCalculator() {
    document.getElementById('btn-cbm-calc').addEventListener('click', calculateCBM);
    document.getElementById('btn-cbm-to-transport').addEventListener('click', sendCalcToTransport);
}

function initLiveConverters() {
    const dimVal = document.getElementById('c-dim-value');
    const dimFrom = document.getElementById('c-dim-from');
    const convertDim = () => {
        const val = parseFloat(dimVal.value);
        if (isNaN(val)) {
            ['dim-mm', 'dim-cm', 'dim-m', 'dim-ft', 'dim-in'].forEach(id => document.getElementById(id).textContent = '—');
            return;
        }
        const m = val * DIM_TO_METERS[dimFrom.value];
        document.getElementById('dim-mm').textContent = formatNum(m / DIM_TO_METERS.mm, 2);
        document.getElementById('dim-cm').textContent = formatNum(m / DIM_TO_METERS.cm, 4);
        document.getElementById('dim-m').textContent = formatNum(m, 6);
        document.getElementById('dim-ft').textContent = formatNum(m / DIM_TO_METERS.ft, 4);
        document.getElementById('dim-in').textContent = formatNum(m / DIM_TO_METERS.in, 3);
    };
    dimVal.addEventListener('input', convertDim);
    dimFrom.addEventListener('change', convertDim);

    const wtVal = document.getElementById('c-wt-value');
    const wtFrom = document.getElementById('c-wt-from');
    const convertWt = () => {
        const val = parseFloat(wtVal.value);
        if (isNaN(val)) {
            ['wt-kg', 'wt-ton', 'wt-lbs'].forEach(id => document.getElementById(id).textContent = '—');
            return;
        }
        const kg = val * WEIGHT_TO_KG[wtFrom.value];
        document.getElementById('wt-kg').textContent = formatNum(kg, 2);
        document.getElementById('wt-ton').textContent = formatNum(kg / WEIGHT_TO_KG.ton, 4);
        document.getElementById('wt-lbs').textContent = formatNum(kg / WEIGHT_TO_KG.lbs, 2);
    };
    wtVal.addEventListener('input', convertWt);
    wtFrom.addEventListener('change', convertWt);
}

function calculateCBM() {
    const unit = document.getElementById('c-cbm-unit').value;
    const l = parseFloat(document.getElementById('c-cbm-l').value);
    const w = parseFloat(document.getElementById('c-cbm-w').value);
    const h = parseFloat(document.getElementById('c-cbm-h').value);
    const actualWeight = parseFloat(document.getElementById('c-cbm-wt').value);
    const qty = parseInt(document.getElementById('c-cbm-qty').value) || 1;

    if (isNaN(l) || isNaN(w) || isNaN(h)) {
        showToast('Please enter Length, Width, and Height.', 'error');
        return;
    }

    const factor = DIM_TO_METERS[unit];
    const lm = l * factor, wm = w * factor, hm = h * factor;
    const cbmUnit = lm * wm * hm;
    const cbmTotal = cbmUnit * qty;
    const lcm = lm * 100, wcm = wm * 100, hcm = hm * 100;
    const volAir = (lcm * wcm * hcm) / 6000 * qty;
    const volCourier = (lcm * wcm * hcm) / 5000 * qty;
    const totalWt = (actualWeight || 0) * qty;
    const density = cbmTotal > 0 && totalWt > 0 ? totalWt / cbmTotal : 0;
    const chargeAir = Math.max(totalWt, volAir);
    const chargeCourier = Math.max(totalWt, volCourier);

    document.getElementById('cbm-unit-val').textContent = `${formatNum(cbmUnit, 4)} m³`;
    document.getElementById('cbm-total-val').textContent = `${formatNum(cbmTotal, 4)} m³`;
    document.getElementById('cbm-vol-air').textContent = `${formatNum(volAir, 2)} kg`;
    document.getElementById('cbm-vol-courier').textContent = `${formatNum(volCourier, 2)} kg`;
    document.getElementById('cbm-density').textContent = density > 0 ? `${formatNum(density, 1)} kg/m³` : '—';
    document.getElementById('cbm-chargeable-air').textContent = `${formatNum(chargeAir, 2)} kg`;
    document.getElementById('cbm-chargeable-courier').textContent = `${formatNum(chargeCourier, 2)} kg`;
    document.getElementById('cbm-total-weight').textContent = totalWt > 0 ? `${formatNum(totalWt)} kg` : '—';

    const alertsEl = document.getElementById('calc-alerts');
    alertsEl.innerHTML = '';
    if (density > 1000) addCalcAlert(alertsEl, 'danger', 'fa-triangle-exclamation', `<strong>Heavy Cargo Alert!</strong> Density ${formatNum(density, 1)} kg/m³ exceeds 1,000. Check weight distribution.`);
    if (totalWt > 0 && volAir > totalWt) addCalcAlert(alertsEl, 'warning', 'fa-plane', `<strong>Volumetric Charge (Air):</strong> Vol. weight ${formatNum(volAir, 1)} kg > actual ${formatNum(totalWt, 1)} kg. Carrier charges volumetric.`);
    if (totalWt > 0 && volCourier > totalWt) addCalcAlert(alertsEl, 'warning', 'fa-box', `<strong>Volumetric Charge (Courier):</strong> Vol. weight ${formatNum(volCourier, 1)} kg > actual ${formatNum(totalWt, 1)} kg.`);
    if (unit !== 'm') addCalcAlert(alertsEl, 'info', 'fa-info-circle', `<strong>Normalized:</strong> ${unit} → m (L=${formatNum(lm, 3)}, W=${formatNum(wm, 3)}, H=${formatNum(hm, 3)})`);
    if (density > 0 && density <= 1000) addCalcAlert(alertsEl, 'success', 'fa-circle-check', `<strong>Normal density:</strong> ${formatNum(density, 1)} kg/m³ — within safe limits.`);

    document.getElementById('cbm-results-card').style.display = 'block';
    document.getElementById('cbm-results-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    showToast('Cargo calculation completed!', 'success');
}

function sendCalcToTransport() {
    const unit = document.getElementById('c-cbm-unit').value;
    const l = parseFloat(document.getElementById('c-cbm-l').value);
    const w = parseFloat(document.getElementById('c-cbm-w').value);
    const h = parseFloat(document.getElementById('c-cbm-h').value);
    const wt = parseFloat(document.getElementById('c-cbm-wt').value);
    const qty = parseInt(document.getElementById('c-cbm-qty').value) || 1;

    if (isNaN(l) || isNaN(w) || isNaN(h)) { showToast('Enter dimensions first.', 'warning'); return; }
    const f = DIM_TO_METERS[unit];
    document.getElementById('t-length').value = (l * f).toFixed(2);
    document.getElementById('t-width').value = (w * f).toFixed(2);
    document.getElementById('t-height').value = (h * f).toFixed(2);
    if (!isNaN(wt)) document.getElementById('t-weight').value = wt;
    document.getElementById('t-qty').value = qty;
    window._switchTab('transport');
    showToast('Sent to Transport Engine!', 'success');
}

function addCalcAlert(container, type, icon, msg) {
    const el = document.createElement('div');
    el.className = `calc-alert alert-${type}`;
    el.innerHTML = `<i class="fas ${icon}"></i> <span>${msg}</span>`;
    container.appendChild(el);
}

// ========================================
//  EXPORT
// ========================================
function initExport() {
    document.getElementById('btn-export').addEventListener('click', exportCurrentTab);
}

function exportCurrentTab() {
    const active = document.querySelector('.tab-panel.active');
    if (!active) return;
    let csv = '';
    const tabId = active.id;
    if (tabId === 'panel-transport') csv = exportTransportCSV();
    else if (tabId === 'panel-sea') csv = exportSeaCSV();
    else if (tabId === 'panel-rates') csv = exportRatesCSV();
    else if (tabId === 'panel-calculator') csv = exportCalcCSV();

    if (!csv) { showToast('No data to export. Run an analysis first.', 'warning'); return; }
    downloadCSV(csv, `LSOP_${tabId.replace('panel-', '')}_${new Date().toISOString().slice(0, 10)}.csv`);
    showToast('Exported to CSV!', 'success');
}

function exportTransportCSV() {
    if (document.getElementById('transport-results').style.display === 'none') return '';
    let csv = 'Vehicle,Payload (kg),Deck Length (m),Deck Width (m),Deck Height (m),Weight OK,Length OK,Feasible\n';
    const tl = parseFloat(document.getElementById('t-length').value);
    const tw = parseFloat(document.getElementById('t-weight').value);
    const tq = parseInt(document.getElementById('t-qty').value) || 1;
    const ttw = tw * tq;
    VEHICLES.forEach(v => {
        csv += `"${v.name}",${v.payload},${v.deckLength},${v.deckWidth},${v.deckHeight},${ttw <= v.payload ? 'Yes' : 'No'},${tl <= v.deckLength ? 'Yes' : 'No'},${(ttw <= v.payload && tl <= v.deckLength) ? 'Yes' : 'No'}\n`;
    });
    return csv;
}

function exportSeaCSV() {
    if (document.getElementById('sea-results').style.display === 'none') return '';
    let csv = 'Container,Int Length,Int Width,Int Height,Payload,Fits,OOG\n';
    const l = parseFloat(document.getElementById('s-length').value);
    const w = parseFloat(document.getElementById('s-width').value);
    const h = parseFloat(document.getElementById('s-height').value);
    const wt = parseFloat(document.getElementById('s-weight').value) * (parseInt(document.getElementById('s-qty').value) || 1);
    CONTAINERS.forEach(c => {
        const fits = l <= c.intLength && w <= c.intWidth && h <= c.intHeight && wt <= c.payload ? 'Yes' : 'No';
        const oog = c.name !== 'Breakbulk' && (w > c.intWidth || h > c.intHeight || l > c.intLength) ? 'Yes' : 'No';
        csv += `"${c.name}",${c.intLength},${c.intWidth},${c.intHeight},${c.payload},${fits},${oog}\n`;
    });
    return csv;
}

function exportRatesCSV() {
    const cards = document.querySelectorAll('#rate-results-container .rate-card');
    if (!cards.length) return '';
    const from = document.getElementById('r-from').value;
    const to = document.getElementById('r-to').value;
    const service = document.getElementById('r-service').value;
    const equipment = document.getElementById('r-equipment').value;
    let results = [...RATE_CARDS];
    if (from) results = results.filter(r => r.from === from);
    if (to) results = results.filter(r => r.to === to);
    if (service) results = results.filter(r => r.service === service);
    if (equipment) results = results.filter(r => r.equipment === equipment);
    let csv = 'Part ID,From,To,Service,Equipment,Rate,Currency,Valid From,Valid To,Remarks\n';
    results.forEach(r => {
        csv += `"${r.partId}","${r.from}","${r.to}","${r.service}","${r.equipment}",${r.rate},"${r.currency}","${r.validFrom}","${r.validTo}","${r.remarks}"\n`;
    });
    return csv;
}

function exportCalcCSV() {
    if (document.getElementById('cbm-results-card').style.display === 'none') return '';
    let csv = 'Metric,Value\n';
    ['cbm-unit-val', 'cbm-total-val', 'cbm-vol-air', 'cbm-vol-courier', 'cbm-density', 'cbm-chargeable-air', 'cbm-chargeable-courier', 'cbm-total-weight'].forEach(id => {
        const el = document.getElementById(id);
        const label = el.closest('.stat-card').querySelector('.stat-label').textContent;
        csv += `"${label}","${el.textContent}"\n`;
    });
    return csv;
}

function downloadCSV(content, filename) {
    const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
}

// ========================================
//  UTILITIES
// ========================================
function formatNum(num, decimals = 0) {
    if (num === null || num === undefined || isNaN(num)) return '—';
    return Number(num).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-circle-exclamation', info: 'fa-circle-info' };
    toast.innerHTML = `<span class="toast-icon"><i class="fas ${icons[type] || icons.info}"></i></span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('toast-exit');
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}

// ========================================
//  MODULE 5: VESSEL FINDER
// ========================================
function initVesselFinder() {
    const searchBtn = document.getElementById('btn-vessel-search');
    const clearBtn = document.getElementById('btn-vessel-clear');
    const searchInput = document.getElementById('vessel-name-input');
    const statusEl = document.getElementById('vessel-search-status');
    const refreshEl = document.getElementById('vessel-last-refresh');
    const historyEl = document.getElementById('vessel-history');
    const clearHistoryBtn = document.getElementById('btn-vessel-clear-history');
    const quickBtns = document.querySelectorAll('.vessel-quick-btn');

    if (!searchBtn || !searchInput) return;

    // Load search history from localStorage
    let vesselHistory = JSON.parse(localStorage.getItem('lsop-vessel-history') || '[]');

    function renderHistory() {
        if (!historyEl) return;
        if (vesselHistory.length === 0) {
            historyEl.innerHTML = '<div class="empty-state" style="padding:var(--space-xl);"><i class="fas fa-ship"></i><p>No vessel searches yet. Search for a vessel to see it here.</p></div>';
            return;
        }
        historyEl.innerHTML = vesselHistory.map(function (item) {
            return '<div class="history-item" style="display:flex;align-items:center;justify-content:space-between;padding:var(--space-sm) var(--space-md);border-bottom:1px solid var(--border-subtle);cursor:pointer;" data-vessel="' + item.name + '">' +
                '<div style="display:flex;align-items:center;gap:var(--space-sm);">' +
                '<i class="fas fa-ship" style="color:var(--accent-primary);font-size:0.75rem;"></i>' +
                '<div><div style="font-weight:600;font-size:0.82rem;color:var(--text-primary);">' + item.name + '</div>' +
                '<div style="font-size:0.7rem;color:var(--text-muted);">' + item.time + '</div></div></div>' +
                '<i class="fas fa-external-link-alt" style="color:var(--text-muted);font-size:0.65rem;"></i></div>';
        }).join('');
        historyEl.querySelectorAll('.history-item').forEach(function (el) {
            el.addEventListener('click', function () {
                searchInput.value = el.dataset.vessel;
                searchVessel();
            });
        });
    }

    function searchVessel() {
        const vesselName = searchInput.value.trim();
        if (!vesselName) {
            showToast('Please enter a vessel name, IMO, or MMSI.', 'warning');
            return;
        }
        if (statusEl) {
            statusEl.innerHTML = '<i class="fas fa-external-link-alt" style="color:var(--accent-primary)"></i> Opening <strong>"' + vesselName + '"</strong> on MarineTraffic in a new tab...';
        }
        showToast('Opening "' + vesselName + '" on MarineTraffic...', 'info');

        // Open MarineTraffic search in new tab (bypasses iframe restrictions)
        var encodedName = encodeURIComponent(vesselName);
        var searchUrl = 'https://www.marinetraffic.com/en/ais/index/search:all/keyword:' + encodedName;
        window.open(searchUrl, '_blank');

        // Update last search time
        var now = new Date();
        var timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        if (refreshEl) refreshEl.textContent = timeStr;

        // Add to history
        vesselHistory = vesselHistory.filter(function (h) { return h.name !== vesselName; });
        vesselHistory.unshift({ name: vesselName, time: timeStr });
        if (vesselHistory.length > 10) vesselHistory.pop();
        localStorage.setItem('lsop-vessel-history', JSON.stringify(vesselHistory));
        renderHistory();

        setTimeout(function () {
            if (statusEl) {
                statusEl.innerHTML = '<i class="fas fa-circle-check" style="color:var(--accent-success)"></i> Opened <strong>"' + vesselName + '"</strong> on MarineTraffic. Check the new browser tab for results.';
            }
        }, 1500);
    }

    searchBtn.addEventListener('click', searchVessel);
    searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); searchVessel(); }
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', function () {
            searchInput.value = '';
            if (statusEl) statusEl.innerHTML = '';
            searchInput.focus();
        });
    }

    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', function () {
            vesselHistory = [];
            localStorage.removeItem('lsop-vessel-history');
            renderHistory();
            showToast('Vessel search history cleared.', 'info');
        });
    }

    quickBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            searchInput.value = btn.dataset.vessel;
            searchVessel();
        });
    });

    if (refreshEl && vesselHistory.length > 0) {
        refreshEl.textContent = vesselHistory[0].time;
    } else if (refreshEl) {
        refreshEl.textContent = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    renderHistory();
}

// --- Vessel View Switcher ---
// --- Vessel View Switcher ---
window.switchVesselView = function (view) {
    const mapBtn = document.getElementById('btn-vessel-map');
    const marineBtn = document.getElementById('btn-vessel-marine');
    const dubaiBtn = document.getElementById('btn-vessel-dubai');

    const mapView = document.getElementById('view-vessel-map');
    const marineView = document.getElementById('view-vessel-marine');
    const dubaiView = document.getElementById('view-vessel-dubai');

    // Helper to reset state
    const reset = (btn, el) => {
        if (btn) {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-ghost');
        }
        if (el) el.style.display = 'none';
    };

    reset(mapBtn, mapView);
    reset(marineBtn, marineView);
    reset(dubaiBtn, dubaiView);

    // Activate selected
    if (view === 'map') {
        if (mapBtn) {
            mapBtn.classList.remove('btn-ghost');
            mapBtn.classList.add('btn-primary');
        }
        if (mapView) mapView.style.display = 'block';
    } else if (view === 'marine') {
        if (marineBtn) {
            marineBtn.classList.remove('btn-ghost');
            marineBtn.classList.add('btn-primary');
        }
        if (marineView) marineView.style.display = 'block';
    } else {
        if (dubaiBtn) {
            dubaiBtn.classList.remove('btn-ghost');
            dubaiBtn.classList.add('btn-primary');
        }
        if (dubaiView) dubaiView.style.display = 'block';
    }
};

window.searchExternalVessel = function () {
    const input = document.getElementById('vessel-search-input');
    if (!input) return;

    const query = input.value.trim();
    if (!query) {
        showToast('Please enter a vessel name', 'warning');
        return;
    }

    const url = 'https://www.vesselfinder.com/vessels?name=' + encodeURIComponent(query);
    // Open in a popup window to feel like "on screen" app
    window.open(url, 'VesselSearch', 'width=1200,height=800,scrollbars=yes,resizable=yes');
};

// Auto-attach enter key when input acts
document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'vessel-search-input') {
        e.target.onkeypress = function (ev) {
            if (ev.key === 'Enter') searchExternalVessel();
        };
    }
});

window.searchMarineTrafficPopup = function () {
    const input = document.getElementById('mt-search-input');
    if (!input) return;

    const query = input.value.trim();
    if (!query) {
        showToast('Please enter a search term', 'warning');
        return;
    }

    // Open in popup to bypass blocking
    const url = 'https://www.marinetraffic.com/en/ais/index/search:all/keyword:' + encodeURIComponent(query);
    window.open(url, 'MarineTrafficSearch', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    showToast('Opening search results...', 'info');
};

window.launchMarineTraffic = function () {
    const input = document.getElementById('mt-search-launch');
    if (!input) return;

    const query = input.value.trim();
    if (!query) {
        showToast('Please enter a search term', 'warning');
        return;
    }

    const url = 'https://www.marinetraffic.com/en/ais/index/search:all/keyword:' + encodeURIComponent(query);
    window.open(url, 'MarineTrafficLaunch', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    showToast('Launching MarineTraffic...', 'info');
};

// --- Shipment Search View Switcher ---
window.switchShipmentView = function (view) {
    const mapBtn = document.getElementById('btn-vessel-map');
    const marineBtn = document.getElementById('btn-vessel-marine');
    const dubaiBtn = document.getElementById('btn-vessel-dubai');
    const containerBtn = document.getElementById('btn-vessel-container');

    const mapView = document.getElementById('view-vessel-map');
    const marineView = document.getElementById('view-vessel-marine');
    const dubaiView = document.getElementById('view-vessel-dubai');
    const containerView = document.getElementById('view-vessel-container');

    // Helper to reset state
    const reset = (btn, el) => {
        if (btn) {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-ghost');
        }
        if (el) el.style.display = 'none';
    };

    reset(mapBtn, mapView);
    reset(marineBtn, marineView);
    reset(dubaiBtn, dubaiView);
    reset(containerBtn, containerView);

    // Activate selected
    if (view === 'map') {
        if (mapBtn) {
            mapBtn.classList.remove('btn-ghost');
            mapBtn.classList.add('btn-primary');
        }
        if (mapView) mapView.style.display = 'block';
    } else if (view === 'marine') {
        if (marineBtn) {
            marineBtn.classList.remove('btn-ghost');
            marineBtn.classList.add('btn-primary');
        }
        if (marineView) marineView.style.display = 'block';
    } else if (view === 'dubai') {
        if (dubaiBtn) {
            dubaiBtn.classList.remove('btn-ghost');
            dubaiBtn.classList.add('btn-primary');
        }
        if (dubaiView) dubaiView.style.display = 'block';
    } else {
        // Container
        if (containerBtn) {
            containerBtn.classList.remove('btn-ghost');
            containerBtn.classList.add('btn-primary');
        }
        if (containerView) containerView.style.display = 'block';
    }
};

window.launchContainerSearch = function () {
    window.open('https://www.dubaitrade.ae/en/enquiry', 'ContainerSearch', 'width=1200,height=800,scrollbars=yes,resizable=yes');
    showToast('Opening Dubai Trade Portal...', 'info');
};
// Backward compatibility
window.switchVesselView = window.switchShipmentView;
