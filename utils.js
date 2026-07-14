/* ============================================
   TREBE Labs Digita — utils.js
   Global Utilities (Toast, Offline, etc)
   ============================================ */

const Utils = {
    // --- Toast Notification ---
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toastEl = document.createElement('div');
        toastEl.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'primary'} border-0`;
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');

        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;

        container.appendChild(toastEl);
        const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
        toast.show();

        toastEl.addEventListener('hidden.bs.toast', () => {
            toastEl.remove();
        });
    },

    // --- Offline Detection ---
    initOfflineDetection() {
        window.addEventListener('offline', () => {
            this.showToast('Koneksi internet terputus. Beberapa fitur mungkin tidak berfungsi.', 'error');
        });
        window.addEventListener('online', () => {
            this.showToast('Koneksi internet kembali. Anda online.', 'success');
        });
    },

    // --- Keyboard Shortcuts ---
    initShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+K for search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const search = document.getElementById('toolSearch') || document.getElementById('searchInput');
                if (search) search.focus();
            }
        });
    },

    // --- File Utils ---
    formatBytes(bytes, decimals = 2) {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Utils.initOfflineDetection();
    Utils.initShortcuts();
});
