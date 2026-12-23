/* =====================================================================
   DATA INDUK INVENTARIS — STAI As-Sunnah
   Aplikasi satu halaman (tanpa framework). Server: Google Apps Script.
   ===================================================================== */
(function () {
  'use strict';

  var K = window.KONFIG || {};
  var DEMO = !K.API_URL;
  var app = document.getElementById('app');
  var KONDISI = ['BAIK', 'RUSAK RINGAN', 'RUSAK BERAT', 'HILANG'];
  var LABEL_K = { 'BAIK': 'Baik', 'RUSAK RINGAN': 'Rusak Ringan', 'RUSAK BERAT': 'Rusak Berat', 'HILANG': 'Hilang', 'BELUM DICEK': 'Belum Dicek' };
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  // ------------------------------------------------------------ IKON
  function ik(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    cari: ik('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    scan: ik('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>'),
    qr: ik('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
    kembali: ik('<path d="m15 18-6-6 6-6"/>'),
    tambah: ik('<path d="M12 5v14M5 12h14"/>'),
    cek: ik('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>'),
    edit: ik('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    pindah: ik('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    hapus: ik('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
    keluar: ik('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    tutup: ik('<path d="M18 6 6 18M6 6l12 12"/>'),
    kunci: ik('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    cetak: ik('<path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>'),
    grafik: ik('<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>'),
    info: ik('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>'),
    kamera: ik('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/>'),
    kotak: ik('<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
    ruang: ik('<path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M14 12h.01"/>'),
    lapor: ik('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>'),
    sheet: ik('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>'),
    orang: ik('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    unduh: ik('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>'),
    hp: ik('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>'),
    kosong: ik('<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5"/>')
  };

  // ------------------------------------------------------------ UTIL
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || document).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function kls(k) { return 'k-' + String(k || 'BELUM DICEK').replace(/ /g, '-'); }
  function lencana(k) { k = k || 'BELUM DICEK'; return '<span class="lencana ' + kls(k) + '">' + esc(LABEL_K[k] || k) + '</span>'; }
  function angka(n) { return (Number(n) || 0).toLocaleString('id-ID'); }
  function rupiah(n) { return n === '' || n == null || isNaN(Number(n)) ? '-' : 'Rp' + angka(n); }
  function rupiahRingkas(n) {
    n = Number(n) || 0;
    var f = function (x) { return x.toLocaleString('id-ID', { maximumFractionDigits: 1 }); };
    if (n >= 1e9) return 'Rp' + f(n / 1e9) + ' M';
    if (n >= 1e6) return 'Rp' + f(n / 1e6) + ' jt';
    return rupiah(n);
  }
  function bulanID(p) { var m = String(p || '').match(/^(\d{4})-(\d{2})/); return m ? BULAN[+m[2] - 1] + ' ' + m[1] : p; }
  function tglID(s) {
    var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
    if (!m) return s || '-';
    return +m[3] + ' ' + BULAN[+m[2] - 1].slice(0, 3) + ' ' + m[1] + (m[4] ? ', ' + m[4] + '.' + m[5] : '');
  }
  function periodeIni() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function tidur(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function simpanLokal(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function bacaLokal(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function alamatApp() { return (K.ALAMAT_APLIKASI || (location.origin + location.pathname)).replace(/index\.html$/, ''); }
  function urlRuang(kode) { var a = alamatApp(); return a + (a.indexOf('?') >= 0 ? '&' : '?') + 'r=' + encodeURIComponent(kode); }
  // Foto Google Drive → tautan gambar mini yang bisa ditampilkan di <img>
  function urlFoto(u, lebar) {
    u = String(u || ''); if (!u) return '';
    if (u.indexOf('data:') === 0) return u;
    var m = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
    return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w' + (lebar || 400) : u;
  }
  function memuat(teks) { return '<div class="memuat"><div class="putar"></div><div>' + esc(teks || 'Memuat data…') + '</div></div>'; }
  function kosong(teks) { return '<div class="kosong">' + I.kosong + '<p>' + teks + '</p></div>'; }

  var tToast;
  function toast(pesan, galat) {
    var t = $('#toast');
    t.textContent = pesan; t.className = 'toast tampil' + (galat ? ' galat' : '');
    clearTimeout(tToast); tToast = setTimeout(function () { t.className = 'toast' + (galat ? ' galat' : ''); }, galat ? 4800 : 2800);
  }
  function tampilkanGalat(e) { toast((e && (e.pesan || e.message)) || 'Terjadi kesalahan.', true); }

  // ------------------------------------------------------------ SESI
  var S = { token: bacaLokal('inv_token'), user: bacaLokal('inv_user'), meta: null };
  function login() { return !!(S.token && S.user); }
  function admin() { return login() && String(S.user.r || '').toUpperCase() === 'ADMIN'; }
  function setSesi(token, user) { S.token = token; S.user = user; simpanLokal('inv_token', token); simpanLokal('inv_user', user); renderAkun(); }
  function hapusSesi() { try { bersihkanCache(); } catch (e) { } S.token = null; S.user = null; simpanLokal('inv_token', null); simpanLokal('inv_user', null); renderAkun(); }

  // ------------------------------------------------------------ API
  // Cache tampilan: halaman yang pernah dibuka langsung tampil dari HP, lalu diperbarui diam-diam.
  var AKSI_TULIS = { cek: 1, simpanAset: 1, pindahAset: 1, hapusAset: 1, simpanRuang: 1, statusRuang: 1, aturBagian: 1, hapusRuang: 1, login: 1, logout: 1 };
  S.cache = {};
  function kunciCache(action, data) { return 'inv_c:' + action + ':' + ((data && data.kode) || '').toUpperCase() + ':' + (login() ? 1 : 0); }
  function bersihkanCache() {
    S.cache = {}; S.meta = null;
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('inv_c:') === 0) localStorage.removeItem(k); }); } catch (e) { }
  }
  function apiSWR(action, data, tampil) {
    var k = kunciCache(action, data), lama = S.cache[k] || bacaLokal(k), teksLama = lama ? JSON.stringify(lama) : '';
    if (lama) { S.cache[k] = lama; try { tampil(lama, true); } catch (e) { if (window.console) console.error(e); } }
    return api(action, data).then(function (baru) {
      S.cache[k] = baru; simpanLokal(k, baru);
      if (JSON.stringify(baru) !== teksLama) tampil(baru, false);
      return baru;
    }, function (e) { if (!lama || (e && e.kode !== 0)) throw e; });
  }
  function api(action, data) {
    return apiInti(action, data).then(function (r) { if (AKSI_TULIS[action]) bersihkanCache(); return r; });
  }
  function apiInti(action, data) {
    var body = Object.assign({}, data || {}, { action: action, token: S.token || '' });
    if (DEMO) {
      return tidur(220).then(function () {
        try { return JSON.parse(JSON.stringify(DEMO_API(action, body))); }
        catch (e) { return Promise.reject(e.pesan ? e : { pesan: e.message || String(e), kode: e.kode }); }
      }).catch(tangani401);
    }
    return fetch(K.API_URL, {
      method: 'POST', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    }).catch(function () {
      throw { kode: 0, pesan: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.' };
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw { kode: j.kode, pesan: j.pesan };
      return j.data;
    }).catch(tangani401);
  }
  function tangani401(e) {
    if (e && e.kode === 401) { hapusSesi(); }
    throw e;
  }
  function muatMeta(paksa) {
    if (S.meta && !paksa) return Promise.resolve(S.meta);
    var k = kunciCache('meta', {}), c = S.cache[k] || bacaLokal(k);
    if (c && !paksa) { S.meta = c; return Promise.resolve(c); }
    return api('meta').then(function (m) { S.meta = m; S.cache[k] = m; simpanLokal(k, m); return m; });
  }

  // ------------------------------------------------------------ MODAL
  function modal(o) {
    var root = $('#modal-root');
    var el = document.createElement('div');
    el.className = 'modal-latar';
    el.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(o.judul) + '">' +
      '<div class="modal-kepala"><h3>' + esc(o.judul) + '</h3><button type="button" data-tutup aria-label="Tutup">' + I.tutup + '</button></div>' +
      '<div class="modal-isi">' + (o.isi || '') + '</div>' +
      (o.kaki ? '<div class="modal-kaki">' + o.kaki + '</div>' : '') + '</div>';
    root.appendChild(el);
    document.body.style.overflow = 'hidden';
    var selesai = false;
    function tutup() {
      if (selesai) return; selesai = true;
      el.remove();
      if (!root.children.length) document.body.style.overflow = '';
      document.removeEventListener('keydown', esc_);
      if (o.saatTutup) o.saatTutup();
    }
    function esc_(ev) { if (ev.key === 'Escape' && root.lastElementChild === el) tutup(); }
    document.addEventListener('keydown', esc_);
    el.addEventListener('mousedown', function (ev) { if (ev.target === el) tutup(); });
    $$('[data-tutup]', el).forEach(function (b) { b.addEventListener('click', tutup); });
    var fokus = $('input:not([type=hidden]):not([readonly]), select, textarea', el);
    if (fokus && window.innerWidth > 640) setTimeout(function () { fokus.focus(); }, 50);
    return { el: el, tutup: tutup };
  }

  function konfirmasi(judul, pesan, label, bahaya) {
    return new Promise(function (res) {
      var m = modal({
        judul: judul, isi: '<p style="margin:0">' + pesan + '</p>',
        kaki: '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn ' + (bahaya ? 'btn-bahaya' : 'btn-utama') + '" data-ya>' + esc(label || 'Ya, lanjutkan') + '</button>',
        saatTutup: function () { res(false); }
      });
      $('[data-ya]', m.el).addEventListener('click', function () { res(true); m.tutup(); });
    });
  }

  function tombolSibuk(btn, sibuk, teks) {
    if (!btn) return;
    if (sibuk) { btn.dataset.asli = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="putar" style="width:18px;height:18px;border-width:2px"></span> ' + esc(teks || 'Menyimpan…'); }
    else { btn.disabled = false; if (btn.dataset.asli) btn.innerHTML = btn.dataset.asli; }
  }

  // ------------------------------------------------------------ LOGIN & AKUN
  function renderAkun() {
    var a = $('#akun-area');
    if (!login()) {
      a.innerHTML = '<button class="btn btn-top" id="btn-masuk">' + I.kunci + '<span>Masuk <span class="sembunyi-hp">Wakil IV</span></span></button>';
      $('#btn-masuk').onclick = function () { mintaLogin().then(function (ok) { if (ok) rute(); }); };
    } else {
      var n = String(S.user.n || S.user.u || '?');
      a.innerHTML = '<button class="akun-chip" id="btn-akun" title="Akun"><span class="av">' + esc(n.charAt(0).toUpperCase()) + '</span><span class="sembunyi-hp">' + esc(n.split(' ')[0]) + '</span></button>';
      $('#btn-akun').onclick = menuAkun;
    }
  }

  function mintaLogin(alasan) {
    return new Promise(function (res) {
      var berhasil = false;
      var m = modal({
        judul: 'Masuk sebagai Anggota Wakil IV',
        isi: (alasan ? '<div class="info-publik">' + I.info + '<div>' + esc(alasan) + '</div></div>' : '') +
          '<form class="form" id="f-login" autocomplete="on">' +
          '<label class="fld"><span>Username</span><input type="text" name="username" autocomplete="username" autocapitalize="none" required></label>' +
          '<label class="fld"><span>Password</span><input type="password" name="password" autocomplete="current-password" required></label>' +
          (DEMO ? '<p class="kecil muted" style="margin:0">Mode demo — admin: <b>demo</b> / <b>demo123</b> · petugas: <b>petugas</b> / <b>demo123</b></p>' : '') +
          '<button class="btn btn-utama btn-besar btn-penuh" type="submit">' + I.kunci + 'Masuk</button>' +
          '<p class="kecil muted" style="margin:0;text-align:center">Akun dibuat oleh admin Wakil IV. Lupa password? Hubungi admin.</p>' +
          '</form>',
        saatTutup: function () { res(berhasil); }
      });
      $('#f-login', m.el).addEventListener('submit', function (ev) {
        ev.preventDefault();
        var f = ev.target, btn = $('button[type=submit]', f);
        tombolSibuk(btn, true, 'Memeriksa…');
        api('login', { username: f.username.value, password: f.password.value }).then(function (r) {
          setSesi(r.token, r.user); berhasil = true; m.tutup();
          toast('Selamat datang, ' + (r.user.n || r.user.u) + '.');
        }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
      });
    });
  }

  function wajibMasuk(alasan) {
    if (login()) return Promise.resolve(true);
    return mintaLogin(alasan);
  }

  function menuAkun() {
    var u = S.user;
    var m = modal({
      judul: 'Akun Saya',
      isi: '<dl class="detail" style="margin-bottom:16px"><dt>Nama</dt><dd>' + esc(u.n) + '</dd><dt>Username</dt><dd>' + esc(u.u) + '</dd>' +
        '<dt>Jabatan</dt><dd>' + esc(u.j || '-') + '</dd><dt>Peran</dt><dd>' + esc(u.r || 'PETUGAS') + '</dd></dl>' +
        '<div class="menu-akun">' +
        '<a class="btn btn-garis" href="#/rekap" data-tutup>' + I.grafik + 'Rekap Pengecekan Bulanan</a>' +
        (admin() ? '<a class="btn btn-garis-biru" href="#/qr" data-tutup>' + I.qr + 'Cetak QR Ruangan</a>' : '') +
        (K.LINK_SPREADSHEET ? '<a class="btn btn-garis" href="' + esc(K.LINK_SPREADSHEET) + '" target="_blank" rel="noopener">' + I.sheet + 'Buka Spreadsheet Database</a>' : '') +
        (sudahTerpasang() ? '' : '<a class="btn btn-garis" href="#/pasang" data-tutup>' + I.unduh + 'Pasang Aplikasi di Perangkat Ini</a>') +
        '<button class="btn btn-krem" id="b-pw">' + I.kunci + 'Ganti Password</button>' +
        '<button class="btn btn-bahaya" id="b-keluar">' + I.keluar + 'Keluar</button></div>'
    });
    $('#b-keluar', m.el).onclick = function () {
      api('logout').catch(function () { });
      hapusSesi(); m.tutup(); toast('Anda telah keluar.'); rute();
    };
    $('#b-pw', m.el).onclick = function () { m.tutup(); gantiPassword(); };
  }

  function gantiPassword() {
    var m = modal({
      judul: 'Ganti Password',
      isi: '<form class="form" id="f-pw">' +
        '<label class="fld"><span>Password lama</span><input type="password" name="lama" autocomplete="current-password" required></label>' +
        '<label class="fld"><span>Password baru</span><input type="password" name="baru" minlength="6" autocomplete="new-password" required><small>Minimal 6 karakter.</small></label>' +
        '<label class="fld"><span>Ulangi password baru</span><input type="password" name="ulang" autocomplete="new-password" required></label>' +
        '<button class="btn btn-utama btn-penuh" type="submit">Simpan Password</button></form>'
    });
    $('#f-pw', m.el).addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = ev.target;
      if (f.baru.value !== f.ulang.value) return toast('Ulangan password baru tidak sama.', true);
      var btn = $('button', f); tombolSibuk(btn, true);
      api('gantiPassword', { lama: f.lama.value, baru: f.baru.value }).then(function () {
        m.tutup(); toast('Password berhasil diganti.');
      }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
    });
  }

  // ------------------------------------------------------------ PEMINDAI QR
  var libPemindai;
  function muatSkrip(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function bukaPemindai() {
    var pemindai = null;
    var m = modal({
      judul: 'Pindai QR Ruangan',
      isi: '<div id="pemindai" class="pemindai"></div><p class="kecil muted" style="text-align:center;margin:10px 0 0">Arahkan kamera ke stiker QR di pintu ruangan.</p>',
      saatTutup: function () { if (pemindai) { try { pemindai.stop().catch(function () { }); } catch (e) { } } }
    });
    (libPemindai || (libPemindai = muatSkrip('lib/html5-qrcode.min.js'))).then(function () {
      pemindai = new window.Html5Qrcode('pemindai');
      return pemindai.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 230, height: 230 } }, function (teks) {
        var kode = null;
        try { kode = new URL(teks).searchParams.get('r'); } catch (e) { }
        if (!kode && /^[A-Z0-9-]{2,30}$/i.test(teks)) kode = teks;
        if (!kode) { toast('QR ini bukan QR ruangan inventaris.', true); return; }
        m.tutup(); location.hash = '#/r/' + encodeURIComponent(kode.toUpperCase());
      });
    }).catch(function () {
      $('#pemindai', m.el).outerHTML = '<div class="info-publik">' + I.info + '<div>Kamera tidak dapat dibuka. Izinkan akses kamera di browser, atau pindai QR langsung dengan aplikasi kamera HP.</div></div>';
    });
  }

  // ------------------------------------------------------------ PASANG APLIKASI (PWA)
  var promptPasang = null;
  function sudahTerpasang() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function jenisPerangkat() {
    var ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'laptop';
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); promptPasang = e;
    $$('[data-pasang]').forEach(function (b) { b.hidden = false; });
  });
  window.addEventListener('appinstalled', function () {
    promptPasang = null; toast('Aplikasi berhasil dipasang. Buka dari ikon di layar HP Anda.');
    $$('[data-pasang]').forEach(function (b) { b.hidden = true; });
  });
  function tombolPasang(kelas) {
    if (sudahTerpasang()) return '';
    return '<button type="button" class="btn ' + (kelas || 'btn-garis') + '" data-pasang>' + I.unduh + 'Pasang Aplikasi</button>';
  }
  function pasang() {
    if (promptPasang) {
      promptPasang.prompt();
      promptPasang.userChoice.then(function (r) { if (r.outcome === 'accepted') promptPasang = null; }).catch(function () { });
      return;
    }
    location.hash = '#/pasang';
  }
  document.addEventListener('click', function (ev) { if (ev.target.closest('[data-pasang]')) { ev.preventDefault(); pasang(); } });

  var LANGKAH = {
    android: ['HP Android (Chrome)', ['Buka alamat aplikasi di <b>Google Chrome</b>.', 'Ketuk tombol <b>Pasang Aplikasi</b> di atas, <i>atau</i> ketuk menu <b>⋮</b> di pojok kanan atas → <b>Instal aplikasi</b> / <b>Tambahkan ke layar utama</b>.', 'Ketuk <b>Instal</b>. Ikon logo kampus muncul di layar HP.']],
    ios: ['iPhone / iPad (Safari)', ['Buka alamat aplikasi di <b>Safari</b> (bukan Chrome).', 'Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas) di bawah layar.', 'Gulir, pilih <b>Tambahkan ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.']],
    laptop: ['Laptop / Komputer (Chrome atau Edge)', ['Buka alamat aplikasi di <b>Chrome</b> atau <b>Edge</b>.', 'Klik tombol <b>Pasang Aplikasi</b> di atas, <i>atau</i> klik ikon <b>Instal</b> (layar kecil dengan panah) di ujung kanan bilah alamat.', 'Klik <b>Instal</b>. Aplikasi bisa dibuka dari menu Start / Desktop.']]
  };
  function halPasang() {
    judulHalaman('Pasang Aplikasi');
    var dev = jenisPerangkat(), terpasang = sudahTerpasang();
    var urut = [dev].concat(['android', 'ios', 'laptop'].filter(function (k) { return k !== dev; }));
    app.innerHTML =
      '<section class="pasang-hero">' +
      '<img src="img/logo.png" alt="Logo STAI As-Sunnah" class="pasang-logo">' +
      '<div><h1>Pasang Aplikasi DATA INDUK INVENTARIS</h1>' +
      '<p class="muted">Pasang di HP atau laptop agar bisa dibuka langsung dari ikon logo kampus, layar penuh seperti aplikasi biasa. Gratis, tanpa Play Store, dan selalu otomatis versi terbaru.</p>' +
      (terpasang ? '<span class="lencana k-SUDAH">Aplikasi sudah terpasang di perangkat ini</span>'
        : '<div class="hero-aksi"><button type="button" class="btn btn-utama btn-besar" id="b-pasang-utama"' + (promptPasang || dev !== 'ios' ? '' : ' hidden') + '>' + I.unduh + 'Pasang Aplikasi</button>' +
          (dev === 'ios' ? '<span class="kecil muted">Di iPhone, pemasangan dilakukan lewat tombol Bagikan di Safari. Ikuti langkah di bawah.</span>' : '') + '</div>') +
      '</div></section>' +
      '<div class="judul-bagian"><h2>Cara memasang</h2></div>' +
      '<div class="grid-langkah">' + urut.map(function (k, i) {
        var L = LANGKAH[k];
        return '<div class="panel panel-pad langkah' + (i === 0 ? ' utama' : '') + '"><h3>' + I.hp + esc(L[0]) + (i === 0 ? ' <span class="lencana k-INFO">perangkat Anda</span>' : '') + '</h3>' +
          '<ol>' + L[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>';
      }).join('') + '</div>' +
      '<div class="judul-bagian"><h2>Bagikan ke petugas</h2></div>' +
      '<div class="panel panel-pad bagikan"><div class="bagikan-qr">' + svgQR(alamatApp() + (alamatApp().indexOf('?') >= 0 ? '&' : '?') + 'pasang=1') + '</div>' +
      '<div><p style="margin-top:0">Kirim tautan ini ke anggota Wakil IV, atau minta mereka memindai QR ini:</p>' +
      '<div class="salin"><code id="tautan-pasang">' + esc(alamatApp() + '?pasang=1') + '</code><button class="btn btn-garis-biru" id="b-salin">Salin</button></div>' +
      '<p class="kecil muted">Akun login dibuat oleh admin lewat spreadsheet. Setelah memasang, petugas login dengan username &amp; password masing-masing.</p></div></div>';
    var bu = $('#b-pasang-utama');
    if (bu) bu.onclick = function () {
      if (promptPasang) return pasang();
      toast(dev === 'ios' ? 'Ikuti langkah iPhone di bawah.' : 'Gunakan menu browser (langkah di bawah) untuk memasang.');
      var l = $('.langkah.utama'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    $('#b-salin').onclick = function () {
      var t = $('#tautan-pasang').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Tautan disalin.'); })
        .catch(function () { toast('Salin manual: ' + t); });
    };
  }

  // ------------------------------------------------------------ ROUTER
  function rute() {
    var h = location.hash.replace(/^#/, '') || '/';
    var qs = {};
    var bagian = h.split('?');
    if (bagian[1]) bagian[1].split('&').forEach(function (p) { var kv = p.split('='); qs[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); });
    var p = bagian[0].split('/').filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0, 0);
    if (!p.length) return halBeranda();
    if (p[0] === 'r' && p[1] && p[2] === 'cek') return halCek(p[1]);
    if (p[0] === 'r' && p[1]) return halRuang(p[1]);
    if (p[0] === 'cari') return halCari(qs.q || '');
    if (p[0] === 'rekap') return halRekap(qs.p);
    if (p[0] === 'qr') return halQR(qs.r);
    if (p[0] === 'pasang') return halPasang();
    app.innerHTML = kosong('Halaman tidak ditemukan. <a href="#/">Kembali ke beranda</a>');
  }

  function judulHalaman(t) { document.title = (t ? t + ' · ' : '') + 'DATA INDUK INVENTARIS · STAI As-Sunnah'; }

  // ------------------------------------------------------------ BERANDA
  var filterBeranda = 'semua';
  function halBeranda() {
    judulHalaman('');
    app.innerHTML =
      '<section class="hero">' +
      '<span class="hero-label">' + I.kotak + esc(K.UNIT || 'Sarana & Prasarana') + '</span>' +
      '<h1>Data Induk Inventaris Kampus</h1>' +
      '<p>Pindai QR di pintu ruangan atau cari ruangan dan barang untuk melihat daftar inventaris beserta kondisinya.</p>' +
      '<div class="hero-aksi">' +
      '<form class="cari-box" id="f-cari" role="search">' + I.cari + '<input type="search" name="q" placeholder="Cari barang, kode, atau ruangan…" aria-label="Cari"><button class="btn btn-utama" type="submit">Cari</button></form>' +
      '<button class="btn btn-biru" id="b-pindai">' + I.scan + 'Pindai QR</button>' +
      tombolPasang('btn-garis') +
      '</div></section>' +
      '<div id="progres"></div>' +
      '<div class="judul-bagian"><h2>Daftar Ruangan</h2><div class="chips" id="aksi-beranda"></div></div>' +
      '<div class="chips" id="filter" style="margin-bottom:14px"></div>' +
      '<div id="daftar-ruang">' + memuat('Memuat daftar ruangan…') + '</div>';

    $('#f-cari').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = ev.target.q.value.trim();
      if (q) location.hash = '#/cari?q=' + encodeURIComponent(q);
    });
    $('#b-pindai').onclick = bukaPemindai;

    apiSWR('meta', {}, function (m) {
      S.meta = m;
      if (!$('#daftar-ruang')) return;   // pengguna sudah pindah halaman
      var ruang = m.ruang;
      if (login()) {
        var dicek = ruang.filter(function (r) { return r.dicek; }).length;
        var pct = ruang.length ? Math.round(dicek / ruang.length * 100) : 0;
        var lkp = ruang.filter(function (r) { return r.lengkap; }).length;
        var pctL = ruang.length ? Math.round(lkp / ruang.length * 100) : 0;
        $('#progres').innerHTML = '<div class="dua-panel">' +
          '<div class="panel progres-cek"><div><h3>Pendataan ruangan</h3>' +
          '<div class="kecil muted">' + lkp + ' dari ' + ruang.length + ' ruangan lengkap &amp; siap cetak QR (' + pctL + '%)</div></div>' +
          (admin() ? '<a class="btn btn-garis-biru" href="#/qr">' + I.qr + 'QR</a>' : '') +
          '<div class="bar"><i style="width:' + pctL + '%;background:var(--b600)"></i></div></div>' +
          '<div class="panel progres-cek"><div><h3>Pengecekan ' + esc(bulanID(m.periode)) + '</h3>' +
          '<div class="kecil muted">' + dicek + ' dari ' + ruang.length + ' ruangan sudah dicek (' + pct + '%)</div></div>' +
          '<a class="btn btn-garis" href="#/rekap">' + I.grafik + 'Rekap</a>' +
          '<div class="bar"><i style="width:' + pct + '%"></i></div></div></div>';
        if (admin()) {
          $('#aksi-beranda').innerHTML = '<button class="btn btn-garis" id="b-ruang-baru">' + I.tambah + 'Ruangan</button><a class="btn btn-garis-biru" href="#/qr">' + I.qr + 'Cetak QR</a>';
          $('#b-ruang-baru').onclick = function () { formRuang(null); };
        }
      }
      var opsi = [['semua', 'Semua (' + ruang.length + ')']];
      if (login()) {
        opsi.push(['pendataan', 'Pendataan belum selesai (' + ruang.filter(function (r) { return !r.lengkap; }).length + ')']);
        opsi.push(['belum', 'Belum dicek bulan ini (' + ruang.filter(function (r) { return !r.dicek; }).length + ')']);
      }
      opsi.push(['masalah', 'Ada barang bermasalah (' + ruang.filter(function (r) { return r.masalah > 0; }).length + ')']);
      if (!opsi.some(function (o) { return o[0] === filterBeranda; })) filterBeranda = 'semua';
      var fEl = $('#filter');
      fEl.innerHTML = opsi.map(function (o) { return '<button class="chip' + (o[0] === filterBeranda ? ' aktif' : '') + '" data-f="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('');
      fEl.onclick = function (ev) { var b = ev.target.closest('[data-f]'); if (!b) return; filterBeranda = b.dataset.f; $$('.chip', fEl).forEach(function (c) { c.classList.toggle('aktif', c === b); }); gambar(); };
      function gambar() {
        var daftar = ruang.filter(function (r) {
          if (filterBeranda === 'belum') return !r.dicek;
          if (filterBeranda === 'pendataan') return !r.lengkap;
          if (filterBeranda === 'masalah') return r.masalah > 0;
          return true;
        });
        $('#daftar-ruang').innerHTML = daftar.length ? daftarRuangHTML(daftar) : kosong('Tidak ada ruangan pada filter ini.');
      }
      gambar();
    }).catch(function (e) {
      if (!$('#daftar-ruang')) return;
      $('#daftar-ruang').innerHTML = kosong('Gagal memuat data. ' + esc(e.pesan || '') + '<br><button class="btn btn-garis" style="margin-top:10px" onclick="location.reload()">Coba lagi</button>');
    });
  }

  function daftarRuangHTML(ruang) {
    var grup = {}, urut = [];
    ruang.forEach(function (r) { var g = r.gedung || 'Lainnya'; if (!grup[g]) { grup[g] = []; urut.push(g); } grup[g].push(r); });
    return urut.map(function (g) {
      return '<div class="grup-gedung"><h3>' + esc(g) + '</h3><div class="grid-ruang">' + grup[g].map(kartuRuang).join('') + '</div></div>';
    }).join('');
  }
  function kartuRuang(r) {
    return '<a class="kartu-ruang" href="#/r/' + encodeURIComponent(r.kode) + '">' +
      '<div class="atas"><span class="kode">' + esc(r.kode) + '</span>' +
      (login() ? (!r.lengkap ? '<span class="lencana k-RUSAK-RINGAN">Pendataan</span>' : r.dicek ? '<span class="lencana k-SUDAH">Sudah dicek</span>' : '<span class="lencana k-BELUM-DICEK">Belum dicek</span>') : '') + '</div>' +
      '<div class="nama">' + esc(r.nama) + '</div>' +
      '<div class="info"><span class="ikon-teks">' + I.kotak + angka(r.item) + ' jenis · ' + angka(r.unit) + ' unit</span>' +
      (login() && !r.lengkap && r.item ? '<span class="ikon-teks">' + I.kamera + angka(r.foto || 0) + '/' + angka(r.item) + ' berfoto</span>' : '') +
      (r.masalah ? '<span class="lencana k-RUSAK-BERAT">' + r.masalah + ' bermasalah</span>' : '') + '</div></a>';
  }

  // ------------------------------------------------------------ HALAMAN RUANG
  function halRuang(kode) {
    kode = String(kode).toUpperCase();
    var hashAwal = location.hash;
    app.innerHTML = memuat('Memuat inventaris ruangan…');
    apiSWR('ruang', { kode: kode }, function (d) {
      if (location.hash !== hashAwal) return;   // pengguna sudah pindah halaman
      if (String(d.ruang.kode).toUpperCase() !== kode) {   // QR berisi kode lama → arahkan ke kode baru
        kode = String(d.ruang.kode).toUpperCase();
        history.replaceState(null, '', '#/r/' + encodeURIComponent(kode)); hashAwal = location.hash;
      }
      var saringLama = $('#saring') ? $('#saring').value : '';
      judulHalaman(d.ruang.nama);
      var aset = d.aset;
      var unit = aset.reduce(function (s, a) { return s + (Number(a.JUMLAH) || 1); }, 0);
      var masalah = aset.filter(function (a) { return /RUSAK|HILANG/.test(a.KONDISI); }).length;
      var cekIni = d.cekTerakhir && d.cekTerakhir.periode === d.periode;

      var berfoto = aset.filter(function (a) { return a.FOTO_ASET; }).length;
      var pctF = aset.length ? Math.round(berfoto / aset.length * 100) : 0;
      var panelData = !login() ? '' : d.ruang.lengkap
        ? '<div class="panel panel-data lengkap"><div class="pd-teks"><span class="lencana k-SUDAH">Pendataan lengkap</span>' +
          '<div class="kecil muted">Ditandai ' + esc(tglID(d.ruang.tglLengkap)) + (d.ruang.oleh ? ' oleh ' + esc(d.ruang.oleh) : '') + ' · ' + berfoto + '/' + aset.length + ' barang berfoto</div></div>' +
          (admin() ? '<div class="pd-aksi"><a class="btn btn-biru" href="#/qr?r=' + encodeURIComponent(kode) + '">' + I.cetak + 'Cetak QR Ruangan Ini</a>' +
          '<button class="btn btn-hantu kecil" id="b-buka-data">Buka kembali pendataan</button></div>' : '') + '</div>'
        : '<div class="panel panel-data"><div class="pd-teks"><span class="lencana k-RUSAK-RINGAN">Pendataan belum selesai</span>' +
          '<div class="kecil muted">Lengkapi semua barang di ruangan ini beserta fotonya. QR ruangan bisa dicetak setelah pendataan ditandai selesai.</div>' +
          '<div class="pd-bar"><div class="bar"><i style="width:' + pctF + '%;background:var(--b600)"></i></div><span class="kecil"><b>' + berfoto + '/' + aset.length + '</b> berfoto</span></div></div>' +
          (admin() ? '' : '<div class="kecil muted">Setelah data &amp; foto lengkap, minta <b>admin</b> menandai pendataan selesai.</div>') + '</div>' +
          '<div class="pd-aksi"><button class="btn btn-garis" id="b-tambah2">' + I.tambah + 'Tambah Barang</button>' +
          (admin() ? '<button class="btn btn-utama" id="b-selesai">' + I.cek + 'Tandai Pendataan Selesai</button>' : '') + '</div></div>';
      if (admin() && !aset.length) panelData = '<div class="panel panel-data kosong-ruang"><div class="pd-teks"><span class="lencana k-BELUM-DICEK">Ruangan kosong</span>' +
        '<div class="kecil muted">Tidak ada barang di ruangan ini. Kalau ruangannya memang sudah tidak dipakai, Anda bisa menghapusnya.</div></div>' +
        '<div class="pd-aksi"><button class="btn btn-garis" id="b-tambah2">' + I.tambah + 'Tambah Barang</button><button class="btn btn-bahaya" id="b-hapus-ruang">' + I.hapus + 'Hapus Ruangan</button></div></div>';
      var aksi = login()
        ? panelData + '<div class="aksi-ruang">' +
          '<a class="btn btn-garis" href="#/r/' + encodeURIComponent(kode) + '/cek">' + I.cek + (cekIni ? 'Cek Ulang Bulan Ini' : 'Mulai Pengecekan') + '</a>' +
          '<button class="btn btn-garis" id="b-tambah">' + I.tambah + 'Tambah Aset</button>' +
          '<button class="btn btn-garis-biru" id="b-bagian">' + I.orang + 'Atur Bagian &amp; PJ</button>' +
          (admin() ? '<button class="btn btn-hantu" id="b-edit-ruang">' + I.edit + 'Edit Ruangan</button>' : '') + '</div>'
        : '<div class="info-publik">' + I.info + '<div>Anda melihat daftar inventaris ruangan ini. Pengecekan dan perubahan data hanya dapat dilakukan oleh anggota Wakil IV. ' +
          '<a href="#" id="l-masuk">Masuk di sini</a>.</div></div>' +
          (K.LINK_LAPOR ? '<div class="aksi-ruang"><a class="btn btn-garis-biru" href="' + esc(K.LINK_LAPOR) + '" target="_blank" rel="noopener">' + I.lapor + 'Laporkan Kerusakan</a></div>' : '');

      app.innerHTML =
        '<section class="kepala-ruang">' +
        '<a class="kembali" href="#/">' + I.kembali + 'Semua ruangan</a>' +
        '<div style="margin-top:10px"><span class="kode-besar">' + esc(d.ruang.kode) + '</span></div>' +
        '<h1>' + esc(d.ruang.nama) + '</h1>' +
        '<div class="sub">' + (d.ruang.gedung ? '<span>' + esc(d.ruang.gedung) + '</span>' : '') +
        (d.ruang.pj ? '<span>Penanggung jawab: ' + esc(d.ruang.pj) + '</span>' : '') +
        '<span>Cek terakhir: ' + (d.cekTerakhir ? esc(tglID(d.cekTerakhir.waktu)) + (d.cekTerakhir.petugas ? ' oleh ' + esc(d.cekTerakhir.petugas) : '') : 'belum pernah') + '</span></div>' +
        '<div class="statistik"><div><b>' + angka(aset.length) + '</b><span>Jenis barang</span></div><div><b>' + angka(unit) + '</b><span>Total unit</span></div><div><b>' + angka(masalah) + '</b><span>Perlu perhatian</span></div></div>' +
        '</section>' + aksi +
        '<div class="judul-bagian" style="margin-top:6px"><h2>Daftar Inventaris</h2>' +
        '<div class="cari-box" style="flex:0 1 280px;box-shadow:none">' + I.cari + '<input type="search" id="saring" placeholder="Saring barang…" aria-label="Saring barang"></div></div>' +
        '<div class="chips" id="f-kondisi" style="margin-bottom:8px"></div>' +
        '<div class="chips" id="f-bagian" style="margin-bottom:12px"></div>' +
        '<div class="daftar-aset" id="daftar-aset"></div>';

      if (saringLama) $('#saring').value = saringLama;
      if ($('#l-masuk')) $('#l-masuk').onclick = function (ev) { ev.preventDefault(); mintaLogin().then(function (ok) { if (ok) halRuang(kode); }); };
      if ($('#b-tambah')) $('#b-tambah').onclick = function () { formAset(null, kode, function () { halRuang(kode); }); };
      if ($('#b-bagian')) $('#b-bagian').onclick = function () { aturBagian(aset, kode, function () { halRuang(kode); }); };
      if ($('#b-tambah2')) $('#b-tambah2').onclick = function () { formAset(null, kode, function () { halRuang(kode); }); };
      if ($('#b-selesai')) $('#b-selesai').onclick = function () {
        if (!aset.length) return toast('Ruangan ini belum punya data barang. Tambahkan barang dulu.', true);
        var tanpa = aset.length - berfoto;
        konfirmasi('Tandai pendataan selesai?',
          (tanpa ? '<b>' + tanpa + ' dari ' + aset.length + ' barang belum berfoto.</b> Sebaiknya lengkapi fotonya dulu.<br><br>' : 'Semua ' + aset.length + ' barang sudah berfoto. ') +
          'Setelah ditandai selesai, QR ruangan <b>' + esc(d.ruang.nama) + '</b> bisa dicetak.', tanpa ? 'Tetap tandai selesai' : 'Tandai selesai').then(function (ya) {
          if (!ya) return;
          api('statusRuang', { kode: kode, lengkap: true }).then(function () { S.meta = null; toast('Pendataan ' + d.ruang.nama + ' selesai. QR siap dicetak.'); halRuang(kode); }).catch(tampilkanGalat);
        });
      };
      if ($('#b-buka-data')) $('#b-buka-data').onclick = function () {
        konfirmasi('Buka kembali pendataan?', 'Status ruangan kembali menjadi "pendataan belum selesai". QR yang sudah tertempel tetap berfungsi.', 'Buka kembali').then(function (ya) {
          if (!ya) return;
          api('statusRuang', { kode: kode, lengkap: false }).then(function () { S.meta = null; toast('Pendataan dibuka kembali.'); halRuang(kode); }).catch(tampilkanGalat);
        });
      };
      if ($('#b-edit-ruang')) $('#b-edit-ruang').onclick = function () { formRuang(d.ruang, null, aset.length); };
      if ($('#b-hapus-ruang')) $('#b-hapus-ruang').onclick = function () { hapusRuang(d.ruang, aset.length); };

      var fk = 'SEMUA';
      var hitung = { SEMUA: aset.length, TANPA_FOTO: aset.length - berfoto };
      aset.forEach(function (a) { var k = a.KONDISI || 'BELUM DICEK'; hitung[k] = (hitung[k] || 0) + 1; });
      var fEl = $('#f-kondisi');
      fEl.innerHTML = ['SEMUA', 'BAIK', 'RUSAK RINGAN', 'RUSAK BERAT', 'HILANG', 'BELUM DICEK'].concat(login() ? ['TANPA_FOTO'] : []).filter(function (k) { return k === 'SEMUA' || hitung[k]; })
        .map(function (k) { return '<button class="chip' + (k === fk ? ' aktif' : '') + '" data-k="' + k + '">' + (k === 'SEMUA' ? 'Semua' : k === 'TANPA_FOTO' ? 'Belum berfoto' : LABEL_K[k]) + ' (' + hitung[k] + ')</button>'; }).join('');
      fEl.onclick = function (ev) { var b = ev.target.closest('[data-k]'); if (!b) return; fk = b.dataset.k; $$('.chip', fEl).forEach(function (c) { c.classList.toggle('aktif', c === b); }); gambar(); };
      $('#saring').addEventListener('input', gambar);
      // saring & kelompokkan per bagian bila ruangan dipakai lebih dari satu bagian
      var daftarBagian = [];
      aset.forEach(function (a) { var b = a.BAGIAN || ''; if (daftarBagian.indexOf(b) < 0) daftarBagian.push(b); });
      daftarBagian.sort(function (x, y) { return !x ? 1 : !y ? -1 : x.localeCompare(y); });
      var multiBagian = daftarBagian.length > 1 || (daftarBagian.length === 1 && daftarBagian[0]);
      var fb = 'SEMUA';
      if (daftarBagian.length > 1) {
        var fbEl = $('#f-bagian');
        fbEl.innerHTML = '<span class="kecil muted" style="align-self:center">Bagian:</span>' + ['SEMUA'].concat(daftarBagian).map(function (b) {
          var n = b === 'SEMUA' ? aset.length : aset.filter(function (a) { return (a.BAGIAN || '') === b; }).length;
          return '<button class="chip' + (b === fb ? ' aktif' : '') + '" data-b="' + esc(b) + '">' + esc(b === 'SEMUA' ? 'Semua' : b || 'Belum ditentukan') + ' (' + n + ')</button>';
        }).join('');
        fbEl.onclick = function (ev) { var b = ev.target.closest('[data-b]'); if (!b) return; fb = b.dataset.b; $$('.chip', fbEl).forEach(function (c) { c.classList.toggle('aktif', c === b); }); gambar(); };
      }

      function gambar() {
        var q = $('#saring').value.toLowerCase().trim();
        var daftar = aset.filter(function (a) {
          if (fk === 'TANPA_FOTO') { if (a.FOTO_ASET) return false; }
          else if (fk !== 'SEMUA' && (a.KONDISI || 'BELUM DICEK') !== fk) return false;
          if (fb !== 'SEMUA' && (a.BAGIAN || '') !== fb) return false;
          return !q || [a.NAMA_BARANG, a.KODE_INVENTARIS, a.MERK_RINCIAN, a.JENIS, a.KODE_LAMA, a.BAGIAN, a.PENANGGUNG_JAWAB].join(' ').toLowerCase().indexOf(q) >= 0;
        });
        var html = '';
        if (multiBagian && fb === 'SEMUA') {
          daftarBagian.forEach(function (b) {
            var isi = daftar.filter(function (a) { return (a.BAGIAN || '') === b; }); if (!isi.length) return;
            var pj = []; isi.forEach(function (a) { if (a.PENANGGUNG_JAWAB && pj.indexOf(a.PENANGGUNG_JAWAB) < 0) pj.push(a.PENANGGUNG_JAWAB); });
            html += '<h3 class="grup-bagian"><span>' + esc(b || 'Bagian belum ditentukan') + '</span>' + (pj.length ? '<small>' + I.orang + 'PJ: ' + esc(pj.join(', ')) + '</small>' : '') + '<em>' + isi.length + ' barang</em></h3>' + isi.map(kartuAset).join('');
          });
        } else html = daftar.map(kartuAset).join('');
        $('#daftar-aset').innerHTML = daftar.length ? html :
          kosong(aset.length ? 'Tidak ada barang yang cocok.' : 'Belum ada inventaris tercatat di ruangan ini.' + (login() ? '<br>Gunakan tombol <b>Tambah Aset</b>.' : ''));
      }
      $('#daftar-aset').onclick = function (ev) {
        var b = ev.target.closest('[data-id]'); if (!b) return;
        var a = aset.filter(function (x) { return x.ID_ASET === b.dataset.id; })[0];
        if (a) detailAset(a, d.ruang, function () { halRuang(kode); });
      };
      gambar();
    }).catch(function (e) {
      if (location.hash !== hashAwal) return;
      app.innerHTML = '<section class="kepala-ruang"><a class="kembali" href="#/">' + I.kembali + 'Semua ruangan</a><h1>Ruangan tidak ditemukan</h1></section>' +
        kosong(esc(e.pesan || 'Gagal memuat data.'));
    });
  }

  function ringkasMerk(a) {
    return [a.MERK_RINCIAN, a.GOLONGAN, a.TAHUN_PEMBELIAN ? 'Th. ' + a.TAHUN_PEMBELIAN : ''].filter(Boolean).map(esc).join(' · ');
  }
  function rincianJumlah(a) {
    var j = Number(a.JUMLAH) || 1;
    if (j <= 1 || a.JML_BAIK === '' || a.JML_BAIK == null) return '';
    var p = [['BAIK', a.JML_BAIK], ['RUSAK RINGAN', a.JML_RUSAK_RINGAN], ['RUSAK BERAT', a.JML_RUSAK_BERAT], ['HILANG', a.JML_HILANG]]
      .filter(function (x) { return +x[1] > 0; });
    if (!p.length) return '';
    return '<div class="rincian">' + p.map(function (x) { return '<span class="' + kls(x[0]) + '">' + LABEL_K[x[0]] + ': ' + x[1] + '</span>'; }).join('') + '</div>';
  }
  function kartuAset(a) {
    return '<button type="button" class="kartu-aset" data-id="' + esc(a.ID_ASET) + '">' +
      (a.FOTO_ASET ? '<img class="thumb" loading="lazy" src="' + esc(urlFoto(a.FOTO_ASET, 160)) + '" alt="">' : '<span class="thumb kosong-foto">' + I.kamera + '</span>') +
      '<div><div class="nm">' + esc(a.NAMA_BARANG) + '</div><div class="kd">' + esc(a.KODE_INVENTARIS || a.ID_ASET) + '</div></div>' +
      '<div class="kanan"><span class="jml">' + angka(a.JUMLAH || 1) + ' <small>' + esc(a.SATUAN || 'Unit') + '</small></span>' + lencana(a.KONDISI) + '</div>' +
      (ringkasMerk(a) ? '<div class="ds">' + ringkasMerk(a) + (a.NAMA_RUANG ? ' · ' + esc(a.NAMA_RUANG) : '') + '</div>' : (a.NAMA_RUANG ? '<div class="ds">' + esc(a.NAMA_RUANG) + '</div>' : '')) +
      (a.BAGIAN || a.PENANGGUNG_JAWAB ? '<div class="ds pj">' + I.orang + '<span>' + esc([a.BAGIAN, a.PENANGGUNG_JAWAB ? 'PJ: ' + a.PENANGGUNG_JAWAB : ''].filter(Boolean).join(' · ')) + '</span></div>' : '') +
      rincianJumlah(a) + '</button>';
  }

  // ------------------------------------------------------------ DETAIL ASET
  function detailAset(a, ruang, sesudah) {
    var baris = [
      ['Kode inventaris', '<code>' + esc(a.KODE_INVENTARIS || '-') + '</code>'],
      ['ID aset', esc(a.ID_ASET)],
      a.KODE_LAMA ? ['Kode lama', esc(a.KODE_LAMA)] : null,
      ['Golongan', esc(a.GOLONGAN || '-')],
      ['Jenis', esc(a.JENIS || '-')],
      ['Merk / rincian', esc(a.MERK_RINCIAN || '-')],
      ['Jumlah', angka(a.JUMLAH || 1) + ' ' + esc(a.SATUAN || 'Unit')],
      ['Bagian / unit', esc(a.BAGIAN || '-')],
      ['Penanggung jawab', esc(a.PENANGGUNG_JAWAB || '-')],
      ['Ruangan', esc((ruang && ruang.nama) || a.NAMA_RUANG || a.KODE_RUANG) + ' <span class="muted kecil">(' + esc(a.KODE_RUANG) + ')</span>'],
      ['Tahun pembuatan', esc(a.TAHUN_PEMBUATAN || '-')],
      ['Tahun pembelian', esc(a.TAHUN_PEMBELIAN || '-')],
      login() ? ['Harga satuan', rupiah(a.HARGA_SATUAN)] : null,
      login() ? ['Asal barang', esc(a.ASAL_BARANG || '-')] : null,
      ['Kondisi', lencana(a.KONDISI) + rincianJumlah(a)],
      ['Cek terakhir', a.TGL_CEK_TERAKHIR ? esc(tglID(a.TGL_CEK_TERAKHIR)) + (a.DICEK_OLEH ? ' · ' + esc(a.DICEK_OLEH) : '') : 'Belum pernah'],
      login() && a.CATATAN ? ['Catatan', esc(a.CATATAN)] : null
    ].filter(Boolean);
    var m = modal({
      judul: a.NAMA_BARANG,
      isi: (a.FOTO_ASET ? '<a href="' + esc(a.FOTO_ASET) + '" target="_blank" rel="noopener"><img class="foto-besar" src="' + esc(urlFoto(a.FOTO_ASET, 900)) + '" alt="Foto ' + esc(a.NAMA_BARANG) + '"></a>' : '') +
        '<dl class="detail">' + baris.map(function (b) { return '<dt>' + b[0] + '</dt><dd>' + b[1] + '</dd>'; }).join('') + '</dl>' +
        (login() ? '<h4 class="sub-judul">Riwayat</h4><div id="riwayat">' + memuat('Memuat riwayat…') + '</div>' : ''),
      kaki: login()
        ? (admin() ? '<button class="btn btn-bahaya" id="d-hapus">' + I.hapus + 'Hapus</button>' : '') + '<button class="btn btn-garis-biru" id="d-pindah">' + I.pindah + 'Pindahkan</button><button class="btn btn-utama" id="d-edit">' + I.edit + 'Edit</button>'
        : '<button class="btn btn-krem" data-tutup>Tutup</button>'
    });
    if (!login()) return;
    $('#d-edit', m.el).onclick = function () { m.tutup(); formAset(a, a.KODE_RUANG, sesudah); };
    $('#d-pindah', m.el).onclick = function () { m.tutup(); formPindah(a, sesudah); };
    if ($('#d-hapus', m.el)) $('#d-hapus', m.el).onclick = function () { m.tutup(); formHapus(a, sesudah); };
    api('riwayatAset', { id: a.ID_ASET }).then(function (r) {
      var item = r.cek.map(function (c) {
        var rinci = (Number(a.JUMLAH) > 1) ? ' <span class="muted">(' + [['B', c.b], ['RR', c.rr], ['RB', c.rb], ['H', c.h]].filter(function (x) { return +x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(', ') + ')</span>' : '';
        return { w: c.waktu, h: '<b>Dicek</b> · ' + lencana(c.kondisi) + rinci + ' oleh ' + esc(c.petugas) + (c.catatan ? '<br><span class="muted">' + esc(c.catatan) + '</span>' : '') + (c.foto ? ' · <a href="' + esc(c.foto) + '" target="_blank" rel="noopener">Lihat foto</a>' : '') };
      }).concat(r.riwayat.map(function (x) {
        var t = { TAMBAH: 'Ditambahkan', UBAH: 'Data diubah', PINDAH: 'Dipindahkan', HAPUS: 'Dihapus' }[x.aksi] || x.aksi;
        return { w: x.waktu, h: '<b>' + esc(t) + '</b>' + (x.aksi === 'PINDAH' ? ' dari ' + esc(x.dari) + ' ke ' + esc(x.ke) : '') + ' oleh ' + esc(x.petugas) + (x.ket ? '<br><span class="muted">' + esc(x.ket) + '</span>' : '') };
      }));
      item.sort(function (p, q) { return q.w.split('/').reverse().join('') > p.w.split('/').reverse().join('') ? 1 : -1; });
      var el = $('#riwayat', m.el); if (!el) return;
      el.innerHTML = item.length ? '<ul class="garis-waktu">' + item.slice(0, 20).map(function (x) { return '<li><span class="muted kecil">' + esc(x.w) + '</span><br>' + x.h + '</li>'; }).join('') + '</ul>'
        : '<p class="muted kecil" style="margin:0">Belum ada riwayat pengecekan.</p>';
    }).catch(function () { var el = $('#riwayat', m.el); if (el) el.innerHTML = '<p class="muted kecil">Riwayat tidak dapat dimuat.</p>'; });
  }

  // ------------------------------------------------------------ FORM ASET
  function opsiRuang(pilih) {
    return (S.meta ? S.meta.ruang : []).map(function (r) {
      return '<option value="' + esc(r.kode) + '"' + (r.kode === pilih ? ' selected' : '') + '>' + esc(r.kode + ' — ' + r.nama) + '</option>';
    }).join('');
  }

  function formAset(a, kodeRuang, sesudah) {
    muatMeta().then(function (meta) {
      var baru = !a; a = a || {};
      var gol = meta.golongan;
      var golAwal = a.GOLONGAN || '';
      var m = modal({
        judul: baru ? 'Tambah Aset Baru' : 'Edit Aset',
        isi: '<form class="form" id="f-aset">' +
          '<div class="dua"><label class="fld"><span>Golongan <i>*</i></span><select name="GOLONGAN" required><option value="">— pilih —</option>' +
          gol.map(function (g) { return '<option value="' + esc(g[0]) + '" data-kode="' + esc(g[1]) + '"' + (g[0].toLowerCase() === String(golAwal).toLowerCase() ? ' selected' : '') + '>' + esc(g[0]) + ' (' + esc(g[1]) + ')</option>'; }).join('') +
          '</select></label>' +
          '<label class="fld"><span>Jenis barang (patokan kode)</span><select name="UNIT"></select></label></div>' +
          '<label class="fld" id="fld-jenis" hidden><span>Jenis barang (ketik)</span><input type="text" name="JENIS_BEBAS" placeholder="contoh: Rak Buku"></label>' +
          '<label class="fld"><span>Nama barang <i>*</i></span><input type="text" name="NAMA_BARANG" required value="' + esc(a.NAMA_BARANG || '') + '"></label>' +
          '<div class="fld"><span>Foto barang</span><div class="foto-form" id="foto-form"></div><small>Ambil foto yang jelas memperlihatkan barangnya. Barang massal (mis. 30 kursi) cukup 1 foto.</small></div>' +
          '<label class="fld"><span>Merk / rincian</span><input type="text" name="MERK_RINCIAN" value="' + esc(a.MERK_RINCIAN || '') + '" placeholder="contoh: Asus Vivobook 14, warna hitam"></label>' +
          '<div class="dua"><label class="fld"><span>Jumlah <i>*</i></span><input type="number" name="JUMLAH" min="1" required value="' + esc(a.JUMLAH || 1) + '"><small>Barang massal (mis. kursi) cukup satu baris dengan jumlahnya.</small></label>' +
          '<label class="fld"><span>Satuan</span><input type="text" name="SATUAN" value="' + esc(a.SATUAN || 'Unit') + '" list="dl-satuan"></label></div>' +
          '<datalist id="dl-satuan"><option value="Unit"><option value="Buah"><option value="Set"><option value="Pasang"><option value="Lembar"></datalist>' +
          '<label class="fld"><span>Ruangan <i>*</i></span><select name="KODE_RUANG" required>' + opsiRuang(a.KODE_RUANG || kodeRuang) + '</select></label>' +
          '<div class="dua"><label class="fld"><span>Bagian / unit pemakai</span><input type="text" name="BAGIAN" list="dl-bagian" value="' + esc(a.BAGIAN || '') + '" placeholder="contoh: Bagian Akademik"></label>' +
          '<label class="fld"><span>Penanggung jawab</span><input type="text" name="PENANGGUNG_JAWAB" list="dl-pj" value="' + esc(a.PENANGGUNG_JAWAB || '') + '" placeholder="nama kepala bagian / pemakai"></label></div>' +
          '<datalist id="dl-bagian">' + (meta.bagian || []).map(function (b) { return '<option value="' + esc(b[0]) + '">'; }).join('') + '</datalist>' +
          '<datalist id="dl-pj">' + daftarPJ(meta).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
          '<div class="dua"><label class="fld"><span>Tahun pembuatan</span><input type="number" name="TAHUN_PEMBUATAN" min="1950" max="2100" value="' + esc(a.TAHUN_PEMBUATAN || '') + '"></label>' +
          '<label class="fld"><span>Tahun pembelian</span><input type="number" name="TAHUN_PEMBELIAN" min="1950" max="2100" value="' + esc(a.TAHUN_PEMBELIAN || (baru ? new Date().getFullYear() : '')) + '"></label></div>' +
          '<div class="dua"><label class="fld"><span>Harga satuan (Rp)</span><input type="number" name="HARGA_SATUAN" min="0" step="1" value="' + esc(a.HARGA_SATUAN || '') + '"></label>' +
          '<label class="fld"><span>Asal barang</span><input type="text" name="ASAL_BARANG" list="dl-asal" value="' + esc(a.ASAL_BARANG || '') + '"></label></div>' +
          '<datalist id="dl-asal"><option value="STAI"><option value="Hibah"><option value="Wakaf"><option value="Yayasan"><option value="Bantuan Pemerintah"></datalist>' +
          '<label class="fld"><span>Kode lama (bila ada)</span><input type="text" name="KODE_LAMA" value="' + esc(a.KODE_LAMA || '') + '"></label>' +
          '<label class="fld"><span>Catatan</span><textarea name="CATATAN" rows="2">' + esc(a.CATATAN || '') + '</textarea></label>' +
          '<div class="kode-pratinjau" id="pratinjau"></div>' +
          '</form>',
        kaki: '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn btn-utama" id="b-simpan-aset">' + (baru ? I.tambah + 'Tambahkan' : 'Simpan Perubahan') + '</button>'
      });
      var f = $('#f-aset', m.el);
      var fotoBaru = null, hapusFoto = false;
      function gambarFoto() {
        var src = fotoBaru || (!hapusFoto && a.FOTO_ASET ? urlFoto(a.FOTO_ASET, 400) : '');
        $('#foto-form', m.el).innerHTML = (src ? '<img src="' + esc(src) + '" alt="">' : '<span class="kosong-foto">' + I.kamera + '</span>') +
          '<div class="foto-aksi"><label class="btn btn-garis-biru">' + I.kamera + (src ? 'Ganti foto' : 'Ambil / pilih foto') +
          '<input type="file" accept="image/*" capture="environment" hidden></label>' +
          (src ? '<button type="button" class="btn btn-hantu" data-hapus-foto>' + I.hapus + 'Hapus</button>' : '') + '</div>';
        $('#foto-form input', m.el).onchange = function () {
          var file = this.files[0]; if (!file) return;
          kecilkanFoto(file).then(function (u) { fotoBaru = u; hapusFoto = false; gambarFoto(); }).catch(function () { toast('Foto tidak dapat dibaca.', true); });
        };
        var h = $('[data-hapus-foto]', m.el); if (h) h.onclick = function () { fotoBaru = null; hapusFoto = !!a.FOTO_ASET; gambarFoto(); };
      }
      gambarFoto();
      function isiUnit() {
        var g = f.GOLONGAN.value;
        var daftar = meta.patokan.filter(function (p) { return String(p[0]).toLowerCase() === g.toLowerCase(); });
        var pilih = a.JENIS || '';
        f.UNIT.innerHTML = '<option value="">— pilih jenis —</option>' + daftar.map(function (p) {
          var idx = meta.patokan.indexOf(p);
          var cocok = !baru && (String(p[3]).toLowerCase() === String(a.NAMA_BARANG).toLowerCase() || (!f.UNIT.dataset.dipilih && String(p[2]).toLowerCase() === String(pilih).toLowerCase()));
          if (cocok) f.UNIT.dataset.dipilih = '1';
          return '<option value="' + idx + '"' + (cocok ? ' selected' : '') + '>' + esc(p[3]) + ' (' + esc(p[4]) + ')</option>';
        }).join('') + '<option value="lain">Lainnya — ketik sendiri</option>';
        f.UNIT.dataset.dipilih = '';
        $('#fld-jenis', m.el).hidden = f.UNIT.value !== 'lain';
        pratinjau();
      }
      function pratinjau() {
        var el = $('#pratinjau', m.el);
        if (!baru) { el.innerHTML = 'Kode inventaris tetap: <code>' + esc(a.KODE_INVENTARIS || a.ID_ASET) + '</code> (tidak berubah walau barang dipindah).'; return; }
        var opt = f.GOLONGAN.selectedOptions[0];
        var kg = opt && opt.dataset.kode ? opt.dataset.kode : '??';
        var u = f.UNIT.value, ku = '???';
        if (u !== '' && u !== 'lain') ku = meta.patokan[+u][4];
        else if (u === 'lain' && f.JENIS_BEBAS.value) ku = singkat(f.JENIS_BEBAS.value);
        el.innerHTML = 'Kode inventaris akan dibuat otomatis: <code>' + esc(kg + '.' + ku + '.' + (f.TAHUN_PEMBELIAN.value || new Date().getFullYear()) + '.###') + '</code>';
      }
      f.GOLONGAN.addEventListener('change', isiUnit);
      f.BAGIAN.addEventListener('change', function () {
        var b = (meta.bagian || []).filter(function (x) { return x[0].toLowerCase() === f.BAGIAN.value.trim().toLowerCase(); })[0];
        if (b && b[1].length && !f.PENANGGUNG_JAWAB.value.trim()) f.PENANGGUNG_JAWAB.value = b[1][0];
      });
      f.UNIT.addEventListener('change', function () {
        $('#fld-jenis', m.el).hidden = f.UNIT.value !== 'lain';
        if (f.UNIT.value !== '' && f.UNIT.value !== 'lain' && !f.NAMA_BARANG.value.trim()) f.NAMA_BARANG.value = meta.patokan[+f.UNIT.value][3];
        pratinjau();
      });
      f.JENIS_BEBAS.addEventListener('input', pratinjau);
      f.TAHUN_PEMBELIAN.addEventListener('input', pratinjau);
      isiUnit();

      $('#b-simpan-aset', m.el).onclick = function () {
        if (!f.reportValidity()) return;
        var x = {};
        ['NAMA_BARANG', 'GOLONGAN', 'MERK_RINCIAN', 'JUMLAH', 'SATUAN', 'KODE_RUANG', 'BAGIAN', 'PENANGGUNG_JAWAB', 'TAHUN_PEMBUATAN', 'TAHUN_PEMBELIAN', 'HARGA_SATUAN', 'ASAL_BARANG', 'KODE_LAMA', 'CATATAN']
          .forEach(function (k) { x[k] = f[k].value.trim(); });
        var u = f.UNIT.value;
        if (u !== '' && u !== 'lain') { var p = meta.patokan[+u]; x.JENIS = p[2]; x.KODE_UNIT = p[4]; x.KODE_GOLONGAN = p[1]; }
        else if (u === 'lain' && f.JENIS_BEBAS.value.trim()) { x.JENIS = f.JENIS_BEBAS.value.trim(); }
        else if (!baru) { x.JENIS = a.JENIS; }
        if (!x.KODE_GOLONGAN) { var o = f.GOLONGAN.selectedOptions[0]; x.KODE_GOLONGAN = o ? o.dataset.kode : ''; }
        if (!baru) { x.ID_ASET = a.ID_ASET; if (x.KODE_RUANG !== a.KODE_RUANG) x.alasan = 'Diubah lewat form edit'; }
        if (fotoBaru) x.foto = fotoBaru; else if (hapusFoto) x.hapusFoto = true;
        var btn = this; tombolSibuk(btn, true, fotoBaru ? 'Mengunggah foto…' : 'Menyimpan…');
        api('simpanAset', { aset: x }).then(function (hasil) {
          m.tutup();
          toast(baru ? 'Aset ditambahkan dengan kode ' + hasil.KODE_INVENTARIS + '.' : 'Perubahan disimpan.');
          if (sesudah) sesudah(hasil);
        }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
      };
    }).catch(tampilkanGalat);
  }
  function daftarPJ(meta) {
    var o = {}; (meta.bagian || []).forEach(function (b) { b[1].forEach(function (n) { o[n] = 1; }); });
    return Object.keys(o).sort();
  }
  function singkat(s) {
    var w = String(s).toUpperCase().replace(/[^A-Z ]/g, '').trim().split(/\s+/).filter(String);
    if (!w.length) return 'BRG';
    if (w.length > 1) return w.map(function (x) { return x[0]; }).join('').slice(0, 3);
    var k = w[0][0] + w[0].slice(1).replace(/[AIUEO]/g, '');
    return (k.length >= 3 ? k : w[0]).slice(0, 3);
  }

  function aturBagian(aset, kodeRuang, sesudah) {
    muatMeta().then(function (meta) {
      var m = modal({
        judul: 'Atur Bagian & Penanggung Jawab',
        isi: '<p class="kecil muted" style="margin-top:0">Pilih barang yang dipakai oleh bagian yang sama, lalu isi nama bagian dan penanggung jawabnya. Kosongkan kedua isian untuk menghapus keterangan.</p>' +
          '<form class="form" id="f-bagian-m"><div class="dua"><label class="fld"><span>Bagian / unit pemakai</span><input type="text" name="bagian" list="dl-bagian2" placeholder="contoh: Bagian Keuangan"></label>' +
          '<label class="fld"><span>Penanggung jawab</span><input type="text" name="pj" list="dl-pj2" placeholder="nama kepala bagian"></label></div>' +
          '<datalist id="dl-bagian2">' + (meta.bagian || []).map(function (b) { return '<option value="' + esc(b[0]) + '">'; }).join('') + '</datalist>' +
          '<datalist id="dl-pj2">' + daftarPJ(meta).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
          '<div class="pilih-semua"><label><input type="checkbox" id="cek-semua"> Pilih semua (' + aset.length + ')</label><span class="kecil muted" id="n-pilih">0 dipilih</span></div>' +
          '<div class="daftar-pilih">' + aset.map(function (a) {
            return '<label class="baris-pilih"><input type="checkbox" value="' + esc(a.ID_ASET) + '"><span><b>' + esc(a.NAMA_BARANG) + '</b> <span class="muted kecil">' + esc(a.KODE_INVENTARIS) + ' · ' + angka(a.JUMLAH) + ' ' + esc(a.SATUAN || 'Unit') + '</span>' +
              '<br><span class="kecil" style="color:var(--b700)">' + esc(a.BAGIAN || 'Belum ada bagian') + (a.PENANGGUNG_JAWAB ? ' · PJ: ' + esc(a.PENANGGUNG_JAWAB) : '') + '</span></span></label>';
          }).join('') + '</div></form>',
        kaki: '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn btn-utama" id="b-simpan-bagian">Simpan</button>'
      });
      var f = $('#f-bagian-m', m.el);
      function hitung() { $('#n-pilih', m.el).textContent = $$('.daftar-pilih input:checked', m.el).length + ' dipilih'; }
      $('#cek-semua', m.el).onchange = function () { var v = this.checked; $$('.daftar-pilih input', m.el).forEach(function (c) { c.checked = v; }); hitung(); };
      $('.daftar-pilih', m.el).addEventListener('change', hitung);
      f.bagian.addEventListener('change', function () {
        var b = (meta.bagian || []).filter(function (x) { return x[0].toLowerCase() === f.bagian.value.trim().toLowerCase(); })[0];
        if (b && b[1].length && !f.pj.value.trim()) f.pj.value = b[1][0];
      });
      $('#b-simpan-bagian', m.el).onclick = function () {
        var ids = $$('.daftar-pilih input:checked', m.el).map(function (c) { return c.value; });
        if (!ids.length) return toast('Pilih minimal satu barang.', true);
        var btn = this; tombolSibuk(btn, true);
        api('aturBagian', { ids: ids, bagian: f.bagian.value.trim(), pj: f.pj.value.trim() }).then(function (r) {
          m.tutup(); S.meta = null; toast(r.diubah + ' barang diperbarui.'); if (sesudah) sesudah();
        }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
      };
    }).catch(tampilkanGalat);
  }

  function formPindah(a, sesudah) {
    muatMeta().then(function () {
      var m = modal({
        judul: 'Pindahkan Aset',
        isi: '<p style="margin-top:0"><b>' + esc(a.NAMA_BARANG) + '</b> <span class="muted">(' + esc(a.KODE_INVENTARIS) + ')</span><br>' +
          '<span class="kecil muted">Saat ini di ruang ' + esc(a.KODE_RUANG) + '. Seluruh ' + angka(a.JUMLAH) + ' ' + esc(a.SATUAN || 'unit') + ' akan dipindahkan. Untuk memindahkan sebagian, kurangi jumlah lewat Edit lalu tambahkan aset baru di ruang tujuan.</span></p>' +
          '<form class="form" id="f-pindah"><label class="fld"><span>Ruang tujuan <i>*</i></span><select name="ke" required><option value="">— pilih —</option>' + opsiRuang('') + '</select></label>' +
          '<label class="fld"><span>Alasan</span><input type="text" name="alasan" placeholder="contoh: kebutuhan ruang kelas baru"></label></form>',
        kaki: '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn btn-biru" id="b-pindah">' + I.pindah + 'Pindahkan</button>'
      });
      $('#b-pindah', m.el).onclick = function () {
        var f = $('#f-pindah', m.el);
        if (!f.reportValidity()) return;
        if (f.ke.value === a.KODE_RUANG) return toast('Ruang tujuan sama dengan ruang sekarang.', true);
        var btn = this; tombolSibuk(btn, true, 'Memindahkan…');
        api('pindahAset', { id: a.ID_ASET, ke: f.ke.value, alasan: f.alasan.value }).then(function () {
          m.tutup(); toast('Aset dipindahkan ke ' + f.ke.value + '.'); if (sesudah) sesudah();
        }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
      };
    }).catch(tampilkanGalat);
  }

  function formHapus(a, sesudah) {
    var m = modal({
      judul: 'Hapus Aset dari Daftar',
      isi: '<p style="margin-top:0"><b>' + esc(a.NAMA_BARANG) + '</b> <span class="muted">(' + esc(a.KODE_INVENTARIS) + ')</span></p>' +
        '<div class="info-publik">' + I.info + '<div>Data tidak benar-benar dihapus dari spreadsheet. Statusnya menjadi <b>DIHAPUS</b> dan tercatat di riwayat, sehingga tetap bisa ditelusuri.</div></div>' +
        '<form class="form" id="f-hapus"><label class="fld"><span>Alasan <i>*</i></span><select name="jenis" required><option value="">— pilih —</option>' +
        '<option>Rusak berat, tidak dapat diperbaiki</option><option>Hilang, sudah diverifikasi</option><option>Dihibahkan / dijual</option><option>Salah input / data ganda</option><option>Lainnya</option></select></label>' +
        '<label class="fld"><span>Keterangan</span><input type="text" name="ket" placeholder="contoh: berita acara no. …"></label></form>',
      kaki: '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn btn-bahaya" id="b-hapus">' + I.hapus + 'Hapus dari Daftar</button>'
    });
    $('#b-hapus', m.el).onclick = function () {
      var f = $('#f-hapus', m.el);
      if (!f.reportValidity()) return;
      var btn = this; tombolSibuk(btn, true, 'Menghapus…');
      api('hapusAset', { id: a.ID_ASET, alasan: f.jenis.value + (f.ket.value ? ' — ' + f.ket.value : '') }).then(function () {
        m.tutup(); toast('Aset dihapus dari daftar aktif.'); if (sesudah) sesudah();
      }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
    };
  }

  // ------------------------------------------------------------ FORM RUANG
  function formRuang(r, sesudah, jumlahBarang) {
    var baru = !r; r = r || {};
    var gedung = {};
    (S.meta ? S.meta.ruang : []).forEach(function (x) { if (x.gedung) gedung[x.gedung] = 1; });
    var m = modal({
      judul: baru ? 'Tambah Ruangan' : 'Edit Ruangan',
      isi: '<form class="form" id="f-ruang">' +
        '<div class="dua"><label class="fld"><span>Kode ruang <i>*</i></span><input type="text" name="kode" required value="' + esc(r.kode || '') + '" placeholder="contoh: KL2-3" style="text-transform:uppercase">' +
        '<small>' + (baru ? 'Dicetak di stiker QR. Gunakan huruf, angka, dan tanda hubung.' : 'Boleh diubah bila salah ketik. Semua barang ikut pindah ke kode baru, dan QR lama tetap bisa dipakai.') + '</small></label>' +
        '<label class="fld"><span>Gedung / area</span><input type="text" name="gedung" list="dl-gedung" value="' + esc(r.gedung || '') + '"></label></div>' +
        '<datalist id="dl-gedung">' + Object.keys(gedung).map(function (g) { return '<option value="' + esc(g) + '">'; }).join('') + '</datalist>' +
        '<label class="fld"><span>Nama ruangan <i>*</i></span><input type="text" name="nama" required value="' + esc(r.nama || '') + '" placeholder="contoh: Kantor Akademik"></label>' +
        '<label class="fld"><span>Penanggung jawab ruangan</span><input type="text" name="pj" value="' + esc(r.pj || '') + '"></label>' +
        '<label class="fld"><span>Keterangan</span><input type="text" name="ket" value="' + esc(r.ket || '') + '"></label></form>',
      kaki: (baru ? '' : '<button class="btn btn-bahaya" id="b-hapus-r" style="margin-right:auto">' + I.hapus + 'Hapus Ruangan</button>') +
        '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn btn-utama" id="b-simpan-ruang">Simpan</button>'
    });
    if (!baru) $('#b-hapus-r', m.el).onclick = function () { m.tutup(); hapusRuang(r, jumlahBarang); };
    $('#b-simpan-ruang', m.el).onclick = function () {
      var f = $('#f-ruang', m.el);
      if (!f.reportValidity()) return;
      var kodeBaru = f.kode.value.trim().toUpperCase().replace(/[^A-Z0-9-]+/g, '-').replace(/^-|-$/g, '');
      var ganti = !baru && kodeBaru !== String(r.kode).toUpperCase();
      var btn = this;
      (ganti ? konfirmasi('Ganti kode ruangan?', 'Kode <b>' + esc(r.kode) + '</b> akan diganti menjadi <b>' + esc(kodeBaru) + '</b>. Semua barang dan riwayat pengecekan ruangan ini ikut pindah ke kode baru. ' +
        'Stiker QR lama tetap bisa dipakai, tetapi sebaiknya cetak ulang QR-nya.', 'Ganti kode') : Promise.resolve(true)).then(function (ya) {
        if (!ya) return;
        tombolSibuk(btn, true);
        api('simpanRuang', { ruang: { kode: kodeBaru, kodeLama: baru ? '' : r.kode, nama: f.nama.value, gedung: f.gedung.value, pj: f.pj.value, ket: f.ket.value, edit: !baru } }).then(function (o) {
          m.tutup(); toast(ganti ? 'Kode ruangan diganti menjadi ' + o.KODE_RUANG + '.' : 'Ruangan ' + o.KODE_RUANG + ' disimpan.');
          if (sesudah) sesudah(o);
          var tujuan = '#/r/' + encodeURIComponent(o.KODE_RUANG);
          if (location.hash === tujuan) rute(); else location.hash = tujuan;
        }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
      });
    };
  }

  function hapusRuang(r, jumlahBarang) {
    muatMeta().then(function (meta) {
      var n = jumlahBarang || 0;
      var lain = meta.ruang.filter(function (x) { return x.kode !== r.kode; });
      var m = modal({
        judul: 'Hapus Ruangan ' + r.kode,
        isi: '<p style="margin-top:0"><b>' + esc(r.nama) + '</b> <span class="muted">(' + esc(r.kode) + ')</span></p>' +
          (n ? '<div class="info-publik">' + I.info + '<div>Ruangan ini masih berisi <b>' + n + ' barang</b>. Pilih ruangan tujuan, semua barang akan dipindahkan ke sana sebelum ruangan dihapus.</div></div>' +
            '<form class="form" id="f-hapus-r"><label class="fld"><span>Pindahkan semua barang ke <i>*</i></span><select name="ke" required><option value="">— pilih ruangan —</option>' +
            lain.map(function (x) { return '<option value="' + esc(x.kode) + '">' + esc(x.kode + ' — ' + x.nama) + '</option>'; }).join('') + '</select></label>'
            : '<form class="form" id="f-hapus-r">') +
          '<label class="fld"><span>Alasan</span><input type="text" name="alasan" placeholder="contoh: ruangan dialihfungsikan / dibongkar"></label></form>' +
          '<p class="kecil muted">Data ruangan tidak benar-benar dihapus dari spreadsheet (kolom AKTIF menjadi FALSE) dan tercatat di RIWAYAT.</p>',
        kaki: '<button class="btn btn-krem" data-tutup>Batal</button><button class="btn btn-bahaya" id="b-ya-hapus-r">' + I.hapus + (n ? 'Pindahkan & Hapus' : 'Hapus Ruangan') + '</button>'
      });
      $('#b-ya-hapus-r', m.el).onclick = function () {
        var f = $('#f-hapus-r', m.el);
        if (!f.reportValidity()) return;
        var btn = this; tombolSibuk(btn, true, 'Menghapus…');
        api('hapusRuang', { kode: r.kode, pindahKe: f.ke ? f.ke.value : '', alasan: f.alasan.value }).then(function () {
          m.tutup(); toast('Ruangan ' + r.kode + ' dihapus' + (n ? ', barangnya dipindah ke ' + f.ke.value : '') + '.');
          location.hash = n ? '#/r/' + encodeURIComponent(f.ke.value) : '#/';
        }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
      };
    }).catch(tampilkanGalat);
  }

  // ------------------------------------------------------------ MODE PENGECEKAN
  function halCek(kode) {
    kode = String(kode).toUpperCase();
    wajibMasuk('Pengecekan inventaris hanya untuk anggota Wakil IV.').then(function (ok) {
      if (!ok) { location.hash = '#/r/' + encodeURIComponent(kode); return; }
      app.innerHTML = memuat('Menyiapkan lembar pengecekan…');
      Promise.all([api('ruang', { kode: kode }), muatMeta()]).then(function (hasil) { mulaiCek(hasil[0]); })
        .catch(function (e) { tampilkanGalat(e); location.hash = '#/r/' + encodeURIComponent(kode); });
    });
  }

  function mulaiCek(d) {
    var kode = d.ruang.kode;
    judulHalaman('Cek ' + d.ruang.nama);
    var kunciDraf = 'inv_draf_' + kode + '_' + d.periode;
    var st = bacaLokal(kunciDraf) || {};
    var aset = d.aset;

    app.innerHTML =
      '<section class="kepala-ruang"><a class="kembali" href="#/r/' + encodeURIComponent(kode) + '">' + I.kembali + 'Kembali ke ruangan</a>' +
      '<div style="margin-top:10px"><span class="kode-besar">' + esc(kode) + '</span> <span class="lencana k-INFO">Pengecekan ' + esc(bulanID(d.periode)) + '</span></div>' +
      '<h1>' + esc(d.ruang.nama) + '</h1>' +
      '<div class="sub"><span>Petugas: ' + esc(S.user.n || S.user.u) + '</span><span>Tandai kondisi setiap barang. Isi tersimpan otomatis di HP ini sampai dikirim.</span></div></section>' +
      '<div class="cek-bar"><span><b id="n-isi">0</b> dari <b>' + aset.length + '</b> barang sudah ditandai</span>' +
      '<button class="btn btn-garis" id="b-semua-baik">Tandai sisanya BAIK</button></div>' +
      '<div class="daftar-aset" id="daftar-cek"></div>' +
      '<div class="aksi-ruang" style="margin-top:14px"><button class="btn btn-garis" id="b-tambah-cek">' + I.tambah + 'Barang belum terdata</button>' +
      '<button class="btn btn-garis-biru" id="b-temuan">' + I.pindah + 'Barang dari ruangan lain ada di sini</button></div>' +
      '<div class="bar-simpan"><button class="btn btn-utama btn-besar btn-penuh" id="b-kirim">' + I.cek + 'Simpan Hasil Pengecekan</button></div>';

    function simpanDraf() {
      var bersih = {};
      Object.keys(st).forEach(function (id) { var x = Object.assign({}, st[id]); if (x.foto && x.foto.length > 400000) delete x.foto; bersih[id] = x; });
      simpanLokal(kunciDraf, bersih);
    }
    function jml(a) { return Number(a.JUMLAH) || 1; }

    function kartu(a) {
      var s = st[a.ID_ASET] || {}, j = jml(a), isi = !!s.isi;
      var sum = (+s.rr || 0) + (+s.rb || 0) + (+s.h || 0);
      var lebih = j > 1 && sum > j;
      var kondisiSatu = j === 1 && isi ? (s.b ? 'BAIK' : s.rr ? 'RUSAK RINGAN' : s.rb ? 'RUSAK BERAT' : 'HILANG') : '';
      var adaMasalah = isi && sum > 0;
      var bukaTambahan = s.buka || adaMasalah || s.catatan || s.foto;
      var badan;
      if (j === 1) {
        badan = '<div class="seg">' + KONDISI.map(function (k) {
          return '<button type="button" data-k="' + k + '" class="' + (kondisiSatu === k ? 'on-' + k.replace(/ /g, '-') : '') + '">' + LABEL_K[k] + '</button>';
        }).join('') + '</div>';
      } else {
        var b = j - sum;
        badan = '<div class="hitung">' +
          '<label class="k-BAIK">Baik<input type="number" readonly value="' + (isi ? Math.max(0, b) : '') + '" tabindex="-1"></label>' +
          '<label class="k-RUSAK-RINGAN">Rusak ringan<input type="number" min="0" max="' + j + '" inputmode="numeric" data-n="rr" value="' + (isi ? (+s.rr || 0) : '') + '" placeholder="0"></label>' +
          '<label class="k-RUSAK-BERAT">Rusak berat<input type="number" min="0" max="' + j + '" inputmode="numeric" data-n="rb" value="' + (isi ? (+s.rb || 0) : '') + '" placeholder="0"></label>' +
          '<label class="k-HILANG">Hilang<input type="number" min="0" max="' + j + '" inputmode="numeric" data-n="h" value="' + (isi ? (+s.h || 0) : '') + '" placeholder="0"></label></div>' +
          '<div class="cek-tambahan"><button type="button" class="btn btn-garis" data-semua-baik style="padding:7px 12px;font-size:13px">Semua ' + j + ' baik</button>' +
          (lebih ? '<span class="peringatan">Jumlah rusak + hilang melebihi ' + j + '.</span>' : '<span class="kecil muted">Isi jumlah yang rusak/hilang saja; sisanya dihitung baik.</span>') + '</div>';
      }
      var tambahan = htmlTambahan(s, bukaTambahan);
      return '<div class="kartu-cek' + (isi && !lebih ? ' terisi' : '') + (lebih ? ' galat' : '') + '" data-id="' + esc(a.ID_ASET) + '">' +
        '<div class="head"><div><div class="nm" style="font-weight:700;color:var(--h900)">' + esc(a.NAMA_BARANG) + '</div>' +
        '<div class="kd kecil" style="color:var(--b700);font-family:ui-monospace,monospace">' + esc(a.KODE_INVENTARIS || a.ID_ASET) + (a.MERK_RINCIAN ? ' · ' + esc(a.MERK_RINCIAN) : '') + '</div></div>' +
        '<div style="text-align:right;flex:none"><div class="jml">' + angka(j) + ' <small>' + esc(a.SATUAN || 'Unit') + '</small></div><div class="kecil muted">lalu: ' + esc(LABEL_K[a.KONDISI] || a.KONDISI || '-') + '</div></div></div>' +
        badan + tambahan + '</div>';
    }
    function htmlTambahan(s, buka) {
      return buka
        ? '<div class="cek-tambahan tambahan"><textarea data-catatan rows="1" placeholder="Catatan kerusakan…">' + esc(s.catatan || '') + '</textarea>' +
          (s.foto ? '<img class="foto-mini" src="' + s.foto + '" alt="Foto"><button type="button" class="btn btn-hantu" data-hapus-foto>' + I.hapus + '</button>' :
            '<label class="btn btn-garis-biru" style="padding:8px 12px">' + I.kamera + 'Foto<input type="file" accept="image/*" capture="environment" data-foto hidden></label>') + '</div>'
        : '<div class="tambahan"><button type="button" class="btn btn-hantu kecil" data-buka style="padding:4px 6px;font-size:12.5px">' + I.tambah + 'Catatan / foto</button></div>';
    }

    function gambarSemua() {
      $('#daftar-cek').innerHTML = aset.length ? aset.map(kartu).join('') : kosong('Belum ada aset di ruangan ini. Tambahkan dengan tombol di bawah.');
      hitungIsi();
    }
    function gambarSatu(id) {
      var a = aset.filter(function (x) { return x.ID_ASET === id; })[0];
      var el = $('.kartu-cek[data-id="' + CSS.escape(id) + '"]');
      if (a && el) {
        var fokus = document.activeElement && el.contains(document.activeElement) ? document.activeElement.getAttribute('data-n') : null;
        el.outerHTML = kartu(a);
        if (fokus) { var inp = $('.kartu-cek[data-id="' + CSS.escape(id) + '"] [data-n="' + fokus + '"]'); if (inp) { inp.focus(); var v = inp.value; inp.value = ''; inp.value = v; } }
      }
      hitungIsi();
    }
    function hitungIsi() {
      var n = aset.filter(function (a) { return st[a.ID_ASET] && st[a.ID_ASET].isi; }).length;
      $('#n-isi').textContent = n;
    }

    var daftar = $('#daftar-cek');
    daftar.addEventListener('click', function (ev) {
      var kartuEl = ev.target.closest('.kartu-cek'); if (!kartuEl) return;
      var id = kartuEl.dataset.id, s = st[id] || (st[id] = {});
      var a = aset.filter(function (x) { return x.ID_ASET === id; })[0], j = jml(a);
      var t;
      if ((t = ev.target.closest('[data-k]'))) {
        var k = t.dataset.k;
        s.b = k === 'BAIK' ? 1 : 0; s.rr = k === 'RUSAK RINGAN' ? 1 : 0; s.rb = k === 'RUSAK BERAT' ? 1 : 0; s.h = k === 'HILANG' ? 1 : 0; s.isi = true;
        simpanDraf(); gambarSatu(id);
      } else if (ev.target.closest('[data-semua-baik]')) {
        s.b = j; s.rr = 0; s.rb = 0; s.h = 0; s.isi = true; simpanDraf(); gambarSatu(id);
      } else if (ev.target.closest('[data-buka]')) {
        s.buka = true; gambarSatu(id); var ta = $('.kartu-cek[data-id="' + CSS.escape(id) + '"] textarea'); if (ta) ta.focus();
      } else if (ev.target.closest('[data-hapus-foto]')) {
        delete s.foto; simpanDraf(); gambarSatu(id);
      }
    });
    daftar.addEventListener('input', function (ev) {
      var kartuEl = ev.target.closest('.kartu-cek'); if (!kartuEl) return;
      var id = kartuEl.dataset.id, s = st[id] || (st[id] = {});
      if (ev.target.matches('[data-catatan]')) { s.catatan = ev.target.value; simpanDraf(); return; }
      if (ev.target.matches('[data-n]')) {
        var a = aset.filter(function (x) { return x.ID_ASET === id; })[0], j = jml(a);
        $$('[data-n]', kartuEl).forEach(function (inp) { s[inp.dataset.n] = Math.max(0, parseInt(inp.value, 10) || 0); });
        s.isi = true; s.b = Math.max(0, j - (s.rr + s.rb + s.h));
        simpanDraf();
        // perbarui tampilan tanpa merusak fokus ketikan
        var sum = s.rr + s.rb + s.h, lebih = sum > j;
        $('.hitung input[readonly]', kartuEl).value = Math.max(0, j - sum);
        kartuEl.classList.toggle('terisi', !lebih); kartuEl.classList.toggle('galat', lebih);
        var info = $('.cek-tambahan .peringatan, .cek-tambahan .kecil.muted', kartuEl);
        if (info) { info.className = lebih ? 'peringatan' : 'kecil muted'; info.textContent = lebih ? 'Jumlah rusak + hilang melebihi ' + j + '.' : 'Isi jumlah yang rusak/hilang saja; sisanya dihitung baik.'; }
        if (sum > 0 && !$('[data-catatan]', kartuEl)) { var tb = $('.tambahan', kartuEl); if (tb) tb.outerHTML = htmlTambahan(s, true); }
        hitungIsi();
      }
    });
    daftar.addEventListener('change', function (ev) {
      if (!ev.target.matches('[data-foto]')) return;
      var kartuEl = ev.target.closest('.kartu-cek'), id = kartuEl.dataset.id, s = st[id] || (st[id] = {});
      var file = ev.target.files[0]; if (!file) return;
      kecilkanFoto(file).then(function (url) { s.foto = url; s.buka = true; simpanDraf(); gambarSatu(id); })
        .catch(function () { toast('Foto tidak dapat dibaca.', true); });
    });

    $('#b-semua-baik').onclick = function () {
      var n = 0;
      aset.forEach(function (a) { if (!(st[a.ID_ASET] && st[a.ID_ASET].isi)) { st[a.ID_ASET] = Object.assign(st[a.ID_ASET] || {}, { b: jml(a), rr: 0, rb: 0, h: 0, isi: true }); n++; } });
      simpanDraf(); gambarSemua();
      toast(n ? n + ' barang ditandai BAIK. Periksa kembali sebelum menyimpan.' : 'Semua barang sudah ditandai.');
    };
    $('#b-tambah-cek').onclick = function () {
      formAset(null, kode, function (baru) { if (baru.KODE_RUANG === kode) { aset.push(baru); gambarSemua(); } });
    };
    $('#b-temuan').onclick = function () { cariTemuan(kode, function (a) { aset.push(a); gambarSemua(); }); };

    $('#b-kirim').onclick = function () {
      var btn = this;
      var terisi = aset.filter(function (a) { return st[a.ID_ASET] && st[a.ID_ASET].isi; });
      if (!terisi.length) return toast('Belum ada barang yang ditandai.', true);
      var salah = terisi.filter(function (a) { var s = st[a.ID_ASET]; return (s.b + s.rr + s.rb + s.h) !== jml(a); });
      if (salah.length) { toast('Periksa jumlah pada: ' + salah[0].NAMA_BARANG, true); var e = $('.kartu-cek[data-id="' + CSS.escape(salah[0].ID_ASET) + '"]'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      var sisa = aset.length - terisi.length;
      (sisa ? konfirmasi('Simpan sebagian?', sisa + ' barang belum ditandai dan tidak akan ikut disimpan. Lanjutkan menyimpan ' + terisi.length + ' barang?', 'Simpan ' + terisi.length + ' barang')
        : Promise.resolve(true)).then(function (ya) {
          if (!ya) return;
          tombolSibuk(btn, true, 'Mengirim hasil…');
          var items = terisi.map(function (a) { var s = st[a.ID_ASET]; return { id: a.ID_ASET, b: s.b, rr: s.rr, rb: s.rb, h: s.h, catatan: s.catatan || '', foto: s.foto || '' }; });
          api('cek', { kodeRuang: kode, items: items }).then(function (r) {
            simpanLokal(kunciDraf, null); S.meta = null;
            toast('Hasil pengecekan ' + r.tersimpan + ' barang tersimpan. Jazakumullahu khairan.');
            location.hash = '#/r/' + encodeURIComponent(kode);
          }).catch(function (e) { tombolSibuk(btn, false); tampilkanGalat(e); });
        });
    };
    gambarSemua();
  }

  function kecilkanFoto(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var maks = 1280, w = img.width, h = img.height, r = Math.min(1, maks / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(h * r);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = rej; img.src = url;
    });
  }

  function cariTemuan(kodeTujuan, sesudah) {
    var m = modal({
      judul: 'Barang dari Ruangan Lain',
      isi: '<p class="kecil muted" style="margin-top:0">Cari barang yang tercatat di ruangan lain tetapi secara fisik ada di ruangan ini, lalu pindahkan.</p>' +
        '<div class="cari-box" style="box-shadow:none;margin-bottom:12px">' + I.cari + '<input type="search" id="q-temuan" placeholder="Nama atau kode barang…"></div><div id="h-temuan"></div>'
    });
    var t;
    $('#q-temuan', m.el).addEventListener('input', function (ev) {
      clearTimeout(t); var q = ev.target.value.trim();
      if (q.length < 2) { $('#h-temuan', m.el).innerHTML = ''; return; }
      t = setTimeout(function () {
        $('#h-temuan', m.el).innerHTML = memuat('Mencari…');
        api('cari', { q: q }).then(function (hasil) {
          hasil = hasil.filter(function (a) { return a.KODE_RUANG !== kodeTujuan; });
          var el = $('#h-temuan', m.el); if (!el) return;
          el.innerHTML = hasil.length ? '<div class="daftar-aset">' + hasil.map(kartuAset).join('') + '</div>' : '<p class="muted kecil">Tidak ditemukan.</p>';
          el.onclick = function (e2) {
            var b = e2.target.closest('[data-id]'); if (!b) return;
            var a = hasil.filter(function (x) { return x.ID_ASET === b.dataset.id; })[0];
            konfirmasi('Pindahkan ke ruangan ini?', '<b>' + esc(a.NAMA_BARANG) + '</b> akan dipindah dari ' + esc(a.KODE_RUANG) + ' ke ' + esc(kodeTujuan) + '.', 'Pindahkan').then(function (ya) {
              if (!ya) return;
              api('pindahAset', { id: a.ID_ASET, ke: kodeTujuan, alasan: 'Ditemukan saat pengecekan ' + kodeTujuan }).then(function () {
                a.KODE_RUANG = kodeTujuan; delete a.NAMA_RUANG; m.tutup(); toast('Barang dipindahkan ke ruangan ini.'); sesudah(a);
              }).catch(tampilkanGalat);
            });
          };
        }).catch(tampilkanGalat);
      }, 350);
    });
  }

  // ------------------------------------------------------------ CARI
  function halCari(q) {
    judulHalaman('Cari: ' + q);
    app.innerHTML = '<section class="kepala-ruang"><a class="kembali" href="#/">' + I.kembali + 'Beranda</a><h1>Hasil pencarian</h1>' +
      '<form class="cari-box" id="f-cari2" style="margin-top:10px;max-width:520px">' + I.cari + '<input type="search" name="q" value="' + esc(q) + '"><button class="btn btn-utama" type="submit">Cari</button></form></section>' +
      '<div id="h-ruang"></div><div class="judul-bagian"><h2>Barang</h2></div><div id="h-aset">' + memuat('Mencari…') + '</div>';
    $('#f-cari2').addEventListener('submit', function (ev) { ev.preventDefault(); var v = ev.target.q.value.trim(); if (v) location.hash = '#/cari?q=' + encodeURIComponent(v); });
    var ql = q.toLowerCase();
    muatMeta().then(function (m) {
      var r = m.ruang.filter(function (x) { return [x.kode, x.nama, x.gedung].join(' ').toLowerCase().indexOf(ql) >= 0; });
      if (r.length) $('#h-ruang').innerHTML = '<div class="judul-bagian"><h2>Ruangan</h2></div><div class="grid-ruang">' + r.map(kartuRuang).join('') + '</div>';
    }).catch(function () { });
    api('cari', { q: q }).then(function (hasil) {
      var el = $('#h-aset');
      el.innerHTML = hasil.length ? '<div class="daftar-aset">' + hasil.map(kartuAset).join('') + '</div>' + (hasil.length >= 60 ? '<p class="muted kecil">Menampilkan 60 hasil pertama. Perjelas kata kunci.</p>' : '') : kosong('Tidak ada barang yang cocok dengan “' + esc(q) + '”.');
      el.onclick = function (ev) {
        var b = ev.target.closest('[data-id]'); if (!b) return;
        var a = hasil.filter(function (x) { return x.ID_ASET === b.dataset.id; })[0];
        detailAset(a, { nama: a.NAMA_RUANG }, function () { halCari(q); });
      };
    }).catch(function (e) { $('#h-aset').innerHTML = kosong(esc(e.pesan)); });
  }

  // ------------------------------------------------------------ REKAP
  function halRekap(periode) {
    judulHalaman('Rekap');
    wajibMasuk('Rekap pengecekan hanya untuk anggota Wakil IV.').then(function (ok) {
      if (!ok) { location.hash = '#/'; return; }
      app.innerHTML = memuat('Menyusun rekap…');
      api('rekap', { periode: periode }).then(function (r) {
        var warna = { 'BAIK': 'var(--baik)', 'RUSAK RINGAN': 'var(--rr)', 'RUSAK BERAT': 'var(--rb)', 'HILANG': 'var(--hilang)', 'BELUM DICEK': '#c9c4b6' };
        var tot = Object.keys(r.unit).reduce(function (s, k) { return s + r.unit[k]; }, 0) || 1;
        var pct = r.totalRuang ? Math.round(r.ruangDicek / r.totalRuang * 100) : 0;
        app.innerHTML =
          '<section class="kepala-ruang no-print"><a class="kembali" href="#/">' + I.kembali + 'Beranda</a><h1>Rekap Pengecekan Inventaris</h1>' +
          '<div class="sub"><span>Periode</span></div>' +
          '<div class="chips" id="pilih-periode" style="margin-top:8px">' + r.periodeTersedia.map(function (p) { return '<a class="chip' + (p === r.periode ? ' aktif' : '') + '" href="#/rekap?p=' + p + '">' + esc(bulanID(p)) + '</a>'; }).join('') + '</div></section>' +
          '<h2 class="cetak-judul">Rekap Pengecekan Inventaris STAI As-Sunnah — ' + esc(bulanID(r.periode)) + '</h2>' +
          '<div class="kpi">' +
          '<div class="panel"><b>' + r.ruangDicek + ' / ' + r.totalRuang + '</b><span>Ruangan sudah dicek (' + pct + '%)</span></div>' +
          '<div class="panel"><b>' + angka(r.totalItem) + '</b><span>Jenis barang aktif</span></div>' +
          '<div class="panel"><b>' + angka(r.totalUnit) + '</b><span>Total unit</span></div>' +
          '<div class="panel"><b title="' + rupiah(r.nilaiTotal) + '">' + rupiahRingkas(r.nilaiTotal) + '</b><span>Nilai aset tercatat</span></div>' +
          '<div class="panel"><b style="color:var(--rb)" title="' + rupiah(r.nilaiRugi) + '">' + rupiahRingkas(r.nilaiRugi) + '</b><span>Nilai rusak berat & hilang</span></div></div>' +
          '<div class="judul-bagian"><h2>Kondisi unit — ' + esc(bulanID(r.periode)) + '</h2><button class="btn btn-garis-biru no-print" onclick="print()">' + I.cetak + 'Cetak</button></div>' +
          '<div class="panel panel-pad"><div class="tumpuk">' + Object.keys(warna).map(function (k) { return r.unit[k] ? '<i style="width:' + (r.unit[k] / tot * 100) + '%;background:' + warna[k] + '" title="' + LABEL_K[k] + '"></i>' : ''; }).join('') + '</div>' +
          '<div class="legenda">' + Object.keys(warna).map(function (k) { return '<span style="--c:' + warna[k] + '">' + LABEL_K[k] + ': <b>' + angka(r.unit[k]) + '</b></span>'; }).join('') + '</div></div>' +
          (r.belumDicek.length ? '<div class="judul-bagian"><h2>Belum dicek (' + r.belumDicek.length + ' ruangan)</h2></div><div class="chips">' +
            r.belumDicek.map(function (x) { return '<a class="chip" href="#/r/' + encodeURIComponent(x.kode) + '">' + esc(x.kode + ' · ' + x.nama) + '</a>'; }).join('') + '</div>' : '') +
          '<div class="judul-bagian"><h2>Per golongan</h2></div><div class="panel gulir"><table class="tabel"><thead><tr><th>Golongan</th><th>Jenis barang</th><th>Unit</th><th>Bermasalah</th></tr></thead><tbody>' +
          Object.keys(r.perGolongan).sort().map(function (g) { var x = r.perGolongan[g]; return '<tr><td>' + esc(g) + '</td><td>' + angka(x.item) + '</td><td>' + angka(x.unit) + '</td><td>' + (x.masalah ? '<b style="color:var(--rb)">' + x.masalah + '</b>' : '0') + '</td></tr>'; }).join('') +
          '</tbody></table></div>' +
          '<div class="judul-bagian"><h2>Barang rusak & hilang (' + r.masalah.length + ')</h2></div>' +
          (r.masalah.length ? '<div class="panel gulir"><table class="tabel"><thead><tr><th>Barang</th><th>Ruangan</th><th>Kondisi</th><th>RR</th><th>RB</th><th>Hilang</th><th>Dicek</th></tr></thead><tbody>' +
            r.masalah.map(function (x) {
              return '<tr><td><b>' + esc(x.nama) + '</b><br><span class="kecil muted">' + esc(x.id) + '</span></td><td><a href="#/r/' + encodeURIComponent(x.ruang) + '">' + esc(x.ruang) + '</a><br><span class="kecil muted">' + esc(x.namaRuang) + '</span></td>' +
                '<td>' + lencana(x.kondisi) + '</td><td>' + (x.rr || '') + '</td><td>' + (x.rb || '') + '</td><td>' + (x.h || '') + '</td><td class="kecil">' + esc(x.tgl) + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '<div class="panel">' + kosong('Tidak ada barang rusak atau hilang. Alhamdulillah.') + '</div>');
      }).catch(function (e) { app.innerHTML = kosong(esc(e.pesan || 'Gagal memuat rekap.')); });
    });
  }

  // ------------------------------------------------------------ QR
  function svgQR(teks) {
    var q = window.qrcode(0, 'M'); q.addData(teks); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: 'QR ' + teks });
  }
  function kartuQR(r) {
    return '<div class="kartu-qr"><div class="qk"><img src="img/logo-kecil.png" alt=""><div><strong>DATA INDUK INVENTARIS</strong><small>' + esc(K.NAMA_INSTANSI || 'STAI As-Sunnah') + '</small></div></div>' +
      '<div class="qb">' + svgQR(urlRuang(r.kode)) + '<span class="qkode">' + esc(r.kode) + '</span><div class="qnama">' + esc(r.nama) + '</div></div>' +
      '<div class="qf">Pindai untuk melihat daftar inventaris ruangan</div></div>';
  }
  function cetakSatu(r) {
    if (!r) { app.innerHTML = kosong('Ruangan tidak ditemukan. <a href="#/qr">Kembali</a>'); return; }
    judulHalaman('QR ' + r.nama);
    app.innerHTML = '<section class="kepala-ruang no-print"><a class="kembali" href="#/r/' + encodeURIComponent(r.kode) + '">' + I.kembali + 'Kembali ke ruangan</a>' +
      '<h1>Cetak QR — ' + esc(r.nama) + '</h1><div class="sub"><span>Satu kartu untuk satu ruangan. Ukuran cetak ±10 × 14 cm.</span></div></section>' +
      (r.lengkap ? '' : '<div class="info-publik no-print">' + I.info + '<div>Pendataan ruangan ini <b>belum ditandai selesai</b>. Sebaiknya lengkapi dulu sebelum mencetak.</div></div>') +
      '<div class="aksi-ruang no-print"><button class="btn btn-biru" onclick="print()">' + I.cetak + 'Cetak Sekarang</button></div>' +
      '<div class="qr-tunggal">' + kartuQR(r) + '</div>';
  }
  function modalQR(r) {
    var m = modal({
      judul: 'QR Ruangan ' + r.kode,
      isi: '<div style="max-width:280px;margin:0 auto">' + kartuQR(r) + '</div><p class="kecil muted" style="text-align:center">Alamat: <a href="' + esc(urlRuang(r.kode)) + '" target="_blank" rel="noopener" style="word-break:break-all">' + esc(urlRuang(r.kode)) + '</a></p>',
      kaki: '<a class="btn btn-biru" href="#/qr?r=' + encodeURIComponent(r.kode) + '" data-tutup>' + I.cetak + 'Halaman Cetak</a>'
    });
  }
  function halQR(satu) {
    judulHalaman('Cetak QR');
    wajibMasuk('Cetak QR ruangan hanya untuk admin Wakil IV.').then(function (ok) {
      if (!ok) { location.hash = '#/'; return; }
      if (!admin()) { app.innerHTML = kosong('Cetak QR hanya dapat dilakukan oleh <b>admin</b>. <a href="#/">Kembali ke beranda</a>'); return; }
      app.innerHTML = memuat('Membuat QR…');
      muatMeta().then(function (m) {
        if (satu) return cetakSatu(m.ruang.filter(function (r) { return r.kode === String(satu).toUpperCase(); })[0]);
        var belum = m.ruang.filter(function (r) { return !r.lengkap; });
        var ruang = m.ruang.filter(function (r) { return r.lengkap; });
        var gedung = [];
        ruang.forEach(function (r) { var g = r.gedung || 'Lainnya'; if (gedung.indexOf(g) < 0) gedung.push(g); });
        var pilih = 'SEMUA';
        app.innerHTML = '<section class="kepala-ruang no-print"><a class="kembali" href="#/">' + I.kembali + 'Beranda</a><h1>Cetak Stiker QR Ruangan</h1>' +
          '<div class="sub"><span>Hanya ruangan yang pendataannya sudah lengkap. Cetak di kertas stiker A4 (3 kolom), laminasi, lalu tempel di pintu.</span></div></section>' +
          (belum.length ? '<div class="info-publik no-print">' + I.info + '<div><b>' + belum.length + ' ruangan belum siap cetak</b> karena pendataannya belum ditandai selesai. ' +
            'Buka ruangannya, lengkapi data &amp; foto, lalu tekan <b>Tandai Pendataan Selesai</b>.<details style="margin-top:6px"><summary>Lihat daftar</summary><div class="chips" style="margin-top:8px">' +
            belum.map(function (r) { return '<a class="chip" href="#/r/' + encodeURIComponent(r.kode) + '">' + esc(r.kode) + '</a>'; }).join('') + '</div></details></div></div>' : '') +
          '<div class="aksi-ruang no-print">' + (gedung.length > 1 ? '<div class="chips" id="f-gedung">' + ['SEMUA'].concat(gedung).map(function (g) { return '<button class="chip' + (g === pilih ? ' aktif' : '') + '" data-g="' + esc(g) + '">' + (g === 'SEMUA' ? 'Semua (' + ruang.length + ')' : esc(g)) + '</button>'; }).join('') + '</div>' : '') +
          '<button class="btn btn-biru" onclick="print()" style="margin-left:auto">' + I.cetak + 'Cetak</button></div>' +
          '<div class="grid-qr" id="grid-qr"></div>';
        function gambar() {
          $('#grid-qr').innerHTML = ruang.filter(function (r) { return pilih === 'SEMUA' || (r.gedung || 'Lainnya') === pilih; }).map(kartuQR).join('') ||
            kosong('Belum ada ruangan yang pendataannya lengkap.');
        }
        if ($('#f-gedung')) $('#f-gedung').onclick = function (ev) { var b = ev.target.closest('[data-g]'); if (!b) return; pilih = b.dataset.g; $$('.chip', this).forEach(function (c) { c.classList.toggle('aktif', c === b); }); gambar(); };
        gambar();
      }).catch(function (e) { app.innerHTML = kosong(esc(e.pesan)); });
    });
  }

  // ============================================================ MODE DEMO
  // Data contoh di memori agar tampilan bisa dicoba sebelum server dipasang.
  var DEMO_API = (function () {
    if (!DEMO) return null;
    var periode = periodeIni();
    var lalu = (function () { var d = new Date(); d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); })();
    var sekarang = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
    var golongan = [['Elektronik', 'EL'], ['Mebel', 'MB'], ['Peralatan Kantor', 'PK'], ['Peralatan Asrama', 'PA'], ['Peralatan Ibadah', 'PI'], ['Kendaraan', 'KD'], ['Lainnya', 'LN']];
    var patokan = [
      ['Elektronik', 'EL', 'Komputer', 'Laptop', 'LTP'], ['Elektronik', 'EL', 'Komputer', 'CPU Komputer', 'CPU'], ['Elektronik', 'EL', 'Komputer', 'Monitor', 'MTR'],
      ['Elektronik', 'EL', 'Proyektor', 'Proyektor', 'PRY'], ['Elektronik', 'EL', 'Printer', 'Printer', 'PRN'], ['Elektronik', 'EL', 'Jaringan', 'Access Point', 'APT'],
      ['Elektronik', 'EL', 'Kipas', 'Kipas Angin', 'KPS'], ['Elektronik', 'EL', 'AC', 'AC', 'AC'], ['Elektronik', 'EL', 'TV', 'Televisi', 'TV'], ['Elektronik', 'EL', 'Sound System', 'Sound System', 'SND'],
      ['Mebel', 'MB', 'Kursi', 'Kursi Pemimpin', 'KR.P'], ['Mebel', 'MB', 'Kursi', 'Kursi Kantor', 'KR.K'], ['Mebel', 'MB', 'Kursi', 'Kursi Dosen', 'KR.D'], ['Mebel', 'MB', 'Kursi', 'Kursi Mahasiswa', 'KR.M'],
      ['Mebel', 'MB', 'Meja', 'Meja Pemimpin', 'MJ.P'], ['Mebel', 'MB', 'Meja', 'Meja Dosen', 'MJ.D'], ['Mebel', 'MB', 'Meja', 'Meja Partisi Kantor', 'MJ.K'],
      ['Mebel', 'MB', 'Lemari', 'Lemari Kayu', 'LM.K'], ['Mebel', 'MB', 'Lemari', 'Lemari Besi', 'LM.B'], ['Peralatan Kantor', 'PK', 'Papan Tulis', 'Papan Tulis', 'PTL'],
      ['Peralatan Asrama', 'PA', 'Kasur', 'Kasur', 'KSR'], ['Peralatan Ibadah', 'PI', 'Karpet', 'Karpet Masjid', 'KRP']
    ];
    var ruang = [
      ['KL1-1', 'Kantor Mudir', 'Gedung KL 1'], ['KL1-2', 'Kantor Akademik', 'Gedung KL 1'], ['KL1-3', 'Kantor Keuangan', 'Gedung KL 1'], ['KL1-16', 'Kantor WK 1', 'Gedung KL 1'],
      ['KELAS-PUTRA-1', 'Kelas Putra 1', 'Gedung Kelas'], ['KELAS-PUTRA-2', 'Kelas Putra 2', 'Gedung Kelas'], ['MICRO-TEACHING', 'Micro Teaching', 'Gedung Kelas'],
      ['LAB-KOMPUTER', 'Lab Bahasa & Komputer', 'Gedung Kelas'], ['PERPUSTAKAAN', 'Perpustakaan', 'Gedung Kelas'],
      ['MUSHALLA', 'Mushalla', 'Area Kampus'], ['AULA-ASRAMA-IKHWAN', 'Aula Asrama Ikhwan', 'Asrama']
    ].map(function (r, i) { return { KODE_RUANG: r[0], NAMA_RUANG: r[1], GEDUNG_AREA: r[2], PENANGGUNG_JAWAB: '', KETERANGAN: '', AKTIF: true,
      STATUS_PENDATAAN: i < 4 || r[0] === 'MUSHALLA' ? 'LENGKAP' : '', TGL_LENGKAP: i < 4 || r[0] === 'MUSHALLA' ? lalu + '-05 09:00' : '', DIVERIFIKASI_OLEH: 'Petugas Contoh' }; });
    ruang[0].PENANGGUNG_JAWAB = 'Staf Kantor Mudir';
    // [ruang, unit patokan idx, nama, merk, jumlah, tahun, harga]
    var bahan = [
      ['KL1-1', 0, 'Laptop', 'Asus Vivobook 14', 1, 2024, 7500000], ['KL1-1', 14, 'Meja Pemimpin', 'Kayu jati, 160 cm', 1, 2020, 3200000], ['KL1-1', 10, 'Kursi Pemimpin', 'Kursi putar kulit', 1, 2020, 1800000],
      ['KL1-1', 7, 'AC', 'Panasonic 1 PK', 1, 2022, 4300000], ['KL1-1', 17, 'Lemari Kayu', '2 pintu', 2, 2020, 1500000], ['KL1-1', 4, 'Printer', 'Epson L3210', 1, 2024, 2300000],
      ['KL1-2', 1, 'CPU Komputer', 'Rakitan Core i5', 3, 2022, 6000000], ['KL1-2', 2, 'Monitor', 'LG 22 inci', 3, 2022, 1400000], ['KL1-2', 11, 'Kursi Kantor', 'Kursi jaring hitam', 4, 2022, 650000],
      ['KL1-2', 16, 'Meja Partisi Kantor', 'Partisi 4 orang', 1, 2022, 5200000], ['KL1-2', 18, 'Lemari Besi', 'Filing cabinet 4 laci', 2, 2020, 2100000],
      ['KL1-3', 0, 'Laptop', 'Lenovo IdeaPad', 1, 2025, 8200000], ['KL1-3', 11, 'Kursi Kantor', 'Kursi jaring hitam', 2, 2022, 650000], ['KL1-3', 4, 'Printer', 'Canon G2010', 1, 2023, 2100000],
      ['KL1-16', 0, 'Laptop', 'Acer Aspire 5', 1, 2024, 7800000], ['KL1-16', 15, 'Meja Dosen', 'Kayu, 120 cm', 1, 2020, 1200000], ['KL1-16', 6, 'Kipas Angin', 'Miyako dinding', 1, 2022, 250000],
      ['KELAS-PUTRA-1', 13, 'Kursi Mahasiswa', 'Kursi lipat kuliah', 34, 2022, 350000], ['KELAS-PUTRA-1', 15, 'Meja Dosen', 'Kayu', 1, 2022, 1200000], ['KELAS-PUTRA-1', 12, 'Kursi Dosen', 'Kursi kayu', 1, 2022, 450000],
      ['KELAS-PUTRA-1', 19, 'Papan Tulis', 'Whiteboard 120×240', 1, 2022, 900000], ['KELAS-PUTRA-1', 6, 'Kipas Angin', 'Kipas dinding', 2, 2022, 250000], ['KELAS-PUTRA-1', 3, 'Proyektor', 'Epson EB-X500', 1, 2024, 5400000],
      ['KELAS-PUTRA-2', 13, 'Kursi Mahasiswa', 'Kursi lipat kuliah', 30, 2022, 350000], ['KELAS-PUTRA-2', 19, 'Papan Tulis', 'Whiteboard', 1, 2022, 900000], ['KELAS-PUTRA-2', 6, 'Kipas Angin', 'Kipas dinding', 2, 2022, 250000],
      ['MICRO-TEACHING', 8, 'Televisi', 'Samsung 50 inci', 1, 2024, 6200000], ['MICRO-TEACHING', 13, 'Kursi Mahasiswa', 'Kursi lipat', 20, 2024, 350000], ['MICRO-TEACHING', 9, 'Sound System', 'Speaker aktif + mic', 1, 2024, 3500000],
      ['LAB-KOMPUTER', 1, 'CPU Komputer', 'Rakitan Core i3', 20, 2022, 4500000], ['LAB-KOMPUTER', 2, 'Monitor', 'Samsung 19 inci', 20, 2022, 1100000], ['LAB-KOMPUTER', 5, 'Access Point', 'TP-Link EAP', 1, 2024, 1200000],
      ['PERPUSTAKAAN', 17, 'Lemari Kayu', 'Rak buku 5 susun', 12, 2020, 1300000], ['PERPUSTAKAAN', 0, 'Laptop', 'Asus X441', 1, 2020, 5000000],
      ['MUSHALLA', 21, 'Karpet Masjid', 'Karpet roll hijau', 6, 2023, 1800000], ['MUSHALLA', 9, 'Sound System', 'TOA ZA-2240', 1, 2023, 4800000],
      ['AULA-ASRAMA-IKHWAN', 20, 'Kasur', 'Kasur busa 90×200', 40, 2024, 450000], ['AULA-ASRAMA-IKHWAN', 6, 'Kipas Angin', 'Kipas berdiri', 4, 2024, 300000]
    ];
    var urut = {};
    var aset = bahan.map(function (b, i) {
      var p = patokan[b[1]], prefix = p[1] + '.' + p[4] + '.' + b[5] + '.';
      urut[prefix] = (urut[prefix] || 0) + 1;
      return { ID_ASET: 'INV-' + ('0000' + (i + 1)).slice(-5), KODE_INVENTARIS: prefix + ('00' + urut[prefix]).slice(-3), KODE_LAMA: '', NAMA_BARANG: b[2], GOLONGAN: p[0], JENIS: p[2],
        MERK_RINCIAN: b[3], JUMLAH: b[4], SATUAN: 'Unit', KODE_RUANG: b[0], TAHUN_PEMBUATAN: '', TAHUN_PEMBELIAN: b[5], HARGA_SATUAN: b[6], ASAL_BARANG: 'STAI',
        TANGGAL_PEMBUKUAN: b[5] + '-01-15 00:00', TANGGAL_PENYERAHAN: '', KONDISI: 'BELUM DICEK', JML_BAIK: '', JML_RUSAK_RINGAN: '', JML_RUSAK_BERAT: '', JML_HILANG: '',
        TGL_CEK_TERAKHIR: '', DICEK_OLEH: '', STATUS: 'AKTIF', CATATAN: '', DIBUAT: '', DIUBAH: '' };
    });
    aset.forEach(function (a) {
      if (a.KODE_RUANG === 'KL1-2') { var akd = /CPU|Monitor/.test(a.NAMA_BARANG) || a.NAMA_BARANG === 'Meja Partisi Kantor';
        a.BAGIAN = akd ? 'Bagian Akademik' : 'Bagian Kemahasiswaan'; a.PENANGGUNG_JAWAB = akd ? 'Ust. Ahmad Fauzi' : 'Ust. Bilal Hasan'; }
      if (a.KODE_RUANG === 'KL1-3') { a.BAGIAN = 'Bagian Keuangan'; a.PENANGGUNG_JAWAB = 'Ust. Hamzah'; }
    });
    var log = [], riwayat = [];
    function catatCek(a, b, rr, rb, h, per, waktu, cat) {
      var k = kondisi(a.JUMLAH, b, rr, rb, h);
      log.push({ WAKTU: waktu, PERIODE: per, ID_ASET: a.ID_ASET, KODE_RUANG: a.KODE_RUANG, JML_BAIK: b, JML_RUSAK_RINGAN: rr, JML_RUSAK_BERAT: rb, JML_HILANG: h, KONDISI: k, CATATAN: cat || '', FOTO: '', PETUGAS: 'Petugas Contoh' });
      Object.assign(a, { KONDISI: k, JML_BAIK: b, JML_RUSAK_RINGAN: rr, JML_RUSAK_BERAT: rb, JML_HILANG: h, TGL_CEK_TERAKHIR: waktu, DICEK_OLEH: 'Petugas Contoh' });
    }
    function kondisi(j, b, rr, rb, h) { if (h > 0 && h >= j) return 'HILANG'; if (rb > 0) return 'RUSAK BERAT'; if (h > 0) return 'HILANG'; if (rr > 0) return 'RUSAK RINGAN'; return 'BAIK'; }
    // riwayat bulan lalu untuk semua ruangan, bulan ini untuk sebagian
    aset.forEach(function (a) { catatCek(a, a.JUMLAH, 0, 0, 0, lalu, lalu + '-10 09:00'); });
    var tglIni = periode + '-0' + Math.min(9, Math.max(1, new Date().getDate())) + ' 10:15';
    aset.filter(function (a) { return /^KL1-1$|^KL1-2$|^KELAS-PUTRA-1$|^MUSHALLA$/.test(a.KODE_RUANG); }).forEach(function (a) {
      if (a.NAMA_BARANG === 'Kursi Mahasiswa') catatCek(a, 29, 3, 1, 1, periode, tglIni, 'Sandaran 3 kursi longgar, 1 kaki patah');
      else if (a.NAMA_BARANG === 'Printer' && a.KODE_RUANG === 'KL1-1') catatCek(a, 0, 1, 0, 0, periode, tglIni, 'Tinta tidak keluar warna hitam');
      else if (a.NAMA_BARANG === 'Proyektor') catatCek(a, 0, 0, 1, 0, periode, tglIni, 'Lampu mati');
      else catatCek(a, a.JUMLAH, 0, 0, 0, periode, tglIni);
    });
    var pengguna = { demo: { u: 'demo', n: 'Admin Demo', j: 'Admin Wakil IV', r: 'ADMIN', pw: 'demo123' },
      petugas: { u: 'petugas', n: 'Petugas Demo', j: 'Anggota Wakil IV', r: 'PETUGAS', pw: 'demo123' } };
    var sesi = {};

    function galat(pesan, kode) { var e = new Error(pesan); e.pesan = pesan; e.kode = kode || 400; throw e; }
    function cekSesi(t) { return sesi[t] || null; }
    function wajib(t) { var u = cekSesi(t); if (!u) galat('Sesi berakhir. Silakan masuk kembali.', 401); return u; }
    function wajibAdm(t) { var u = wajib(t); if (u.r !== 'ADMIN') galat('Hanya admin yang dapat melakukan tindakan ini.', 403); return u; }
    function aktif() { return aset.filter(function (a) { return a.STATUS !== 'DIHAPUS'; }); }
    function publik(a, l) { var o = Object.assign({}, a); if (!l) { delete o.HARGA_SATUAN; delete o.ASAL_BARANG; delete o.DICEK_OLEH; delete o.CATATAN; } return o; }
    function namaRuang(k) { var r = ruang.filter(function (x) { return x.KODE_RUANG === k; })[0]; return r ? r.NAMA_RUANG : ''; }

    var F = {
      meta: function (d) {
        var dicek = {}; log.forEach(function (l) { if (l.PERIODE === periode) dicek[l.KODE_RUANG] = 1; });
        var bg = {}; aktif().forEach(function (a) { if (a.BAGIAN) { bg[a.BAGIAN] = bg[a.BAGIAN] || {}; if (a.PENANGGUNG_JAWAB) bg[a.BAGIAN][a.PENANGGUNG_JAWAB] = 1; } });
        return { periode: periode, login: !!cekSesi(d.token), golongan: golongan, patokan: patokan,
          bagian: Object.keys(bg).sort().map(function (b) { return [b, Object.keys(bg[b])]; }),
          ruang: ruang.filter(function (r) { return r.AKTIF !== false; }).map(function (r) {
            var a = aktif().filter(function (x) { return x.KODE_RUANG === r.KODE_RUANG; });
            return { kode: r.KODE_RUANG, nama: r.NAMA_RUANG, gedung: r.GEDUNG_AREA, pj: r.PENANGGUNG_JAWAB, ket: r.KETERANGAN, item: a.length,
              unit: a.reduce(function (s, x) { return s + x.JUMLAH; }, 0), masalah: a.filter(function (x) { return /RUSAK|HILANG/.test(x.KONDISI); }).length, dicek: !!dicek[r.KODE_RUANG],
              foto: a.filter(function (x) { return x.FOTO_ASET; }).length, lengkap: r.STATUS_PENDATAAN === 'LENGKAP' };
          }) };
      },
      ruang: function (d) {
        var l = !!cekSesi(d.token), k = String(d.kode).toUpperCase();
        var r = ruang.filter(function (x) { return x.KODE_RUANG === k && x.AKTIF !== false; })[0]
          || ruang.filter(function (x) { return x.AKTIF !== false && String(x.KODE_SEBELUMNYA || '').split(', ').indexOf(k) >= 0; })[0];
        if (!r) galat('Ruangan dengan kode ' + k + ' tidak ditemukan.');
        k = r.KODE_RUANG;
        var akhir = null; log.forEach(function (x) { if (x.KODE_RUANG === k && (!akhir || x.WAKTU >= akhir.WAKTU)) akhir = x; });
        return { ruang: { kode: r.KODE_RUANG, nama: r.NAMA_RUANG, gedung: r.GEDUNG_AREA, pj: r.PENANGGUNG_JAWAB, ket: r.KETERANGAN,
            lengkap: r.STATUS_PENDATAAN === 'LENGKAP', tglLengkap: r.TGL_LENGKAP, oleh: l ? r.DIVERIFIKASI_OLEH : '' }, periode: periode,
          cekTerakhir: akhir ? { waktu: akhir.WAKTU, petugas: l ? akhir.PETUGAS : '', periode: akhir.PERIODE } : null,
          aset: aktif().filter(function (a) { return a.KODE_RUANG === k; }).map(function (a) { return publik(a, l); }) };
      },
      cari: function (d) {
        var q = String(d.q || '').toLowerCase(), l = !!cekSesi(d.token);
        return aktif().filter(function (a) { return [a.ID_ASET, a.KODE_INVENTARIS, a.NAMA_BARANG, a.MERK_RINCIAN, a.JENIS].join(' ').toLowerCase().indexOf(q) >= 0; })
          .slice(0, 60).map(function (a) { var o = publik(a, l); o.NAMA_RUANG = namaRuang(a.KODE_RUANG); return o; });
      },
      riwayatAset: function (d) {
        wajib(d.token);
        var f = function (w) { return w.slice(8, 10) + '/' + w.slice(5, 7) + '/' + w.slice(0, 4); };
        return { cek: log.filter(function (l) { return l.ID_ASET === d.id; }).reverse().map(function (l) { return { waktu: f(l.WAKTU), kondisi: l.KONDISI, b: l.JML_BAIK, rr: l.JML_RUSAK_RINGAN, rb: l.JML_RUSAK_BERAT, h: l.JML_HILANG, catatan: l.CATATAN, foto: '', petugas: l.PETUGAS }; }),
          riwayat: riwayat.filter(function (l) { return l.ID_ASET === d.id; }).reverse().map(function (l) { return { waktu: f(l.WAKTU), aksi: l.AKSI, dari: l.DARI, ke: l.KE, ket: l.KET, petugas: l.PETUGAS }; }) };
      },
      login: function (d) {
        var p = pengguna[String(d.username || '').toLowerCase().trim()];
        if (!p || p.pw !== d.password) galat('Username atau password salah.');
        var t = 'demo-' + Math.random().toString(36).slice(2);
        var u = { u: p.u, n: p.n, j: p.j, r: p.r, exp: Date.now() + 864e5 };
        sesi[t] = u; return { token: t, user: u };
      },
      sesi: function (d) { var u = cekSesi(d.token); if (!u) galat('Sesi berakhir.', 401); return u; },
      logout: function (d) { delete sesi[d.token]; return true; },
      gantiPassword: function (d) { var u = wajib(d.token); if (pengguna[u.u].pw !== d.lama) galat('Password lama salah.'); pengguna[u.u].pw = d.baru; return true; },
      cek: function (d) {
        var u = wajib(d.token), w = sekarang(), n = 0;
        d.items.forEach(function (it) {
          var a = aset.filter(function (x) { return x.ID_ASET === it.id; })[0]; if (!a) return;
          if (it.b + it.rr + it.rb + it.h !== a.JUMLAH) galat('Jumlah pada "' + a.NAMA_BARANG + '" tidak sama dengan ' + a.JUMLAH + '.');
          catatCek(a, it.b, it.rr, it.rb, it.h, periode, w, it.catatan);
          log[log.length - 1].PETUGAS = u.n; a.DICEK_OLEH = u.n; n++;
        });
        return { tersimpan: n, periode: periode };
      },
      simpanAset: function (d) {
        var u = wajib(d.token), x = d.aset, w = sekarang();
        if (!x.NAMA_BARANG) galat('Nama barang wajib diisi.');
        if (x.ID_ASET) {
          var a = aset.filter(function (y) { return y.ID_ASET === x.ID_ASET; })[0], dari = a.KODE_RUANG;
          Object.keys(x).forEach(function (k) { if (k in a && k !== 'ID_ASET') a[k] = x[k]; });
          a.JUMLAH = Math.max(1, parseInt(x.JUMLAH, 10) || 1); a.HARGA_SATUAN = x.HARGA_SATUAN === '' ? '' : Number(x.HARGA_SATUAN);
          if (x.foto) a.FOTO_ASET = x.foto; else if (x.hapusFoto) a.FOTO_ASET = '';
          if (dari !== a.KODE_RUANG) riwayat.push({ WAKTU: w, AKSI: 'PINDAH', ID_ASET: a.ID_ASET, DARI: dari, KE: a.KODE_RUANG, KET: x.alasan || '', PETUGAS: u.n });
          riwayat.push({ WAKTU: w, AKSI: 'UBAH', ID_ASET: a.ID_ASET, DARI: '', KE: '', KET: 'Diubah lewat aplikasi', PETUGAS: u.n });
          return a;
        }
        var th = parseInt(x.TAHUN_PEMBELIAN, 10) || new Date().getFullYear();
        var prefix = (x.KODE_GOLONGAN || 'LN') + '.' + (x.KODE_UNIT || singkat(x.JENIS || x.NAMA_BARANG)) + '.' + th + '.';
        var n = aset.filter(function (y) { return y.KODE_INVENTARIS.indexOf(prefix) === 0; }).length;
        var o = { ID_ASET: 'INV-' + ('0000' + (aset.length + 1)).slice(-5), KODE_INVENTARIS: prefix + ('00' + (n + 1)).slice(-3), KODE_LAMA: x.KODE_LAMA || '', NAMA_BARANG: x.NAMA_BARANG,
          GOLONGAN: x.GOLONGAN, JENIS: x.JENIS || '', MERK_RINCIAN: x.MERK_RINCIAN, JUMLAH: Math.max(1, parseInt(x.JUMLAH, 10) || 1), SATUAN: x.SATUAN || 'Unit', KODE_RUANG: x.KODE_RUANG,
          TAHUN_PEMBUATAN: x.TAHUN_PEMBUATAN, TAHUN_PEMBELIAN: th, HARGA_SATUAN: x.HARGA_SATUAN === '' ? '' : Number(x.HARGA_SATUAN), ASAL_BARANG: x.ASAL_BARANG,
          TANGGAL_PEMBUKUAN: w, TANGGAL_PENYERAHAN: '', KONDISI: 'BELUM DICEK', JML_BAIK: '', JML_RUSAK_RINGAN: '', JML_RUSAK_BERAT: '', JML_HILANG: '', TGL_CEK_TERAKHIR: '', DICEK_OLEH: '',
          STATUS: 'AKTIF', CATATAN: x.CATATAN, DIBUAT: w, DIUBAH: w, FOTO_ASET: x.foto || '' };
        aset.push(o);
        riwayat.push({ WAKTU: w, AKSI: 'TAMBAH', ID_ASET: o.ID_ASET, DARI: '', KE: o.KODE_RUANG, KET: 'Ditambahkan lewat aplikasi', PETUGAS: u.n });
        return o;
      },
      aturBagian: function (d) {
        wajib(d.token); var n = 0;
        aset.forEach(function (a) { if (d.ids.indexOf(a.ID_ASET) >= 0) { a.BAGIAN = d.bagian; a.PENANGGUNG_JAWAB = d.pj; n++; } });
        return { diubah: n };
      },
      pindahAset: function (d) {
        var u = wajib(d.token), a = aset.filter(function (y) { return y.ID_ASET === d.id; })[0];
        riwayat.push({ WAKTU: sekarang(), AKSI: 'PINDAH', ID_ASET: a.ID_ASET, DARI: a.KODE_RUANG, KE: d.ke, KET: d.alasan || '', PETUGAS: u.n });
        a.KODE_RUANG = d.ke; return true;
      },
      hapusAset: function (d) {
        var u = wajibAdm(d.token), a = aset.filter(function (y) { return y.ID_ASET === d.id; })[0];
        a.STATUS = 'DIHAPUS';
        riwayat.push({ WAKTU: sekarang(), AKSI: 'HAPUS', ID_ASET: a.ID_ASET, DARI: a.KODE_RUANG, KE: '', KET: d.alasan, PETUGAS: u.n });
        return true;
      },
      simpanRuang: function (d) {
        wajibAdm(d.token);
        var x = d.ruang, kode = String(x.kode).toUpperCase().replace(/[^A-Z0-9-]+/g, '-').replace(/^-|-$/g, '');
        if (!kode || !x.nama) galat('Kode dan nama ruangan wajib diisi.');
        var cari = function (k) { return ruang.filter(function (y) { return y.KODE_RUANG === k; })[0]; };
        var lama = String(x.kodeLama || '').toUpperCase();
        var o = { KODE_RUANG: kode, NAMA_RUANG: x.nama, GEDUNG_AREA: x.gedung, PENANGGUNG_JAWAB: x.pj, KETERANGAN: x.ket, AKTIF: true };
        if (x.edit) {
          var r = cari(lama || kode);
          if (lama && kode !== lama) {
            var b = cari(kode); if (b && b.AKTIF !== false) galat('Kode ' + kode + ' sudah dipakai ruangan lain.');
            if (b) b.KODE_RUANG = kode + '-LAMA';
            o.KODE_SEBELUMNYA = [r.KODE_SEBELUMNYA, lama].filter(Boolean).join(', ');
            aset.forEach(function (a) { if (a.KODE_RUANG === lama) a.KODE_RUANG = kode; });
            log.forEach(function (l) { if (l.KODE_RUANG === lama) l.KODE_RUANG = kode; });
          }
          Object.assign(r, o);
        } else {
          var ada = cari(kode); if (ada && ada.AKTIF !== false) galat('Kode ruang ' + kode + ' sudah dipakai.');
          if (ada) Object.assign(ada, o); else ruang.push(o);
        }
        return o;
      },
      hapusRuang: function (d) {
        var u = wajibAdm(d.token), r = ruang.filter(function (y) { return y.KODE_RUANG === d.kode; })[0];
        var isi = aktif().filter(function (a) { return a.KODE_RUANG === d.kode; });
        if (isi.length && d.pindahKe) { isi.forEach(function (a) { a.KODE_RUANG = d.pindahKe; }); isi = []; }
        if (isi.length) galat('Ruangan masih berisi ' + isi.length + ' barang. Pindahkan atau hapus semua barangnya dulu.');
        r.AKTIF = false; return { dihapus: d.kode };
      },
      statusRuang: function (d) {
        var u = wajibAdm(d.token), r = ruang.filter(function (y) { return y.KODE_RUANG === d.kode; })[0];
        if (d.lengkap && !aktif().some(function (a) { return a.KODE_RUANG === d.kode; })) galat('Ruangan ini belum punya data barang.');
        r.STATUS_PENDATAAN = d.lengkap ? 'LENGKAP' : ''; r.TGL_LENGKAP = d.lengkap ? sekarang() : ''; r.DIVERIFIKASI_OLEH = d.lengkap ? u.n : '';
        return { lengkap: !!d.lengkap };
      },
      rekap: function (d) {
        wajib(d.token);
        var p = d.periode || periode;
        var lp = log.filter(function (l) { return l.PERIODE === p; });
        var rd = {}, ad = {}; lp.forEach(function (l) { rd[l.KODE_RUANG] = 1; ad[l.ID_ASET] = l; });
        var unit = { 'BAIK': 0, 'RUSAK RINGAN': 0, 'RUSAK BERAT': 0, 'HILANG': 0, 'BELUM DICEK': 0 }, perG = {}, masalah = [], nT = 0, nR = 0, tU = 0;
        aktif().forEach(function (a) {
          var j = a.JUMLAH, hg = Number(a.HARGA_SATUAN) || 0; tU += j; nT += hg * j;
          var g = perG[a.GOLONGAN] || (perG[a.GOLONGAN] = { item: 0, unit: 0, masalah: 0 }); g.item++; g.unit += j;
          var l = ad[a.ID_ASET];
          if (!l) unit['BELUM DICEK'] += j; else { unit.BAIK += l.JML_BAIK; unit['RUSAK RINGAN'] += l.JML_RUSAK_RINGAN; unit['RUSAK BERAT'] += l.JML_RUSAK_BERAT; unit.HILANG += l.JML_HILANG; }
          var rr = +a.JML_RUSAK_RINGAN || 0, rb = +a.JML_RUSAK_BERAT || 0, h = +a.JML_HILANG || 0;
          if (rr + rb + h) { g.masalah++; nR += hg * (rb + h); masalah.push({ id: a.ID_ASET, nama: a.NAMA_BARANG, ruang: a.KODE_RUANG, namaRuang: namaRuang(a.KODE_RUANG), jumlah: j, rr: rr, rb: rb, h: h, kondisi: a.KONDISI, tgl: String(a.TGL_CEK_TERAKHIR).slice(8, 10) + '/' + String(a.TGL_CEK_TERAKHIR).slice(5, 7) + '/' + String(a.TGL_CEK_TERAKHIR).slice(0, 4) }); }
        });
        var urutan = { 'HILANG': 0, 'RUSAK BERAT': 1, 'RUSAK RINGAN': 2 };
        masalah.sort(function (x, y) { return urutan[x.kondisi] - urutan[y.kondisi]; });
        var ruang = F.__ruangAktif();
        return { periode: p, periodeTersedia: [periode, lalu], totalRuang: ruang.length, ruangDicek: Object.keys(rd).length,
          belumDicek: ruang.filter(function (r) { return !rd[r.KODE_RUANG]; }).map(function (r) { return { kode: r.KODE_RUANG, nama: r.NAMA_RUANG }; }),
          totalItem: aktif().length, totalUnit: tU, nilaiTotal: nT, nilaiRugi: nR, unit: unit, perGolongan: perG, masalah: masalah };
      }
    };
    F.__ruangAktif = function () { return ruang.filter(function (r) { return r.AKTIF !== false; }); };
    return function (action, d) { var f = F[action]; if (!f) galat('Aksi tidak dikenal: ' + action); return f(d); };
  })();

  // ------------------------------------------------------------ MULAI
  function mulai() {
    document.getElementById('tahun').textContent = new Date().getFullYear();
    document.getElementById('foot-unit').textContent = K.UNIT || '';
    if (K.NAMA_INSTANSI) document.getElementById('brand-sub').textContent = K.NAMA_INSTANSI;
    if (DEMO) { $('#demo-banner').hidden = false; if (S.token && S.token.indexOf('demo-') === 0) hapusSesi(); }
    // QR berisi ?r=KODE → arahkan ke halaman ruangan
    var qsp = new URLSearchParams(location.search), r = qsp.get('r');
    if (r) { history.replaceState(null, '', location.pathname + '#/r/' + encodeURIComponent(r.toUpperCase())); }
    else if (qsp.has('pasang')) { history.replaceState(null, '', location.pathname + '#/pasang'); }
    renderAkun();
    window.addEventListener('hashchange', rute);
    rute();
    // validasi sesi diam-diam
    if (S.token && !DEMO) api('sesi').then(function (u) {
      var lama = S.user && S.user.r;
      S.user = Object.assign(S.user || {}, u); simpanLokal('inv_user', S.user); renderAkun();
      if (lama !== u.r) rute();
    }).catch(function (e) { if (e && e.kode === 401) rute(); });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      // Versi baru diunggah ke GitHub → muat ulang sekali secara otomatis agar langsung terpakai
      var adaPengendali = !!navigator.serviceWorker.controller, sudahMuatUlang = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (adaPengendali && !sudahMuatUlang) { sudahMuatUlang = true; location.reload(); }
      });
      navigator.serviceWorker.register('sw.js').then(function (reg) { reg.update(); }).catch(function () { });
    }
  }
  mulai();
})();
