const navToggle = document.getElementById('nav-toggle');
const navBurger = document.querySelector('.nav-burger');

function closeNav() {
    if (navToggle) navToggle.checked = false;
    document.body.classList.remove('nav-open');
}

document.querySelectorAll('.nav-menu a').forEach((link) => {
    link.addEventListener('click', closeNav);
});

if (navToggle) {
    navToggle.addEventListener('change', () => {
        document.body.classList.toggle('nav-open', navToggle.checked);
        if (navBurger) {
            navBurger.setAttribute('aria-label', navToggle.checked ? 'Close menu' : 'Open menu');
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
});

async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
}

function getCaElement(btn) {
    const selector = btn.dataset.copy;
    if (selector) {
        const el = document.querySelector(selector);
        if (el) return el;
    }
    return btn.closest('.ca-field')?.querySelector('.ca-address') ?? null;
}

document.querySelectorAll('.ca-copy[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const el = getCaElement(btn);
        if (!el) return;

        const text = el.textContent.trim();

        try {
            await copyToClipboard(text);
            btn.classList.add('copied');
            btn.setAttribute('aria-label', 'Copied');
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.setAttribute('aria-label', 'Copy contract address');
            }, 2000);
        } catch {

        }
    });
});

/* Pizza day: $41 for 10,000 BTC → today's ~$776M for those coins */
const PIZZA_COST_USD = 41;
const BTC_10K_VALUE_NOW = 776_000_000;

function formatRegret(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    }).format(amount);
}

function calculateRegret(soldUsd) {
    const amount = Math.max(0, Number(soldUsd) || 0);
    return (amount / PIZZA_COST_USD) * BTC_10K_VALUE_NOW;
}

const regretInput = document.getElementById('regret-input');
const regretOutput = document.getElementById('regret-output');
const regretCalcBtn = document.getElementById('regret-calc');

let regretAnimFrame = null;
let displayedRegret = 0;

function getDisplayedRegret() {
    if (!regretOutput) return 0;
    const stored = Number(regretOutput.dataset.value);
    return Number.isFinite(stored) ? stored : displayedRegret;
}

function animateRegretTo(target) {
    if (!regretOutput) return;

    if (regretAnimFrame) cancelAnimationFrame(regretAnimFrame);

    const from = getDisplayedRegret();
    const duration = 1400;
    const start = performance.now();

    regretOutput.classList.remove('is-done');
    regretOutput.classList.add('is-calculating');
    if (regretCalcBtn) regretCalcBtn.disabled = true;

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const current = from + (target - from) * easeOutCubic(progress);

        displayedRegret = current;
        regretOutput.dataset.value = String(current);
        regretOutput.textContent = formatRegret(current);

        if (progress < 1) {
            regretAnimFrame = requestAnimationFrame(tick);
            return;
        }

        displayedRegret = target;
        regretOutput.dataset.value = String(target);
        regretOutput.textContent = formatRegret(target);
        regretOutput.classList.remove('is-calculating');
        regretOutput.classList.add('is-done');
        regretAnimFrame = null;
        if (regretCalcBtn) regretCalcBtn.disabled = false;

        setTimeout(() => regretOutput.classList.remove('is-done'), 500);
    }

    regretAnimFrame = requestAnimationFrame(tick);
}

function runRegretCalculator() {
    if (!regretInput || !regretOutput) return;
    const target = calculateRegret(regretInput.value);
    animateRegretTo(target);
}

if (regretCalcBtn) {
    regretCalcBtn.addEventListener('click', runRegretCalculator);
}

if (regretInput) {
    regretInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            runRegretCalculator();
        }
    });
}
