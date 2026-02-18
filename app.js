/* ===================================================
   LSOP v4.0 — Application Logic
   Smart Operations Platform
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => document.getElementById('loading-screen').classList.add('hidden'), 1400);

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
    initCommandPalette();
    initThemeToggle();
    initWelcomeHero();
    initQuickPresets();
    loadHistory();
    initSessionTimer();
    initRateExpiryAlerts();
    initSavedAnalyses();
    initAnalysisCounter();
    initLoadSimulator();
});



// ========================================
//  UI HELPERS & ERGONOMICS
// ========================================
function hapticPulse(type = 'soft') {
    if (!navigator.vibrate) return;
    const patterns = {
        soft: [10],
        medium: [18],
        drill: [10, 40, 10]
    };
    navigator.vibrate(patterns[type] || patterns.soft);
}

// Global button haptic listener
document.addEventListener('click', (e) => {
    if (e.target.closest('.btn, .nav-tab, .mobile-nav-item, .bnav-item, .preset-btn')) {
        hapticPulse('soft');
    }
});

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container') || createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? 'fa-check-circle' :
        type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';

    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}

// ========================================
//  NAVIGATION
// ========================================
function initNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    const mobileItems = document.querySelectorAll('.mobile-nav-item');
    const bottomNavItems = document.querySelectorAll('.mobile-bottom-nav .bnav-item');
    const panels = document.querySelectorAll('.tab-panel');
    const mobileOverlay = document.getElementById('mobile-nav-overlay');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileCloseBtn = document.getElementById('mobile-nav-close');

    function switchTab(tabId) {
        navTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
        mobileItems.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
        bottomNavItems.forEach(t => t.classList.toggle('active', t.dataset.tab === tabId));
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

        // Scroll to top of panel on mobile
        if (window.innerWidth <= 900) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Lazy load main panels if needed
        if (tabId === 'hscode') {
            const hscodePanel = document.getElementById('panel-hscode');
            const iframe = hscodePanel.querySelector('iframe');
            if (iframe && iframe.dataset.src && !iframe.getAttribute('src')) {
                iframe.src = iframe.dataset.src;
            }
        }

        // Special handling for Simulator
        if (tabId === 'simulator') {
            const canvas = document.getElementById('load-canvas');
            if (canvas && canvas._forceRender) {
                canvas._forceRender();
            } else if (typeof initLoadSimulator !== 'undefined') {
                initLoadSimulator(); // Re-init if needed
            }
        }
    }
    window._switchTab = switchTab;

    navTabs.forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
    mobileItems.forEach(item => item.addEventListener('click', () => switchTab(item.dataset.tab)));
    bottomNavItems.forEach(item => item.addEventListener('click', () => switchTab(item.dataset.tab)));

    function openMobileNav() { mobileOverlay.classList.add('open'); mobileDrawer.classList.add('open'); }
    function closeMobileNav() { mobileOverlay.classList.remove('open'); mobileDrawer.classList.remove('open'); }
    mobileMenuBtn.addEventListener('click', openMobileNav);
    mobileCloseBtn.addEventListener('click', closeMobileNav);
    mobileOverlay.addEventListener('click', closeMobileNav);
}

function initHeaderScroll() {
    const header = document.getElementById('app-header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 16) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// ========================================
//  KEYBOARD SHORTCUTS
// ========================================
function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl+K for command palette — works even in input fields
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            toggleCommandPalette();
            return;
        }

        // Don't trigger other shortcuts in input fields
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;

        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case '1': e.preventDefault(); window._switchTab('transport'); break;
                case '2': e.preventDefault(); window._switchTab('sea'); break;
                case '3': e.preventDefault(); window._switchTab('rates'); break;
                case '4': e.preventDefault(); window._switchTab('calculator'); break;
                case '5': e.preventDefault(); window._switchTab('vessel'); break;
                case '6': e.preventDefault(); window._switchTab('hscode'); break;
                case '7': e.preventDefault(); window._switchTab('simulator'); break;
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
//  COMMAND PALETTE
// ========================================
function initCommandPalette() {
    const overlay = document.getElementById('command-palette-overlay');
    const input = document.getElementById('command-input');
    const results = document.getElementById('command-results');
    const paletteBtn = document.getElementById('btn-command-palette');

    if (paletteBtn) paletteBtn.addEventListener('click', toggleCommandPalette);
    if (overlay) overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeCommandPalette();
    });

    const commands = [
        { label: 'Transport Engine', icon: 'fa-route', action: () => window._switchTab('transport'), hint: 'Ctrl+1' },
        { label: 'Sea Freight', icon: 'fa-ship', action: () => window._switchTab('sea'), hint: 'Ctrl+2' },
        { label: 'Rate Finder', icon: 'fa-search-dollar', action: () => window._switchTab('rates'), hint: 'Ctrl+3' },
        { label: 'Cargo Calculator', icon: 'fa-calculator', action: () => window._switchTab('calculator'), hint: 'Ctrl+4' },
        { label: 'Shipment Search', icon: 'fa-search-location', action: () => window._switchTab('vessel'), hint: 'Ctrl+5' },
        { label: 'HS Code Finder', icon: 'fa-barcode', action: () => window._switchTab('hscode'), hint: 'Ctrl+6' },
        { label: 'Load Simulator', icon: 'fa-cube', action: () => window._switchTab('simulator'), hint: 'Ctrl+7' },
        { label: 'Export to CSV', icon: 'fa-file-csv', action: () => { closeCommandPalette(); exportCurrentTab(); }, hint: 'Ctrl+E' },
        { label: 'Print Report', icon: 'fa-print', action: () => { closeCommandPalette(); window.print(); }, hint: 'Ctrl+P' },
        { label: 'Toggle Fullscreen', icon: 'fa-expand', action: () => { closeCommandPalette(); document.getElementById('btn-fullscreen').click(); } },
        { label: 'Run Transport Analysis', icon: 'fa-bolt', action: () => { closeCommandPalette(); window._switchTab('transport'); setTimeout(() => document.getElementById('btn-transport-analyze').click(), 200); } },
        { label: 'Run Sea Analysis', icon: 'fa-anchor', action: () => { closeCommandPalette(); window._switchTab('sea'); setTimeout(() => document.getElementById('btn-sea-analyze').click(), 200); } },
        { label: 'Search Rates', icon: 'fa-search', action: () => { closeCommandPalette(); window._switchTab('rates'); setTimeout(() => document.getElementById('btn-rate-search').click(), 200); } },
        { label: 'View Saved Analyses', icon: 'fa-bookmark', action: () => { closeCommandPalette(); openSavedAnalyses(); } },
        { label: 'Toggle Dark Mode', icon: 'fa-moon', action: () => { closeCommandPalette(); document.getElementById('btn-theme').click(); } },
        { label: 'Clear History', icon: 'fa-trash', action: () => { closeCommandPalette(); localStorage.removeItem('lsop-history'); loadHistory(); showToast('History cleared', 'info'); } },
        { label: 'Copy Transport Results', icon: 'fa-copy', action: () => { closeCommandPalette(); copyResults('transport'); } },
        { label: 'Copy Sea Freight Results', icon: 'fa-copy', action: () => { closeCommandPalette(); copyResults('sea'); } },
    ];

    function renderCommands(filter) {
        const q = (filter || '').toLowerCase();
        const filtered = q ? commands.filter(c => c.label.toLowerCase().includes(q)) : commands;
        results.innerHTML = filtered.length
            ? filtered.map((c, i) => `<div class="command-result-item${i === 0 ? ' active' : ''}" data-index="${i}"><i class="fas ${c.icon}"></i>${c.label}${c.hint ? '<span>' + c.hint + '</span>' : ''}</div>`).join('')
            : '<div style="padding:20px;text-align:center;color:#94a3b8;font-size:0.85rem;">No matching commands</div>';

        results.querySelectorAll('.command-result-item').forEach((el, idx) => {
            el.addEventListener('click', () => { filtered[idx].action(); closeCommandPalette(); });
        });
    }

    if (input) {
        input.addEventListener('input', () => renderCommands(input.value));
        input.addEventListener('keydown', (e) => {
            const items = results.querySelectorAll('.command-result-item');
            const activeIdx = [...items].findIndex(el => el.classList.contains('active'));
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                items.forEach(el => el.classList.remove('active'));
                const next = (activeIdx + 1) % items.length;
                if (items[next]) items[next].classList.add('active');
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                items.forEach(el => el.classList.remove('active'));
                const prev = activeIdx <= 0 ? items.length - 1 : activeIdx - 1;
                if (items[prev]) items[prev].classList.add('active');
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const active = results.querySelector('.command-result-item.active');
                if (active) active.click();
            } else if (e.key === 'Escape') {
                closeCommandPalette();
            }
        });
    }

    window._commandPaletteRender = renderCommands;
}

function toggleCommandPalette() {
    const overlay = document.getElementById('command-palette-overlay');
    if (overlay.classList.contains('visible')) {
        closeCommandPalette();
    } else {
        overlay.classList.add('visible');
        const input = document.getElementById('command-input');
        input.value = '';
        if (window._commandPaletteRender) window._commandPaletteRender('');
        setTimeout(() => input.focus(), 50);
    }
}

function closeCommandPalette() {
    document.getElementById('command-palette-overlay').classList.remove('visible');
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

    updateTransportDashboard(); // Instant update
    showToast('Loaded from history. Click Analyze to re-run.', 'info');
};

// ========================================
//  MODULE 1: TRANSPORT ENGINE
// ========================================
function initTransportEngine() {
    document.getElementById('btn-transport-analyze').addEventListener('click', analyzeTransport);
    document.getElementById('btn-transport-clear').addEventListener('click', clearTransport);
    document.getElementById('btn-transport-to-rates').addEventListener('click', sendTransportToRates);

    const vizBtn = document.getElementById('btn-transport-visualize');
    if (vizBtn) {
        vizBtn.addEventListener('click', () => {
            const l = document.getElementById('t-length').value;
            const w = document.getElementById('t-width').value;
            const h = document.getElementById('t-height').value;
            const wt = document.getElementById('t-weight').value;

            if (!l || !w || !h || !wt) {
                showToast('Please run an analysis first.', 'info');
                return;
            }

            // Populate simulator
            document.getElementById('sim-l').value = l;
            document.getElementById('sim-w').value = w;
            document.getElementById('sim-h').value = h;
            document.getElementById('sim-wt').value = wt;

            if (window._lastRecommendedIdx !== undefined) {
                document.getElementById('sim-vehicle-select').value = window._lastRecommendedIdx;
            }

            window._switchTab('simulator');
            // Trigger simulator render
            const runSim = document.getElementById('btn-run-sim');
            if (runSim) setTimeout(() => runSim.click(), 100);
        });
    }

    // Live Calculation Listeners
    const inputs = ['t-length', 't-width', 't-height', 't-weight', 't-qty'];
    inputs.forEach(id => {
        document.getElementById(id).addEventListener('input', updateTransportDashboard);
    });
}

function updateTransportDashboard() {
    const length = parseFloat(document.getElementById('t-length').value) || 0;
    const width = parseFloat(document.getElementById('t-width').value) || 0;
    const height = parseFloat(document.getElementById('t-height').value) || 0;
    const unitWeight = parseFloat(document.getElementById('t-weight').value) || 0;
    const qty = parseInt(document.getElementById('t-qty').value) || 1;

    const totalWeight = unitWeight * qty;
    const cbm = length * width * height * qty;
    const density = cbm > 0 ? totalWeight / cbm : 0;

    // Estimate transport height (assuming 1.5m deck if not analyzed yet)
    const estTransportHeight = height > 0 ? (height + 1.5) : 0;
    document.getElementById('d-transport-height').textContent = formatNum(estTransportHeight, 2) + ' m';

    // Update Dashboard Cards immediately
    document.getElementById('d-total-weight').textContent = formatNum(totalWeight) + ' kg';
    document.getElementById('d-cbm').textContent = formatNum(cbm, 2) + ' m³';
    document.getElementById('d-density').textContent = formatNum(density, 1) + ' kg/m³';
}

function clearTransport() {
    document.getElementById('t-length').value = '';
    document.getElementById('t-width').value = '';
    document.getElementById('t-height').value = '';
    document.getElementById('t-weight').value = '';
    document.getElementById('t-qty').value = '1';
    document.getElementById('t-mode').value = 'auto';
    document.getElementById('t-origin').value = '';
    document.getElementById('t-destination').value = '';

    // Clear results
    document.getElementById('transport-results').style.display = 'none';
    document.getElementById('vehicle-comparison').style.display = 'none';

    updateTransportDashboard();
    showToast('Form cleared.', 'info');
}

function sendTransportToRates() {
    const origin = document.getElementById('t-origin').value;
    const dest = document.getElementById('t-destination').value;

    if (origin) document.getElementById('r-from').value = origin;
    if (dest) document.getElementById('r-to').value = dest;

    window._switchTab('rates');
    showToast('Navigated to Rate Finder with details.', 'success');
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

    // Live dashboard update
    updateTransportDashboard();

    const estTransportHeight = height + 1.5; // used for fallback logic later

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
    if (recommended) {
        window._lastRecommendedIdx = VEHICLES.findIndex(v => v.name === recommended.name);
    } else {
        window._lastRecommendedIdx = undefined;
    }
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
        complianceFlags.innerHTML = `<span class="compliance-flag flag-no"><i class="fas fa-circle-check"></i> No compliance flags - standard movement</span>`;
    }

    // Notes
    let notes = [];
    if (recommended) notes.push(`<strong>Vehicle:</strong> ${recommended.name} - ${recommended.notes}`);
    else notes.push(`<strong>⚠ No standard vehicle can handle this cargo.</strong> Consider SPMT or multi-axle modular transport.`);
    if (isOverwidth) notes.push(`<strong>Overwidth:</strong> ${formatNum(width, 2)}m exceeds 2.55m road limit.`);
    if (isOverheight) notes.push(`<strong>Overheight:</strong> ${formatNum(transportHeight, 2)}m exceeds 4.2m clearance.`);
    if (needsEscort) notes.push(`<strong>Escort:</strong> Width >3.0m - escort/pilot vehicle mandatory.`);
    if (needsRouteSurvey) notes.push(`<strong>Route Survey:</strong> Extreme OOG requires pre-survey.`);
    if (needsNightMove) notes.push(`<strong>Night Movement:</strong> Restricted to night-time only.`);
    if (density > 1000) notes.push(`<strong>Heavy Cargo:</strong> Density ${formatNum(density, 0)} kg/m³ - check deck weight distribution.`);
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

    // Update utilization gauges
    if (recommended) {
        const utilSection = document.getElementById('transport-utilization');
        utilSection.style.display = 'block';
        const wPct = Math.min(100, Math.round((totalWeight / recommended.payload) * 100));
        const lPct = Math.min(100, Math.round((length / recommended.deckLength) * 100));
        const hPct = Math.min(100, Math.round((transportHeight / recommended.maxHeight) * 100));

        setTimeout(() => {
            updateGauge('util-weight-fill', 'util-weight-pct', wPct);
            updateGauge('util-length-fill', 'util-length-pct', lPct);
            updateGauge('util-height-fill', 'util-height-pct', hPct);
        }, 200);
    } else {
        document.getElementById('transport-utilization').style.display = 'none';
    }

    // Add to history
    const now = new Date();
    saveToHistory({
        label: `${formatNum(length, 1)}×${formatNum(width, 1)}×${formatNum(height, 1)}m - ${formatNum(totalWeight)} kg`,
        vehicle: recommended ? recommended.name : 'No match',
        length, width, height, weight: document.getElementById('t-weight').value, qty: document.getElementById('t-qty').value,
        risk: riskLevel,
        time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' - ' + now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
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
        document.getElementById(id).textContent = '-';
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
            <td>${c.cbm ? formatNum(c.cbm, 1) : '-'}</td>
            <td class="${c.fits ? 'icon-check' : 'icon-cross'}"><i class="fas fa-${c.fits ? 'circle-check' : 'circle-xmark'}"></i></td>
            <td>${c.name === 'Breakbulk' ? '-' : `<span class="${c.oog ? 'icon-cross' : 'icon-check'}"><i class="fas fa-${c.oog ? 'triangle-exclamation' : 'check'}"></i></span>`}</td>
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
    ['sd-weight', 'sd-cbm', 'sd-oog', 'sd-recommended'].forEach(id => document.getElementById(id).textContent = '-');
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
                    <div class="rate-detail"><span class="rate-detail-label">Validity</span><span class="rate-detail-value">${r.validFrom} &rarr; ${r.validTo}</span></div>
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
            ['dim-mm', 'dim-cm', 'dim-m', 'dim-ft', 'dim-in'].forEach(id => document.getElementById(id).textContent = '-');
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
            ['wt-kg', 'wt-ton', 'wt-lbs'].forEach(id => document.getElementById(id).textContent = '-');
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
    toast.innerHTML = `<span class="toast-icon"><i class="fas ${icons[type] || icons.info}"></i></span><span class="toast-msg">${message}</span><button class="toast-close" onclick="this.parentElement.classList.add('toast-exit');setTimeout(()=>this.parentElement.remove(),250)"><i class="fas fa-times"></i></button><div class="toast-progress"><div class="toast-progress-bar toast-progress-${type}"></div></div>`;
    container.appendChild(toast);
    setTimeout(() => {
        if (toast.parentElement) {
            toast.classList.add('toast-exit');
            setTimeout(() => toast.remove(), 250);
        }
    }, 3200);
}

// ========================================
//  MODULE 5: VESSEL FINDER
// ========================================
// ========================================
//  MODULE 5: VESSEL FINDER / SHIPMENT SEARCH
// ========================================
function initVesselFinder() {
    // Current UI uses 'vessel-search-input' for map search
    // and 'mt-search-launch' for MarineTraffic search.
    // The previous code targeted 'vessel-name-input' which might be from a legacy version.

    // We can keep history logic if we want to bind it to the new search function,
    // but for "fasten it - remove unwanted codes", we should strip down to what matches the HTML.

    const mapSearchInput = document.getElementById('vessel-search-input');
    if (mapSearchInput) {
        mapSearchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') searchExternalVessel();
        });
    }

    // Initialize with default view if not set
    // switchShipmentView('map');
}

// --- Shipment Search View Switcher ---
window.switchShipmentView = function (view) {
    const views = ['map', 'dubai', 'container'];

    views.forEach(v => {
        const btn = document.getElementById(`btn-vessel-${v}`);
        const el = document.getElementById(`view-vessel-${v}`);

        if (view === v) {
            // Activate button
            if (btn) {
                btn.classList.remove('btn-ghost');
                btn.classList.add('btn-primary');
            }
            // Show view
            if (el) {
                el.style.display = 'block';
                // Lazy load iframe if needed
                const iframe = el.querySelector('iframe');
                if (iframe && iframe.dataset.src && !iframe.getAttribute('src')) {
                    iframe.src = iframe.dataset.src;
                }
            }
        } else {
            // Deactivate
            if (btn) {
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-ghost');
            }
            if (el) el.style.display = 'none';
        }
    });
};

// Aliases for compatibility if needed
window.switchVesselView = window.switchShipmentView;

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



// ========================================
//  DARK MODE TOGGLE
// ========================================
function initThemeToggle() {
    const btn = document.getElementById('btn-theme');
    if (!btn) return;

    // Restore saved theme
    const savedTheme = localStorage.getItem('lsop-theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        btn.querySelector('i').className = 'fas fa-sun';
    }

    btn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
            document.documentElement.removeAttribute('data-theme');
            btn.querySelector('i').className = 'fas fa-moon';
            localStorage.setItem('lsop-theme', 'light');
            showToast('Light mode activated', 'info');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            btn.querySelector('i').className = 'fas fa-sun';
            localStorage.setItem('lsop-theme', 'dark');
            showToast('Dark mode activated', 'info');
        }
    });
}

// ========================================
//  WELCOME HERO BANNER
// ========================================
function initWelcomeHero() {
    // Time-based greeting
    const greetingEl = document.getElementById('hero-greeting');
    if (greetingEl) {
        const hour = new Date().getHours();
        let greeting = 'Good Evening';
        if (hour >= 5 && hour < 12) greeting = 'Good Morning';
        else if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
        greetingEl.textContent = greeting;
    }

    // Populate stats from data
    const vehiclesEl = document.getElementById('hs-vehicles');
    const containersEl = document.getElementById('hs-containers');
    const ratesEl = document.getElementById('hs-rates');
    const locationsEl = document.getElementById('hs-locations');

    if (vehiclesEl && typeof VEHICLES !== 'undefined') vehiclesEl.textContent = VEHICLES.length;
    if (containersEl && typeof CONTAINERS !== 'undefined') containersEl.textContent = CONTAINERS.length;
    if (ratesEl && typeof RATE_CARDS !== 'undefined') ratesEl.textContent = RATE_CARDS.length;
    if (locationsEl && typeof LOCATIONS !== 'undefined') locationsEl.textContent = LOCATIONS.length;
}

// ========================================
//  QUICK CARGO PRESETS
// ========================================
function initQuickPresets() {
    // Road Presets
    document.querySelectorAll('.preset-btn:not(.s-preset)').forEach(btn => {
        btn.addEventListener('click', () => {
            const l = btn.dataset.l;
            const w = btn.dataset.w;
            const h = btn.dataset.h;
            const wt = btn.dataset.wt;

            document.getElementById('t-length').value = l;
            document.getElementById('t-width').value = w;
            document.getElementById('t-height').value = h;
            document.getElementById('t-weight').value = wt;
            document.getElementById('t-qty').value = '1';

            updateTransportDashboard();
            showToast(`Road Preset: ${l}×${w}×${h}m`, 'success');
            setTimeout(() => analyzeTransport(), 400);
        });
    });

    // Sea Presets
    document.querySelectorAll('.s-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const l = btn.dataset.l;
            const w = btn.dataset.w;
            const h = btn.dataset.h;
            const wt = btn.dataset.wt;

            document.getElementById('s-length').value = l;
            document.getElementById('s-width').value = w;
            document.getElementById('s-height').value = h;
            document.getElementById('s-weight').value = wt;
            document.getElementById('s-qty').value = '1';

            showToast(`Sea Preset: ${l}×${w}×${h}m`, 'success');
            setTimeout(() => analyzeSeaFreight(), 400);
        });
    });
}

// ========================================
//  SESSION TIMER
// ========================================
function initSessionTimer() {
    const el = document.getElementById('session-timer');
    if (!el) return;
    const startTime = Date.now();

    function updateTimer() {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const hours = Math.floor(elapsed / 3600);
        const mins = Math.floor((elapsed % 3600) / 60);
        const secs = elapsed % 60;

        if (hours > 0) {
            el.innerHTML = `<i class="fas fa-clock"></i> ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        } else {
            el.innerHTML = `<i class="fas fa-clock"></i> ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
    }

    setInterval(updateTimer, 1000);
    updateTimer();
}

// ========================================
//  RATE EXPIRY ALERTS
// ========================================
function initRateExpiryAlerts() {
    if (typeof RATE_CARDS === 'undefined') return;
    const alertsEl = document.getElementById('hero-alerts');
    if (!alertsEl) return;

    const today = new Date();
    const thirtyDays = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sevenDays = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    const expiringSoon = [];
    const expired = [];

    RATE_CARDS.forEach(rc => {
        if (!rc.validTo) return;
        const expiry = new Date(rc.validTo);
        if (expiry < today) {
            expired.push(rc);
        } else if (expiry <= sevenDays) {
            expiringSoon.push({ ...rc, urgency: 'critical' });
        } else if (expiry <= thirtyDays) {
            expiringSoon.push({ ...rc, urgency: 'warning' });
        }
    });

    let html = '';
    if (expired.length > 0) {
        html += `<div class="hero-alert alert-danger"><i class="fas fa-exclamation-circle"></i> ${expired.length} rate card${expired.length > 1 ? 's' : ''} expired</div>`;
    }
    if (expiringSoon.length > 0) {
        const critCount = expiringSoon.filter(r => r.urgency === 'critical').length;
        if (critCount > 0) {
            html += `<div class="hero-alert alert-danger"><i class="fas fa-clock"></i> ${critCount} rate${critCount > 1 ? 's' : ''} expiring within 7 days</div>`;
        }
        const warnCount = expiringSoon.filter(r => r.urgency === 'warning').length;
        if (warnCount > 0) {
            html += `<div class="hero-alert"><i class="fas fa-bell"></i> ${warnCount} rate${warnCount > 1 ? 's' : ''} expiring within 30 days</div>`;
        }
    }

    alertsEl.innerHTML = html;
}

// ========================================
//  UTILIZATION GAUGE HELPER
// ========================================
function updateGauge(fillId, pctId, pct) {
    const fillEl = document.getElementById(fillId);
    const pctEl = document.getElementById(pctId);
    if (!fillEl || !pctEl) return;

    const clampedPct = Math.min(100, Math.max(0, pct));
    fillEl.setAttribute('stroke-dasharray', `${clampedPct}, 100`);

    // Color by threshold: green < 70, amber 70-90, red > 90
    let color = 'var(--accent-success)';
    if (clampedPct >= 90) color = 'var(--accent-danger)';
    else if (clampedPct >= 70) color = 'var(--accent-warning)';
    fillEl.setAttribute('stroke', color);

    pctEl.textContent = `${clampedPct}%`;
}

// ========================================
//  COPY RESULTS TO CLIPBOARD
// ========================================
function copyResults(module) {
    let text = '';
    const now = new Date().toLocaleString();

    if (module === 'transport') {
        const grid = document.getElementById('road-result-grid');
        const notes = document.getElementById('road-operational-notes');
        const flags = document.getElementById('road-compliance-flags');

        text = `🚛 LSOP — Road Transport Analysis\n`;
        text += `📅 ${now}\n`;
        text += `${'─'.repeat(40)}\n`;

        if (grid) {
            grid.querySelectorAll('.result-item').forEach(item => {
                const label = item.querySelector('.result-label')?.textContent?.trim() || '';
                const value = item.querySelector('.result-value')?.textContent?.trim() || '';
                text += `${label}: ${value}\n`;
            });
        }

        if (flags) {
            const flagItems = flags.querySelectorAll('.compliance-flag');
            if (flagItems.length > 0) {
                text += `\n⚠ Compliance Flags:\n`;
                flagItems.forEach(f => text += `  • ${f.textContent.trim()}\n`);
            }
        }

        if (notes && notes.textContent.trim()) {
            text += `\n📝 Notes:\n${notes.textContent.trim()}\n`;
        }

    } else if (module === 'sea') {
        const grid = document.getElementById('sea-result-grid');
        const flags = document.getElementById('sea-compliance-flags');

        text = `🚢 LSOP — Sea Freight Analysis\n`;
        text += `📅 ${now}\n`;
        text += `${'─'.repeat(40)}\n`;

        if (grid) {
            grid.querySelectorAll('.result-item').forEach(item => {
                const label = item.querySelector('.result-label')?.textContent?.trim() || '';
                const value = item.querySelector('.result-value')?.textContent?.trim() || '';
                text += `${label}: ${value}\n`;
            });
        }

        if (flags) {
            const flagItems = flags.querySelectorAll('.compliance-flag');
            if (flagItems.length > 0) {
                text += `\n⚠ Flags:\n`;
                flagItems.forEach(f => text += `  • ${f.textContent.trim()}\n`);
            }
        }
    }

    text += `\n${'─'.repeat(40)}\nGenerated by LSOP v4.0`;

    navigator.clipboard.writeText(text).then(() => {
        showCopyFeedback();
        showToast('Results copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy — try selecting text manually', 'error');
    });
}

function showCopyFeedback() {
    const el = document.createElement('div');
    el.className = 'copy-feedback';
    el.innerHTML = '<i class="fas fa-check-circle"></i> Copied!';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1600);
}

// ========================================
//  SAVE/BOOKMARK ANALYSIS
// ========================================
const SAVED_KEY = 'lsop-saved-analyses';

function getSavedAnalyses() {
    try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); } catch { return []; }
}

function saveAnalysis(module) {
    const now = new Date();
    const entry = {
        id: Date.now(),
        module,
        timestamp: now.toISOString(),
        timeLabel: now.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        title: '',
        summary: ''
    };

    if (module === 'transport') {
        const grid = document.getElementById('road-result-grid');
        const items = grid ? grid.querySelectorAll('.result-item') : [];
        const vehicle = items[0]?.querySelector('.result-value')?.textContent?.trim() || 'Unknown';
        const risk = document.getElementById('road-risk-badge')?.textContent || '';

        entry.title = `Road: ${vehicle}`;
        entry.summary = `${risk}`;

        items.forEach(item => {
            const label = item.querySelector('.result-label')?.textContent?.trim() || '';
            const value = item.querySelector('.result-value')?.textContent?.trim() || '';
            entry.summary += ` | ${label}: ${value}`;
        });

    } else if (module === 'sea') {
        const grid = document.getElementById('sea-result-grid');
        const items = grid ? grid.querySelectorAll('.result-item') : [];
        const container = items[0]?.querySelector('.result-value')?.textContent?.trim() || 'Unknown';

        entry.title = `Sea: ${container}`;
        entry.summary = '';

        items.forEach(item => {
            const label = item.querySelector('.result-label')?.textContent?.trim() || '';
            const value = item.querySelector('.result-value')?.textContent?.trim() || '';
            entry.summary += `${label}: ${value} | `;
        });
        entry.summary = entry.summary.replace(/ \| $/, '');
    }

    const saved = getSavedAnalyses();
    saved.unshift(entry);
    if (saved.length > 50) saved.pop();
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));

    showToast('Analysis saved! View from Saved panel.', 'success');
    initAnalysisCounter();
}

function initSavedAnalyses() {
    // Pre-render if modal already open
    renderSavedAnalyses();
}

function openSavedAnalyses() {
    renderSavedAnalyses();
    document.getElementById('saved-modal-overlay').style.display = 'flex';
}

function closeSavedAnalyses() {
    document.getElementById('saved-modal-overlay').style.display = 'none';
}

function renderSavedAnalyses() {
    const container = document.getElementById('saved-analyses-list');
    if (!container) return;

    const saved = getSavedAnalyses();

    if (saved.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding:var(--space-2xl);">
                <i class="fas fa-bookmark" style="font-size:2rem;color:var(--text-muted);margin-bottom:var(--space-md);display:block;"></i>
                <p>No saved analyses yet. Click "Save" on any result to bookmark it.</p>
            </div>`;
        return;
    }

    container.innerHTML = saved.map((item, idx) => {
        const icon = item.module === 'transport' ? 'fa-truck' : 'fa-ship';
        return `
            <div class="saved-item">
                <div class="saved-item-icon"><i class="fas ${icon}"></i></div>
                <div class="saved-item-content">
                    <div class="saved-item-title">${item.title}</div>
                    <div class="saved-item-meta">${item.timeLabel}</div>
                    <div class="saved-item-summary">${item.summary}</div>
                </div>
                <div class="saved-item-actions">
                    <button onclick="copySavedItem(${idx})" title="Copy"><i class="fas fa-copy"></i></button>
                    <button class="delete-btn" onclick="deleteSavedItem(${idx})" title="Delete"><i class="fas fa-trash"></i></button>
                </div>
            </div>`;
    }).join('');
}

function deleteSavedItem(idx) {
    const saved = getSavedAnalyses();
    saved.splice(idx, 1);
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    renderSavedAnalyses();
    initAnalysisCounter();
    showToast('Analysis removed', 'info');
}

function copySavedItem(idx) {
    const saved = getSavedAnalyses();
    const item = saved[idx];
    if (!item) return;

    const text = `📋 LSOP Saved Analysis\n${item.title}\n${item.timeLabel}\n${'─'.repeat(30)}\n${item.summary}\n${'─'.repeat(30)}\nGenerated by LSOP v4.0`;

    navigator.clipboard.writeText(text).then(() => {
        showCopyFeedback();
        showToast('Saved analysis copied!', 'success');
    });
}

// ========================================
//  ANALYSIS COUNTER
// ========================================
const ANALYSIS_COUNT_KEY = 'lsop-analysis-count';

// Helper functions for storage
function getHistory() {
    try {
        return JSON.parse(localStorage.getItem('lsop-history') || '[]');
    } catch (e) { return []; }
}

function getSavedAnalyses() {
    try {
        return JSON.parse(localStorage.getItem('lsop-saved-analyses') || '[]');
    } catch (e) { return []; }
}

// Standardized Formatting Helper
function formatNum(num, decimals = 0) {
    if (num === null || num === undefined || isNaN(num)) return '-';
    const n = parseFloat(num);
    if (isNaN(n)) return '-';
    return n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}
window.formatNum = formatNum;

function initAnalysisCounter() {
    const el = document.getElementById('hs-analyses');
    if (!el) return;

    const historyCount = getHistory().length;
    const savedCount = getSavedAnalyses().length;
    el.textContent = historyCount + savedCount;
}

function incrementAnalysisCount() {
    let count = parseInt(localStorage.getItem(ANALYSIS_COUNT_KEY) || '0');
    count++;
    localStorage.setItem(ANALYSIS_COUNT_KEY, String(count));
    initAnalysisCounter();
}
// ========================================
//  LOAD SIMULATOR
// ========================================
function initLoadSimulator() {
    const canvas = document.getElementById('load-canvas');
    const select = document.getElementById('sim-vehicle-select');
    const btnRun = document.getElementById('btn-run-sim');
    const btnRotate = document.getElementById('btn-rotate-sim');
    const btnAuto = document.getElementById('btn-sim-auto');

    if (!canvas || !select) return;

    // Populate select with vehicles
    function populateSelect() {
        if (typeof VEHICLES !== 'undefined') {
            select.innerHTML = '';
            VEHICLES.forEach((v, index) => {
                const opt = document.createElement('option');
                opt.value = index;
                opt.textContent = `${v.name} (${v.deckLength}x${v.deckWidth}m)`;
                select.appendChild(opt);
            });
        }
    }
    populateSelect();

    let rotationAngle = Math.PI / 4;
    let isDragging = false;
    let lastX = 0;

    function render(isAuto = false) {
        if (!canvas.offsetParent) return; // Don't render if hidden

        const l = parseFloat(document.getElementById('sim-l').value) || 0;
        const w = parseFloat(document.getElementById('sim-w').value) || 0;
        const h = parseFloat(document.getElementById('sim-h').value) || 0;
        const wt = parseFloat(document.getElementById('sim-wt').value) || 0;

        // Auto-select logic
        if (isAuto) {
            const best = (typeof VEHICLES !== 'undefined') ? VEHICLES.findIndex(v =>
                l <= v.deckLength &&
                w <= v.deckWidth &&
                wt <= v.payload &&
                (h + v.deckHeight) <= 4.2
            ) : -1;
            if (best !== -1) {
                select.value = best;
                if (typeof showToast === 'function') {
                    showToast(`Optimal vehicle suggested: ${VEHICLES[best].name}`, 'info');
                }
            }
        }

        const vehicle = (typeof VEHICLES !== 'undefined') ? (VEHICLES[select.value] || VEHICLES[0]) : null;
        if (!vehicle) return;

        const cargo = { l, w, h, wt };
        drawIsometric(canvas, vehicle, cargo, rotationAngle);
        updateSimStats(vehicle, cargo);
    }

    // Interaction Listeners
    btnRun.addEventListener('click', () => render());
    if (btnAuto) btnAuto.addEventListener('click', () => render(true));

    btnRotate.addEventListener('click', () => {
        rotationAngle += Math.PI / 2;
        render();
    });

    // Drag to rotate
    canvas.addEventListener('mousedown', (e) => { isDragging = true; lastX = e.clientX; });
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const delta = e.clientX - lastX;
        rotationAngle += delta * 0.01;
        lastX = e.clientX;
        render();
    });
    window.addEventListener('mouseup', () => { isDragging = false; });

    // Input changes
    ['sim-l', 'sim-w', 'sim-h', 'sim-wt'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', () => {
            const v = (typeof VEHICLES !== 'undefined') ? (VEHICLES[select.value] || VEHICLES[0]) : null;
            if (v) {
                const l = parseFloat(document.getElementById('sim-l').value) || 0;
                const w = parseFloat(document.getElementById('sim-w').value) || 0;
                const weight = parseFloat(document.getElementById('sim-wt').value) || 0;
                const h = parseFloat(document.getElementById('sim-h').value) || 0;

                if (l > v.deckLength || w > v.deckWidth || weight > v.payload || (h + v.deckHeight) > 4.2) {
                    const best = VEHICLES.find(veh => l <= veh.deckLength && w <= veh.deckWidth && weight <= veh.payload && (h + veh.deckHeight) <= 4.2);
                    if (best) select.value = VEHICLES.indexOf(best);
                }
            }
            render();
        });
    });

    select.addEventListener('change', () => render(false));

    // Reflow handler
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) setTimeout(render, 50);
    });
    observer.observe(canvas);

    window.addEventListener('resize', () => render());

    // Expose render for tab switching
    canvas._forceRender = () => render();
}

// ========================================
//  3D ISOMETRIC SIMULATOR
// ========================================
function drawIsometric(canvas, vehicle, cargo, angle) {
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;
    const w = canvas.width = container.clientWidth;
    const h = canvas.height = container.clientHeight;

    ctx.clearRect(0, 0, w, h);

    // Scale factor
    const maxDim = Math.max(vehicle.deckLength, vehicle.deckWidth, 12);
    const scale = (Math.min(w, h) * 0.45) / maxDim;

    const cx = w / 2;
    const cy = h / 2 + (scale * 2);

    function project(x, y, z) {
        const xOffset = x - vehicle.deckLength / 2;
        const yOffset = y - vehicle.deckWidth / 2;
        const px = cx + (xOffset * Math.cos(angle) - yOffset * Math.sin(angle)) * scale;
        const py = cy + (xOffset * Math.sin(angle) + yOffset * Math.cos(angle)) * 0.5 * scale - z * scale;
        return { x: px, y: py };
    }

    // Draw Deck (Ground)
    drawBox(ctx, project, vehicle.deckLength, vehicle.deckWidth, 0.2, 'rgba(51, 65, 85, 0.9)', '#1e293b');

    // Dimension lines for Deck
    drawDimLine(ctx, project(0, 0, 0), project(vehicle.deckLength, 0, 0), `${vehicle.deckLength}m`, -20);
    drawDimLine(ctx, project(vehicle.deckLength, 0, 0), project(vehicle.deckLength, vehicle.deckWidth, 0), `${vehicle.deckWidth}m`, 20);

    // Draw Cargo
    const fits = cargo.l <= vehicle.deckLength && cargo.w <= vehicle.deckWidth && cargo.wt <= vehicle.payload && (cargo.h + vehicle.deckHeight) <= 4.2;
    const color = fits ? 'rgba(14, 165, 233, 0.5)' : 'rgba(239, 68, 68, 0.5)';
    const stroke = fits ? '#0ea5e9' : '#ef4444';

    const ox = (vehicle.deckLength - cargo.l) / 2;
    const oy = (vehicle.deckWidth - cargo.w) / 2;

    const cargoProj = (x, y, z) => project(x + ox, y + oy, z + 0.2);

    if (cargo.l > 0 && cargo.w > 0 && cargo.h > 0) {
        drawBox(ctx, cargoProj, cargo.l, cargo.w, cargo.h, color, stroke);

        // Cargo Dimension Labels
        drawDimLine(ctx, cargoProj(0, 0, cargo.h), cargoProj(cargo.l, 0, cargo.h), `L: ${cargo.l}m`, -15, '#fff');
        drawDimLine(ctx, cargoProj(0, 0, cargo.h), cargoProj(0, cargo.w, cargo.h), `W: ${cargo.w}m`, 15, '#fff');
        drawDimLine(ctx, cargoProj(cargo.l, cargo.w, 0), cargoProj(cargo.l, cargo.w, cargo.h), `H: ${cargo.h}m`, 15, '#fff');
    }
}

function drawBox(ctx, proj, wl, ww, wh, fill, stroke) {
    const p = [
        proj(0, 0, 0), proj(wl, 0, 0), proj(wl, ww, 0), proj(0, ww, 0),
        proj(0, 0, wh), proj(wl, 0, wh), proj(wl, ww, wh), proj(0, ww, wh)
    ];

    // Simple painter's algorithm: draw bottom, then back faces, then top
    const faces = [
        [0, 1, 2, 3], // Bottom
        [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], // Sides
        [4, 5, 6, 7]  // Top
    ];

    faces.forEach((f, i) => {
        ctx.beginPath();
        ctx.moveTo(p[f[0]].x, p[f[0]].y);
        for (let j = 1; j < f.length; j++) ctx.lineTo(p[f[j]].x, p[f[j]].y);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();

        if (i === 5) { // Top highlight
            ctx.fillStyle = 'rgba(255,255,255,0.1)';
            ctx.fill();
        }
    });
}

function drawDimLine(ctx, p1, p2, text, offset, color = '#64748b') {
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const ox = Math.cos(angle + Math.PI / 2) * offset;
    const oy = Math.sin(angle + Math.PI / 2) * offset;

    const s1 = { x: p1.x + ox, y: p1.y + oy };
    const s2 = { x: p2.x + ox, y: p2.y + oy };

    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.setLineDash([2, 2]);
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(s1.x, s1.y);
    ctx.moveTo(p2.x, p2.y); ctx.lineTo(s2.x, s2.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y); ctx.lineTo(s2.x, s2.y);
    ctx.stroke();

    // Arrows
    const arrowSize = 4;
    ctx.save();
    ctx.translate(s1.x, s1.y); ctx.rotate(angle);
    ctx.moveTo(0, 0); ctx.lineTo(arrowSize, -arrowSize); ctx.moveTo(0, 0); ctx.lineTo(arrowSize, arrowSize);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(s2.x, s2.y); ctx.rotate(angle + Math.PI);
    ctx.moveTo(0, 0); ctx.lineTo(arrowSize, -arrowSize); ctx.moveTo(0, 0); ctx.lineTo(arrowSize, arrowSize);
    ctx.stroke();
    ctx.restore();

    // Text
    ctx.font = 'bold 10px var(--font-mono)';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(text, (s1.x + s2.x) / 2, (s1.y + s2.y) / 2 - 5);
}

function updateSimStats(vehicle, cargo) {
    const nameEl = document.getElementById('sim-vehicle-name');
    const summaryEl = document.getElementById('sim-load-summary');
    if (!nameEl || !summaryEl) return;

    nameEl.textContent = vehicle.name;

    const fits = cargo.l <= vehicle.deckLength && cargo.w <= vehicle.deckWidth;
    const weightOk = cargo.wt <= vehicle.payload;
    const totalHeight = cargo.h + vehicle.deckHeight;
    const heightOk = totalHeight <= 4.2;

    if (fits && weightOk && heightOk) {
        summaryEl.innerHTML = `<span style="color:var(--accent-success);font-weight:700;"><i class="fas fa-check-circle"></i> OPTIMAL CONFIGURATION</span><br>
                               Deck: ${vehicle.deckLength}x${vehicle.deckWidth}m | Payload: ${formatNum(vehicle.payload)}kg<br>
                               Transport Height: ${totalHeight.toFixed(2)}m (Within 4.2m Limit)`;
    } else {
        let issues = [];
        if (!fits) issues.push("Dimensions exceed deck");
        if (!weightOk) issues.push("Exceeds Payload");
        if (!heightOk) issues.push(`Overheight (${totalHeight.toFixed(2)}m > 4.2m)`);

        summaryEl.innerHTML = `<span style="color:var(--accent-danger);font-weight:700;"><i class="fas fa-exclamation-triangle"></i> NOT RECOMMENDED</span><br>
                               ${issues.join(' &middot; ')}<br>
                               <small>Try selecting a "Special" or larger vehicle type.</small>`;
    }
}
