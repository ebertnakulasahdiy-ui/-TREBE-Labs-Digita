/* ============================================
   TREBE Labs Digita — category.js
   Shared Logic: Search, Filter, Favorites
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // ============================================
    // SIDEBAR TOGGLE (Shared across all pages)
    // ============================================
    const sidebar        = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const hamburgerBtn   = document.getElementById('hamburgerBtn');
    const sidebarClose   = document.getElementById('sidebarClose');
    const themeToggle    = document.getElementById('themeToggle');

    function openSidebar() {
        if (!sidebar) return;
        sidebar.classList.add('open');
        if (sidebarOverlay) sidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        if (!sidebar) return;
        sidebar.classList.remove('open');
        if (sidebarOverlay) sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (hamburgerBtn) hamburgerBtn.addEventListener('click', openSidebar);
    if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    // ============================================
    // THEME (Persist across all pages)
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
    // KEYBOARD SHORTCUTS
    // ============================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
            closeSidebar();
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const search = document.querySelector('.toolbar-search input') || document.querySelector('.search-input');
            if (search) search.focus();
        }
    });

    // ============================================
    // TOOL CARDS SETUP
    // ============================================
    const toolGrid      = document.getElementById('toolGrid');
    const catEmptyState = document.getElementById('catEmptyState');
    const toolsCount    = document.getElementById('toolsCount');
    const filterChips   = document.querySelectorAll('.filter-chip');

    if (!toolGrid) return; // Exit early if no tool grid on this page

    const allCards = Array.from(toolGrid.querySelectorAll('.tool-card'));
    let activeFilter = 'all';
    let searchQuery  = '';

    // ============================================
    // FAVORITES (localStorage)
    // ============================================
    const FAV_KEY = 'trebe-favorites';

    function getFavorites() {
        try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
        catch { return []; }
    }

    function toggleFavorite(toolId) {
        let favs = getFavorites();
        if (favs.includes(toolId)) {
            favs = favs.filter(id => id !== toolId);
        } else {
            favs.push(toolId);
        }
        localStorage.setItem(FAV_KEY, JSON.stringify(favs));
        return favs.includes(toolId);
    }

    // Apply saved favorite states on load
    const favs = getFavorites();
    allCards.forEach(card => {
        const id  = card.getAttribute('data-tool-id');
        const btn = card.querySelector('.fav-btn');
        if (id && btn && favs.includes(id)) {
            btn.classList.add('active');
            btn.querySelector('i').className = 'bi bi-heart-fill';
        }
    });

    // Favorite button click
    allCards.forEach(card => {
        const btn = card.querySelector('.fav-btn');
        if (!btn) return;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const toolId = btn.getAttribute('data-tool-id');
            const isNowFav = toggleFavorite(toolId);
            btn.classList.toggle('active', isNowFav);
            btn.querySelector('i').className = isNowFav ? 'bi bi-heart-fill' : 'bi bi-heart';

            // Show toast if TREBE.Notify is available
            if (window.TREBE && window.TREBE.Notify) {
                window.TREBE.Notify.show(
                    isNowFav ? 'Ditambahkan ke Favorit ❤️' : 'Dihapus dari Favorit',
                    isNowFav ? 'success' : 'info'
                );
            }
        });
    });

    // ============================================
    // FILTER & SEARCH LOGIC
    // ============================================
    function filterAndSearch() {
        const favIds = getFavorites();
        let visible  = 0;

        allCards.forEach(card => {
            const status   = card.getAttribute('data-status') || '';
            const toolId   = card.getAttribute('data-tool-id') || '';
            const nameText = (card.getAttribute('data-name') || '').toLowerCase();
            const tagsText = (card.getAttribute('data-tags') || '').toLowerCase();
            const cardText = (card.textContent || '').toLowerCase();

            // Filter check
            const filterPass =
                activeFilter === 'all'     ? true :
                activeFilter === 'ready'   ? status === 'ready' :
                activeFilter === 'soon'    ? status === 'soon' :
                activeFilter === 'favorite'? favIds.includes(toolId) :
                true;

            // Search check
            const searchPass =
                !searchQuery ||
                nameText.includes(searchQuery) ||
                tagsText.includes(searchQuery) ||
                cardText.includes(searchQuery);

            const show = filterPass && searchPass;
            card.style.display = show ? '' : 'none';
            if (show) visible++;
        });

        if (catEmptyState) catEmptyState.hidden = visible > 0;
        if (toolsCount) {
            toolsCount.innerHTML = `Menampilkan <span>${visible}</span> dari ${allCards.length} tools`;
        }
    }

    // Search inputs (both header & toolbar)
    const searchInputs = document.querySelectorAll('.search-input, .toolbar-search input');
    searchInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim().toLowerCase();
            // Sync both inputs
            searchInputs.forEach(other => {
                if (other !== e.target) other.value = e.target.value;
            });
            filterAndSearch();
        });
    });

    // Filter chips
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeFilter = chip.getAttribute('data-filter');
            filterAndSearch();
        });
    });

    // Tool Card Navigation → tool.html
    allCards.forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.fav-btn')) return;
            e.preventDefault();
            const id = card.getAttribute('data-tool-id');
            if (!id) return;
            // Determine path depth
            const depth = window.location.pathname.split('/').filter(Boolean).length;
            const root  = depth > 1 ? '../'.repeat(depth - 1) : '';
            window.location.href = `${root}tool.html?id=${encodeURIComponent(id)}`;
        });
    });

    // Initial render
    filterAndSearch();
});
