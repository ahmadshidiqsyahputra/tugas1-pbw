document.addEventListener('DOMContentLoaded', function() {
    const page = window.location.pathname.split('/').pop();

    // ======================= LOGIN =======================
    if (page === 'index.html') {

        
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const email = document.getElementById('email').value.trim();
                const password = document.getElementById('password').value;
                if (typeof dataPengguna !== 'undefined') {
                    const user = dataPengguna.find(u => u.email === email && u.password === password);
                    if (user) {
                        sessionStorage.setItem('loggedInUser', JSON.stringify(user));
                        window.location.href = 'dashboard.html';
                    } else {
                        alert('email/password yang anda masukkan salah');
                    }
                } else {
                    alert('Data pengguna tidak tersedia');
                }
            });
        }

        //lupa & daftar
        const modalLupa = document.getElementById('modalLupa');
        const modalDaftar = document.getElementById('modalDaftar');
        const lupaBtn = document.getElementById('lupaPasswordBtn');
        const daftarBtn = document.getElementById('daftarBtn');
        if (lupaBtn) lupaBtn.onclick = () => { if (modalLupa) modalLupa.style.display = 'flex'; };
        if (daftarBtn) daftarBtn.onclick = () => { if (modalDaftar) modalDaftar.style.display = 'flex'; };
        const closeBtns = document.querySelectorAll('.close');
        closeBtns.forEach(btn => {
            btn.onclick = () => {
                if (modalLupa) modalLupa.style.display = 'none';
                if (modalDaftar) modalDaftar.style.display = 'none';
            };
        });
        window.onclick = (e) => {
            if (e.target === modalLupa) modalLupa.style.display = 'none';
            if (e.target === modalDaftar) modalDaftar.style.display = 'none';
        };
        const sendResetBtn = document.getElementById('sendResetBtn');
        if (sendResetBtn) sendResetBtn.onclick = () => {
            alert('Reset password dikirim');
            if (modalLupa) modalLupa.style.display = 'none';
        };
        const registerBtn = document.getElementById('registerBtn');
        if (registerBtn) registerBtn.onclick = () => {
            alert('Pendaftaran berhasil');
            if (modalDaftar) modalDaftar.style.display = 'none';
        };
    }

    // ======================= DASHBOARD =======================
    else if (page === 'dashboard.html') {
        if (!sessionStorage.getItem('loggedInUser')) {
            window.location.href = 'login.html';
            return;
        }
        const user = JSON.parse(sessionStorage.getItem('loggedInUser'));
        const hour = new Date().getHours();
        let greet = hour < 12 ? 'Selamat Pagi' : (hour < 16 ? 'Selamat Siang' : (hour < 19 ? 'Selamat Sore' : 'Selamat Malam'));
        const greetingSpan = document.getElementById('greeting');
        if (greetingSpan) greetingSpan.innerText = `${greet}, ${user.nama}`;
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) logoutBtn.onclick = () => {
            sessionStorage.removeItem('loggedInUser');
            window.location.href = 'index.html';
        };

        // Monitoring DO
        const monitoringBody = document.getElementById('monitoringBody');
        if (monitoringBody && typeof dataTracking !== 'undefined') {
            const entries = Object.entries(dataTracking);
            for (let i = 0; i < Math.min(entries.length, 5); i++) {
                const [doNum, info] = entries[i];
                let progress = info.status === 'Dikirim' ? '100%' : (info.status === 'Dalam Perjalanan' ? '60%' : '20%');
                const row = monitoringBody.insertRow();
                row.insertCell(0).innerText = doNum;
                row.insertCell(1).innerText = info.nama;
                row.insertCell(2).innerHTML = `<span class="status-badge">${info.status}</span>`;
                row.insertCell(3).innerHTML = `<div class="progress-bar"><div style="width:${progress}" class="progress-fill"></div></div>`;
            }
        }

        // Rekap stok
        const rekapBody = document.getElementById('rekapBody');
        if (rekapBody && typeof dataBahanAjar !== 'undefined') {
            for (let i = 0; i < Math.min(dataBahanAjar.length, 5); i++) {
                const item = dataBahanAjar[i];
                const row = rekapBody.insertRow();
                row.insertCell(0).innerText = item.kodeBarang;
                row.insertCell(1).innerText = item.namaBarang;
                row.insertCell(2).innerText = item.stok;
            }
        }
    }

    // ======================= STOK =======================
    else if (page === 'stok.html') {
    if (typeof dataBahanAjar === 'undefined') {
        console.error('dataBahanAjar tidak ditemukan!');
        return;
    }

    const IMG_BASE = 'asset/';

    // Mapping kode barang
    const coverMap = {
        'SKOM4101': 'pengantar_komunikasi.jpg',
        'EKMA4213': 'manajemen_keuangan.jpg',
        'ADPU4334': 'kepemimpinan.jpg',
        'BIOL4223': 'mikrobiologi.jpg',
        'PAUD4306': 'paud_perkembangan.jpeg'
    };

    function getCoverUrl(item) {
        if (item.cover) return item.cover;
        let fileName = coverMap[item.kodeBarang];
        if (!fileName) {
            const nama = (item.namaBarang || '').toLowerCase();
            if (nama.includes('komunikasi')) fileName = 'pengantar_komunikasi.jpg';
            else if (nama.includes('keuangan')) fileName = 'manajemen_keuangan.jpg';
            else if (nama.includes('kepemimpinan')) fileName = 'kepemimpinan.jpg';
            else if (nama.includes('biologi')) fileName = 'mikrobiologi.jpg';
            else if (nama.includes('paud') || nama.includes('perkembangan')) fileName = 'paud_perkembangan.jpeg';
            else fileName = 'default.jpg';
        }
        const fullPath = IMG_BASE + fileName;
        console.log(`[DEBUG] Mencoba gambar: ${fullPath} untuk ${item.namaBarang} (${item.kodeBarang})`);
        return fullPath;
    }

    if (typeof dataBahanAjar === 'undefined') {
        console.error('dataBahanAjar tidak ditemukan');
        return;
    }

    function renderStok() {
        const tbody = document.getElementById('stokBody');
        if (!tbody) return;
        tbody.innerHTML = '';
        for (let i = 0; i < dataBahanAjar.length; i++) {
            const item = dataBahanAjar[i];
            const row = tbody.insertRow();

            
            const imgCell = row.insertCell(0);
            const img = document.createElement('img');
            img.style.width = '50px';
            img.style.height = '60px';
            img.style.objectFit = 'cover';
            img.style.borderRadius = '6px';
            img.alt = item.namaBarang;
            img.src = item.cover || 'asset/default.jpg'; // jika cover tidak ada
            img.onerror = () => { img.src = 'asset/default.jpg'; };
            imgCell.appendChild(img);

            // kolom lainnya...
            row.insertCell(1).innerText = item.kodeLokasi || '';
            row.insertCell(2).innerText = item.kodeBarang || '';
            row.insertCell(3).innerText = item.namaBarang || '';
            row.insertCell(4).innerText = item.jenisBarang || '';
            row.insertCell(5).innerText = item.edisi || '';
            row.insertCell(6).innerText = item.stok || 0;

            const btnHapus = document.createElement('button');
            btnHapus.innerText = 'Hapus';
            btnHapus.className = 'btn-small';
            btnHapus.onclick = (function(idx) {
                return function() { dataBahanAjar.splice(idx, 1); renderStok(); };
            })(i);
            row.insertCell(7).appendChild(btnHapus);
        }
    }

    // tambah stok sama seperti sebelumnya, tetapi simpan cover dengan path asset
    const tambahBtn = document.getElementById('tambahBarisBtn');
    const modal = document.getElementById('modalTambahStok');
    const simpanBtn = document.getElementById('simpanStokBaru');
    if (tambahBtn && modal) {
        tambahBtn.onclick = () => modal.style.display = 'flex';
        const closeSpan = modal.querySelector('.close');
        if (closeSpan) closeSpan.onclick = () => modal.style.display = 'none';
        window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    }
    if (simpanBtn) {
        simpanBtn.onclick = () => {
            const newItem = {
                kodeLokasi: document.getElementById('newKodeLokasi').value,
                kodeBarang: document.getElementById('newKodeBarang').value,
                namaBarang: document.getElementById('newNamaBarang').value,
                jenisBarang: document.getElementById('newJenis').value,
                edisi: document.getElementById('newEdisi').value,
                stok: parseInt(document.getElementById('newStok').value) || 0,
                cover: document.getElementById('newCover').value.trim() || 'asset/default.jpg'
            };
            if (newItem.kodeBarang && newItem.namaBarang) {
                dataBahanAjar.push(newItem);
                renderStok();
                modal.style.display = 'none';
                // reset form
                document.getElementById('newKodeLokasi').value = '';
                document.getElementById('newKodeBarang').value = '';
                document.getElementById('newNamaBarang').value = '';
                document.getElementById('newJenis').value = '';
                document.getElementById('newEdisi').value = '';
                document.getElementById('newStok').value = '';
                document.getElementById('newCover').value = '';
                alert('Baris stok baru ditambahkan!');
            } else {
                alert('Kode Barang dan Nama Barang wajib diisi');
            }
        };
    }

    renderStok();
    
    }

    // ======================= TRACKING =======================
    else if (page === 'tracking.html') {
        const cariBtn = document.getElementById('cariBtn');
        if (cariBtn) {
            cariBtn.onclick = () => {
                const doNum = document.getElementById('noDO').value.trim();
                if (typeof dataTracking === 'undefined') {
                    alert('Data tracking tidak tersedia');
                    return;
                }
                const data = dataTracking[doNum];
                const hasilDiv = document.getElementById('hasilTracking');
                if (!data) {
                    alert('Nomor DO tidak ditemukan');
                    if (hasilDiv) hasilDiv.style.display = 'none';
                    return;
                }
                const barang = (typeof dataBahanAjar !== 'undefined') ? dataBahanAjar.find(b => b.kodeBarang === data.paket) : null;
                const namaPaket = barang ? barang.namaBarang : data.paket;
                let progress = data.status === 'Dikirim' ? '100%' : (data.status === 'Dalam Perjalanan' ? '60%' : '30%');
                if (hasilDiv) {
                    hasilDiv.style.display = 'block';
                    hasilDiv.innerHTML = `
                        <h3>Tracking DO: ${doNum}</h3>
                        <div><strong>Nama:</strong> ${data.nama}</div>
                        <div><strong>Status:</strong> ${data.status}
                            <div class="progress-bar"><div style="width:${progress}" class="progress-fill"></div></div>
                        </div>
                        <div><strong>Ekspedisi:</strong> ${data.ekspedisi}</div>
                        <div><strong>Tanggal Kirim:</strong> ${data.tanggalKirim}</div>
                        <div><strong>Paket:</strong> ${namaPaket}</div>
                        <div><strong>Total:</strong> ${data.total}</div>
                        <hr><h4>Riwayat</h4><ul>${data.perjalanan.map(p => `<li>📌 ${p.waktu} - ${p.keterangan}</li>`).join('')}</ul>
                    `;
                }
            };
        }
    }

    // ======================= LAPORAN =======================
    else if (page === 'laporan.html') {
        // Tabel Monitoring Progress DO
        if (typeof dataTracking !== 'undefined' && dataTracking) {
            const doBody = document.getElementById('doBody');
            if (doBody) {
                doBody.innerHTML = ''; // kosongkan dulu
                Object.entries(dataTracking).forEach(([doNum, info]) => {
                    let progress = info.status === 'Dikirim' ? '100%' : (info.status === 'Dalam Perjalanan' ? '60%' : '20%');
                    const row = doBody.insertRow();
                    row.insertCell(0).innerText = doNum;
                    row.insertCell(1).innerText = info.nama;
                    row.insertCell(2).innerHTML = `<span class="status-badge">${info.status}</span>`;
                    row.insertCell(3).innerHTML = `<div class="progress-bar"><div style="width:${progress}" class="progress-fill"></div></div>`;
                });
            } else {
                console.warn("Elemen doBody tidak ditemukan di laporan.html");
            }
        } else {
            console.warn("dataTracking tidak tersedia di laporan.html");
        }

    // Tabel Rekap Bahan Ajar
    if (typeof dataBahanAjar !== 'undefined' && dataBahanAjar) {
        const rekapBody = document.getElementById('rekapBody');
        if (rekapBody) {
            rekapBody.innerHTML = '';
            dataBahanAjar.forEach(item => {
                const row = rekapBody.insertRow();
                row.insertCell(0).innerText = item.kodeBarang;
                row.insertCell(1).innerText = item.namaBarang;
                row.insertCell(2).innerText = item.stok;
            });
        } else {
            console.warn("Elemen rekapBody tidak ditemukan di laporan.html");
        }
    } else {
        console.warn("dataBahanAjar tidak tersedia di laporan.html");
    }
}

// ======================= HISTORI =======================
    else if (page === 'histori.html') {
        const historiBody = document.getElementById('historiBody');
        if (historiBody && typeof dataTracking !== 'undefined') {
            Object.entries(dataTracking).forEach(([doNum, trans]) => {
                const row = historiBody.insertRow();
                row.insertCell(0).innerText = doNum;
                row.insertCell(1).innerText = trans.nama;
                row.insertCell(2).innerText = trans.tanggalKirim;
                row.insertCell(3).innerText = trans.total;
                row.insertCell(4).innerHTML = `<span class="status-badge">${trans.status}</span>`;
            });
            if (Object.keys(dataTracking).length === 0) {
                historiBody.innerHTML = '<tr><td colspan="5">Belum ada histori transaksi</td></tr>';
            }
        }
    }

    // ======================= AUTENTIKASI hanya bisa dibagian login =======================
    if (page !== 'index.html') {
        if (!sessionStorage.getItem('loggedInUser')) {
            window.location.href = 'index.html';
        }
    }
});