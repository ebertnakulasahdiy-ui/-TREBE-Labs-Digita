/* ============================================
   TREBE Labs Digita — tool.js
   Dynamic Tool Workspace Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const urlParams = new URLSearchParams(window.location.search);
    const toolId = urlParams.get('id');

    const toolTitle = document.getElementById('toolTitle');
    const toolDesc = document.getElementById('toolDesc');
    const toolIcon = document.getElementById('toolIcon');
    const workspaceArea = document.getElementById('workspaceArea');
    const progressArea = document.getElementById('progressArea');
    const progressBar = document.getElementById('progressBar');
    const resultArea = document.getElementById('resultArea');
    const resultContent = document.getElementById('resultContent');
    const resetBtn = document.getElementById('resetBtn');
    const backBtn = document.getElementById('backBtn');

    // Go back in history
    backBtn.addEventListener('click', () => {
        if (document.referrer) {
            window.history.back();
        } else {
            window.location.href = 'index.html';
        }
    });

    if (!toolId) {
        toolTitle.textContent = "Tool Tidak Ditemukan";
        toolDesc.textContent = "ID tool tidak valid.";
        workspaceArea.innerHTML = `<div class="alert alert-danger">Terjadi kesalahan. Silakan kembali ke Dashboard.</div>`;
        return;
    }

    // ============================================
    // Tool Definitions & Logic
    // ============================================
    
    // Categorize tool by prefix
    const prefix = toolId.split('-')[0];
    let type = 'file'; // default
    
    if (prefix === 'qr') type = 'qr';
    else if (prefix === 'biz') type = 'calc';
    else if (prefix === 'lib') type = 'lib';
    else if (prefix === 'ai') type = 'ai';
    else if (prefix === 'seo') type = 'seo';

    // Mock Tool Data (in real app, fetch from JSON/DB)
    const toolData = {
        title: toolId.toUpperCase().replace(/-/g, ' '),
        desc: "Silakan gunakan tool ini dengan mengisi input di bawah.",
        icon: '<i class="bi bi-tools"></i>'
    };

    // Refine data based on type
    if (type === 'qr') {
        toolData.icon = '<i class="bi bi-qr-code"></i>';
        toolData.desc = "Generate QR Code dengan cepat dan mudah.";
    } else if (type === 'calc') {
        toolData.icon = '<i class="bi bi-calculator"></i>';
        toolData.desc = "Kalkulator bisnis otomatis.";
    } else if (type === 'file') {
        toolData.icon = '<i class="bi bi-file-earmark"></i>';
        toolData.desc = "Upload file Anda untuk memulai proses.";
    } else if (type === 'seo') {
        toolData.icon = '<i class="bi bi-search"></i>';
        toolData.desc = "Optimalkan website Anda dengan tools SEO ini.";
    }

    // Set Header
    toolTitle.textContent = toolData.title;
    toolDesc.textContent = toolData.desc;
    toolIcon.innerHTML = toolData.icon;

    // ============================================
    // Render Workspace
    // ============================================
    
    function renderFileWorkspace() {
        workspaceArea.innerHTML = `
            <div class="drop-zone" id="dropZone">
                <div class="drop-zone-icon"><i class="bi bi-cloud-arrow-up"></i></div>
                <div class="drop-zone-text">Pilih atau Drop File Disini</div>
                <div class="drop-zone-hint">Maksimal ukuran file: 50MB</div>
                <input type="file" id="fileInput" hidden>
            </div>
            <div id="filePreviewContainer"></div>
            <div class="mt-4 text-center">
                <button class="btn btn-primary px-4 py-2" id="startBtn" disabled><i class="bi bi-play-fill"></i> Mulai Proses</button>
            </div>
        `;

        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');
        const startBtn = document.getElementById('startBtn');
        const previewContainer = document.getElementById('filePreviewContainer');
        let selectedFile = null;

        // Drag events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(evt => {
            dropZone.addEventListener(evt, e => {
                e.preventDefault();
                e.stopPropagation();
            });
        });

        ['dragenter', 'dragover'].forEach(evt => {
            dropZone.addEventListener(evt, () => dropZone.classList.add('dragover'));
        });

        ['dragleave', 'drop'].forEach(evt => {
            dropZone.addEventListener(evt, () => dropZone.classList.remove('dragover'));
        });

        dropZone.addEventListener('drop', e => {
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleFile(e.dataTransfer.files[0]);
            }
        });

        dropZone.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) handleFile(fileInput.files[0]);
        });

        function handleFile(file) {
            selectedFile = file;
            const sizeStr = Utils.formatBytes(file.size);
            previewContainer.innerHTML = `
                <div class="file-preview">
                    <div class="file-preview-icon"><i class="bi bi-file-earmark-fill fs-3"></i></div>
                    <div class="file-preview-info">
                        <div class="file-name">${file.name}</div>
                        <div class="file-size">${sizeStr}</div>
                    </div>
                    <button class="btn btn-sm btn-link text-danger" id="removeFile"><i class="bi bi-x-lg"></i></button>
                </div>
            `;
            startBtn.disabled = false;

            document.getElementById('removeFile').addEventListener('click', () => {
                selectedFile = null;
                fileInput.value = '';
                previewContainer.innerHTML = '';
                startBtn.disabled = true;
            });
        }

        startBtn.addEventListener('click', () => {
            if (!selectedFile) return;
            startFakeProcess();
        });
    }

    function renderQRWorkspace() {
        workspaceArea.innerHTML = `
            <div class="row">
                <div class="col-md-7">
                    <div class="tool-form">
                        <div class="form-group">
                            <label>Masukkan Data (Teks/URL)</label>
                            <textarea class="form-control" id="qrData" rows="4" placeholder="Ketik disini..."></textarea>
                        </div>
                        <button class="btn btn-primary w-100" id="generateBtn">Generate QR Code</button>
                    </div>
                </div>
                <div class="col-md-5 text-center d-flex flex-column align-items-center justify-content-center">
                    <div id="qrcode" class="bg-white p-3 rounded d-inline-block" style="min-width: 200px; min-height: 200px;"></div>
                    <button class="btn btn-outline-light btn-sm mt-3" id="downloadQR" hidden><i class="bi bi-download"></i> Download PNG</button>
                </div>
            </div>
        `;

        const qrData = document.getElementById('qrData');
        const generateBtn = document.getElementById('generateBtn');
        const qrcodeContainer = document.getElementById('qrcode');
        const downloadQR = document.getElementById('downloadQR');
        let qrcode = null;

        generateBtn.addEventListener('click', () => {
            const val = qrData.value.trim();
            if (!val) {
                Utils.showToast("Data tidak boleh kosong!", "error");
                return;
            }
            qrcodeContainer.innerHTML = "";
            qrcode = new QRCode(qrcodeContainer, {
                text: val,
                width: 200,
                height: 200,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
            downloadQR.hidden = false;
            Utils.showToast("QR Code berhasil dibuat!", "success");
        });

        downloadQR.addEventListener('click', () => {
            const img = qrcodeContainer.querySelector('img');
            if (img) {
                const a = document.createElement('a');
                a.href = img.src;
                a.download = 'trebe-qr.png';
                a.click();
            }
        });
    }

    function renderCalcWorkspace() {
        // Build a generic calculator for demonstration
        workspaceArea.innerHTML = `
            <div class="row">
                <div class="col-md-6 tool-form">
                    <div class="form-group">
                        <label>Biaya Beli / Produksi (Rp)</label>
                        <input type="number" class="form-control" id="calcCost" placeholder="Contoh: 50000">
                    </div>
                    <div class="form-group">
                        <label>Harga Jual (Rp)</label>
                        <input type="number" class="form-control" id="calcPrice" placeholder="Contoh: 75000">
                    </div>
                    <button class="btn btn-primary w-100 mt-3" id="calcBtn">Hitung Keuntungan</button>
                </div>
                <div class="col-md-6">
                    <div class="bg-dark p-4 rounded border" style="border-color: var(--border-color) !important;">
                        <h4 class="mb-4 text-center">Hasil Kalkulasi</h4>
                        <div class="d-flex justify-content-between mb-2 border-bottom pb-2" style="border-color: var(--border-color) !important;">
                            <span class="text-secondary">Profit Nominal</span>
                            <strong id="resProfit">Rp 0</strong>
                        </div>
                        <div class="d-flex justify-content-between mb-2 border-bottom pb-2" style="border-color: var(--border-color) !important;">
                            <span class="text-secondary">Margin Keuntungan</span>
                            <strong id="resMargin">0%</strong>
                        </div>
                        <div class="d-flex justify-content-between">
                            <span class="text-secondary">Markup</span>
                            <strong id="resMarkup">0%</strong>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const calcBtn = document.getElementById('calcBtn');
        calcBtn.addEventListener('click', () => {
            const cost = parseFloat(document.getElementById('calcCost').value);
            const price = parseFloat(document.getElementById('calcPrice').value);

            if (isNaN(cost) || isNaN(price) || cost <= 0) {
                Utils.showToast("Masukkan angka yang valid", "error");
                return;
            }

            const profit = price - cost;
            const margin = (profit / price) * 100;
            const markup = (profit / cost) * 100;

            document.getElementById('resProfit').textContent = `Rp ${profit.toLocaleString('id-ID')}`;
            document.getElementById('resMargin').textContent = `${margin.toFixed(2)}%`;
            document.getElementById('resMarkup').textContent = `${markup.toFixed(2)}%`;
            Utils.showToast("Kalkulasi selesai", "success");
        });
    }

    function renderAIWorkspace() {
        workspaceArea.innerHTML = `
            <div class="ai-chat-container">
                <div class="ai-chat-history" id="chatArea">
                    <div class="ai-message bot">
                        <div class="msg-avatar"><i class="bi bi-robot"></i></div>
                        <div class="msg-content">
                            Halo! Saya AI TREBE. Saya siap membantu Anda menggunakan fitur <strong>${toolData.title}</strong> hari ini. Apa yang ingin Anda buat atau tanyakan?
                        </div>
                    </div>
                </div>
                <div class="ai-chat-input-area">
                    <div class="ai-input-wrapper">
                        <textarea class="form-control ai-input" id="aiInput" placeholder="Ketik perintah atau pertanyaan Anda di sini..." rows="1"></textarea>
                        <button class="ai-send-btn" id="aiSendBtn" aria-label="Kirim"><i class="bi bi-send-fill"></i></button>
                    </div>
                    <div class="ai-disclaimer">AI TREBE dapat membuat kesalahan. Harap periksa kembali informasi penting.</div>
                </div>
            </div>
        `;

        const aiSendBtn = document.getElementById('aiSendBtn');
        const aiInput = document.getElementById('aiInput');
        const chatArea = document.getElementById('chatArea');

        // Auto-resize textarea
        aiInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
            if(this.value === '') this.style.height = 'auto';
        });

        const sendMessage = () => {
            const text = aiInput.value.trim();
            if (!text) return;
            
            // User msg
            chatArea.innerHTML += `
                <div class="ai-message user">
                    <div class="msg-avatar"><i class="bi bi-person-fill"></i></div>
                    <div class="msg-content">${text}</div>
                </div>
            `;
            aiInput.value = '';
            aiInput.style.height = 'auto';
            chatArea.scrollTop = chatArea.scrollHeight;

            // Typing indicator
            const typingId = 'typing-' + Date.now();
            chatArea.innerHTML += `
                <div class="ai-message bot" id="${typingId}">
                    <div class="msg-avatar"><i class="bi bi-robot"></i></div>
                    <div class="msg-content typing-indicator">
                        <span></span><span></span><span></span>
                    </div>
                </div>
            `;
            chatArea.scrollTop = chatArea.scrollHeight;

            // Mock AI response
            setTimeout(() => {
                document.getElementById(typingId).remove();
                chatArea.innerHTML += `
                    <div class="ai-message bot">
                        <div class="msg-avatar"><i class="bi bi-robot"></i></div>
                        <div class="msg-content">
                            Ini adalah mode demonstrasi. Untuk fungsi penuh, sistem sedang menunggu integrasi API AI (Prompt Bagian 3). Namun struktur ini sudah 100% siap untuk dihubungkan.
                        </div>
                    </div>
                `;
                chatArea.scrollTop = chatArea.scrollHeight;
            }, 1500);
        };

        aiSendBtn.addEventListener('click', sendMessage);
        aiInput.addEventListener('keypress', e => { 
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }

    function renderDefaultWorkspace() {
        workspaceArea.innerHTML = `<div class="alert alert-info border-0" style="background: rgba(255,255,255,0.05); color: #fff;">Antarmuka untuk tool ini sedang disiapkan.</div>`;
    }

    function renderSEOWorkspace() {
        workspaceArea.innerHTML = `
            <div class="row">
                <div class="col-md-7">
                    <div class="tool-form">
                        <div class="form-group">
                            <label>URL Website / Konten (Opsional)</label>
                            <input type="url" class="form-control" id="seoUrl" placeholder="https://example.com">
                        </div>
                        <div class="form-group">
                            <label>Parameter Spesifik Tools</label>
                            <textarea class="form-control" id="seoData" rows="3" placeholder="Ketik kata kunci atau konten terkait di sini..."></textarea>
                        </div>
                        <button class="btn btn-primary w-100" id="seoBtn"><i class="bi bi-gear-fill"></i> Jalankan Proses SEO</button>
                    </div>
                </div>
                <div class="col-md-5">
                    <div class="bg-dark p-4 rounded border h-100 d-flex flex-column" style="border-color: var(--border-color) !important;">
                        <h4 class="mb-4 text-center">Hasil Optimasi</h4>
                        <div class="flex-grow-1 d-flex align-items-center justify-content-center text-secondary text-center" id="seoResultArea">
                            Hasil generator atau analisa akan muncul di sini.
                        </div>
                    </div>
                </div>
            </div>
        `;

        const seoBtn = document.getElementById('seoBtn');
        const seoResultArea = document.getElementById('seoResultArea');

        seoBtn.addEventListener('click', () => {
            const btn = seoBtn;
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Memproses...';
            
            setTimeout(() => {
                btn.disabled = false;
                btn.innerHTML = '<i class="bi bi-gear-fill"></i> Jalankan Proses SEO';
                seoResultArea.innerHTML = `
                    <div class="w-100 text-start">
                        <div class="alert alert-success mb-2 py-2">Proses berhasil!</div>
                        <p class="small text-white">Ini adalah mock data hasil SEO. Pada Production (Prompt 4), fitur ini akan terhubung ke API atau logika generator khusus.</p>
                        <pre class="bg-black p-2 rounded text-success small border border-secondary"><code>&lt;meta name="description" content="..."&gt;</code></pre>
                        <button class="btn btn-sm btn-outline-light w-100"><i class="bi bi-clipboard"></i> Salin Hasil</button>
                    </div>
                `;
                Utils.showToast("Optimasi SEO berhasil dieksekusi", "success");
            }, 1200);
        });
    }

    // Process rendering
    if (type === 'file') renderFileWorkspace();
    else if (type === 'qr') renderQRWorkspace();
    else if (type === 'calc') renderCalcWorkspace();
    else if (type === 'ai') renderAIWorkspace();
    else if (type === 'seo') renderSEOWorkspace();
    else renderDefaultWorkspace();

    // ============================================
    // Fake Processing Logic (For File Tools)
    // ============================================
    function startFakeProcess() {
        workspaceArea.hidden = true;
        progressArea.hidden = false;
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) progress = 100;
            
            progressBar.style.width = `${progress}%`;
            progressBar.setAttribute('aria-valuenow', Math.round(progress));
            
            if (progress === 100) {
                clearInterval(interval);
                setTimeout(() => {
                    progressArea.hidden = true;
                    resultArea.hidden = false;
                    Utils.showToast("Proses berhasil!", "success");
                }, 500);
            }
        }, 300);
    }

    resetBtn.addEventListener('click', () => {
        resultArea.hidden = true;
        progressArea.hidden = true;
        workspaceArea.hidden = false;
        progressBar.style.width = '0%';
        if (type === 'file') renderFileWorkspace(); // Reset file input
    });

    document.getElementById('downloadBtn').addEventListener('click', () => {
        Utils.showToast("Memulai pengunduhan file...", "info");
    });
});
