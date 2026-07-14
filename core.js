/* ============================================
   TREBE Labs Digita — core.js
   Global Controller — Theme, Storage, Toast
   ============================================ */
(function() {
    'use strict';

    // ============================================
    // STORAGE MANAGER
    // ============================================
    const Storage = {
        set(key, val) { try { localStorage.setItem('trebe_' + key, JSON.stringify(val)); } catch(e) {} },
        get(key, fallback) { try { const v = localStorage.getItem('trebe_' + key); return v ? JSON.parse(v) : fallback; } catch(e) { return fallback; } },
        remove(key) { localStorage.removeItem('trebe_' + key); }
    };

    // ============================================
    // THEME MANAGER — MUST WORK ON ALL PAGES
    // ============================================
    function initTheme() {
        const saved = Storage.get('theme', 'dark');
        document.documentElement.setAttribute('data-theme', saved);

        // Find ALL theme toggle buttons on the page
        document.addEventListener('click', (e) => {
            const toggle = e.target.closest('.theme-toggle');
            if (!toggle) return;
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            Storage.set('theme', next);
        });
    }

    // ============================================
    // SIDEBAR MANAGER — WORKS ON ALL PAGES
    // ============================================
    function initSidebar() {
        document.addEventListener('click', (e) => {
            const hamburger = e.target.closest('.hamburger, #hamburgerBtn');
            const close = e.target.closest('.sidebar-close, #sidebarClose');
            const overlay = e.target.closest('.sidebar-overlay, #sidebarOverlay');

            const sidebar = document.getElementById('sidebar');
            const sidebarOverlay = document.getElementById('sidebarOverlay');
            if (!sidebar) return;

            if (hamburger) {
                sidebar.classList.add('open');
                if (sidebarOverlay) sidebarOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
            if (close || overlay) {
                sidebar.classList.remove('open');
                if (sidebarOverlay) sidebarOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // ============================================
    // TOAST NOTIFICATION
    // ============================================
    function showToast(msg, type) {
        type = type || 'info';
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
            container.style.zIndex = '9999';
            document.body.appendChild(container);
        }
        const colors = { success: 'bg-success', error: 'bg-danger', info: 'bg-primary', warning: 'bg-warning text-dark' };
        const icons = { success: 'check-circle-fill', error: 'exclamation-triangle-fill', info: 'info-circle-fill', warning: 'exclamation-triangle-fill' };

        const el = document.createElement('div');
        el.className = 'toast align-items-center text-white border-0 ' + (colors[type] || colors.info);
        el.setAttribute('role', 'alert');
        el.innerHTML = '<div class="d-flex"><div class="toast-body"><i class="bi bi-' + (icons[type] || icons.info) + ' me-2"></i>' + msg + '</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>';
        container.appendChild(el);
        const t = new bootstrap.Toast(el, { delay: 3500 });
        t.show();
        el.addEventListener('hidden.bs.toast', () => el.remove());
    }

    // ============================================
    // HISTORY MANAGER
    // ============================================
    function addHistory(toolId, toolName) {
        let h = Storage.get('history', []);
        h = h.filter(x => x.id !== toolId);
        h.unshift({ id: toolId, name: toolName, time: Date.now() });
        if (h.length > 30) h = h.slice(0, 30);
        Storage.set('history', h);
    }

    // ============================================
    // FILE UTILITIES
    // ============================================
    function formatBytes(bytes) {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 5000);
    }

    function downloadText(text, filename, mime) {
        const blob = new Blob([text], { type: mime || 'text/plain' });
        downloadBlob(blob, filename);
    }

    // ============================================
    // KEYBOARD SHORTCUTS
    // ============================================
    function initShortcuts() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const s = document.querySelector('.search-input') || document.querySelector('.toolbar-search input');
                if (s) s.focus();
            }
            if (e.key === 'Escape') {
                const sidebar = document.getElementById('sidebar');
                if (sidebar && sidebar.classList.contains('open')) {
                    sidebar.classList.remove('open');
                    const o = document.getElementById('sidebarOverlay');
                    if (o) o.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    }

    // ============================================
    // INIT ON LOAD
    // ============================================
    initTheme();

    document.addEventListener('DOMContentLoaded', () => {
        initSidebar();
        initShortcuts();
    });

    // ============================================
    // EXPOSE GLOBAL API
    // ============================================
    window.TREBE = {
        Storage,
        toast: showToast,
        addHistory,
        formatBytes,
        downloadBlob,
        downloadText
    };

})();
