/* ============================================
   TREBE Labs Digita — script.js
   Dashboard Interactions (Mobile-First Fixed)
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // --- DOM References ---
    const sidebar        = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const hamburgerBtn   = document.getElementById('hamburgerBtn');
    const sidebarClose   = document.getElementById('sidebarClose');
    const themeToggle    = document.getElementById('themeToggle');
    const searchInput    = document.getElementById('searchInput');
    const cardGrid       = document.getElementById('cardGrid');
    const emptyState     = document.getElementById('emptyState');

    // ============================================
    // SIDEBAR TOGGLE
    // ============================================
    function openSidebar() {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', openSidebar);
    if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
            closeSidebar();
        }
        // Ctrl+K → focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if (searchInput) searchInput.focus();
        }
    });

    // ============================================
    // THEME TOGGLE
    // ============================================
    const THEME_KEY = 'trebe-theme';

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);
    }

    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    // ============================================
    // CATEGORY SEARCH
    // ============================================
    if (searchInput && cardGrid) {
        const cards = cardGrid.querySelectorAll('.category-card');

        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim().toLowerCase();
            let visibleCount = 0;

            cards.forEach((card) => {
                const category = (card.getAttribute('data-category') || '').toLowerCase();
                const title = (card.querySelector('.card-title')?.textContent || '').toLowerCase();
                const match = !query || category.includes(query) || title.includes(query);

                card.style.display = match ? '' : 'none';
                if (match) visibleCount++;
            });

            if (emptyState) emptyState.hidden = visibleCount > 0;
        });
    }
});
