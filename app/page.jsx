'use client';

import { useEffect, useRef, useState } from 'react';

/* ================= Konstanta & helper ================= */

const LS_SALDO = 'leksupi_saldo';
const LS_HARGA = 'leksupi_harga';
const LS_STOK = 'leksupi_stok';
const LS_PESANAN = 'leksupi_pesanan';
const LS_WA = 'leksupi_wa';
const DEFAULT_WA = '6285603396730';

const DEFAULT_SALDO = 150000;
const DEFAULT_HARGA = { pertalite: 14000, pertamax: 18000 };
const DEFAULT_STOK = { pertalite: 480, pertamax: 320 };
const STOK_MAX = 500;

const PRODUK = {
  pertalite: {
    id: 'pertalite',
    nama: 'Pertalite',
    sub: 'RON 90 — Kendaraan harian',
    aksen: 'green',
    warna: '#00AA13',
  },
  pertamax: {
    id: 'pertamax',
    nama: 'Pertamax',
    sub: 'RON 92 — Performa maksimal',
    aksen: 'blue',
    warna: '#1E88E5',
  },
};

const PROMO = [
  {
    tag: 'Promo Hari Ini',
    judul: 'Diskon Pertalite Rp500/Liter',
    desc: 'Beli minimal 10 liter, langsung hemat di setiap liternya.',
  },
  {
    tag: 'Member Baru',
    judul: 'Bonus Saldo Rp25.000',
    desc: 'Top up pertama minimal Rp100.000, bonus langsung masuk.',
  },
  {
    tag: 'Akhir Pekan',
    judul: 'Gratis Ongkir Antar BBM',
    desc: 'Pesan Pertamax di atas 20 liter, antar gratis sampai rumah.',
  },
];

const VOUCHER = [
  { kode: 'LEKSUPI10', desc: 'Diskon 10% untuk semua pembelian' },
  { kode: 'HEMATBBM', desc: 'Potongan Rp5.000, min. belanja Rp50.000' },
  { kode: 'PERTAMAX5', desc: 'Cashback 5% khusus Pertamax' },
];

const LS_LOKASI = 'leksupi_lokasi';
const DEFAULT_LOKASI = {
  alamat: 'Brunosari, Bruno, Purworejo, Jawa Tengah',
  maps: 'https://www.google.com/maps/dir/?api=1&destination=-7.571667,109.932861',
};

const FAQ = [
  {
    q: 'Bagaimana cara memesan BBM?',
    a: 'Pilih produk Pertalite atau Pertamax, tekan Beli, atur jumlah liter, pilih pembayaran, lalu Konfirmasi.',
  },
  {
    q: 'Apakah bisa bayar tunai?',
    a: 'Bisa. Pilih pembayaran Tunai saat konfirmasi, bayar saat BBM diterima atau diantar.',
  },
  {
    q: 'Apakah harga bisa berubah?',
    a: 'Ya, harga dapat berubah sewaktu-waktu.',
  },
  {
    q: 'Bagaimana cara top up saldo?',
    a: 'Tekan tombol Top Up di kartu saldo, pilih nominal, lalu konfirmasi. Saldo langsung bertambah.',
  },
];

function formatIDR(n) {
  return 'Rp' + Number(n || 0).toLocaleString('id-ID');
}

function formatTanggal(iso) {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function buatKodePesanan() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let kode = '';
  for (let i = 0; i < 6; i++) {
    kode += chars[Math.floor(Math.random() * chars.length)];
  }
  return 'BBM-' + kode;
}

function sapaan() {
  const jam = new Date().getHours();
  if (jam < 11) return 'Selamat pagi';
  if (jam < 15) return 'Selamat siang';
  if (jam < 19) return 'Selamat sore';
  return 'Selamat malam';
}

function labelBayar(bayar) {
  if (bayar === 'saldo') return 'Saldo Lek Supi';
  if (bayar === 'tunai') return 'Tunai';
  return 'QRIS';
}

/* ================= Ikon SVG inline ================= */

function Svg({ children, size = 22, color = 'currentColor' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const IconPump = (p) => (
  <Svg {...p}>
    <path d="M3 21h8" />
    <path d="M5 21V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v16" />
    <path d="M7 7h6" />
    <path d="M13 10h3a2 2 0 0 1 2 2v3a2 2 0 0 0 4 0V9.5a2 2 0 0 0-.5-1.3L20 6" />
    <path d="M7 11h6" />
  </Svg>
);

const IconWallet = (p) => (
  <Svg {...p}>
    <path d="M20 7H4a2 2 0 0 1 0-4h14v4" />
    <path d="M4 7v13a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H6" />
    <circle cx="17" cy="17" r="1" fill="currentColor" />
  </Svg>
);

const IconSearch = (p) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
);

const IconBell = (p) => (
  <Svg {...p}>
    <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
    <path d="M13.7 20a2 2 0 0 1-3.4 0" />
  </Svg>
);

const IconPin = (p) => (
  <Svg {...p}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Svg>
);

const IconHome = (p) => (
  <Svg {...p}>
    <path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    <path d="M9 22V12h6v10" />
  </Svg>
);

const IconHistory = (p) => (
  <Svg {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l3 3" />
  </Svg>
);

const IconUser = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
  </Svg>
);

const IconGift = (p) => (
  <Svg {...p}>
    <rect x="3" y="8" width="18" height="4" />
    <path d="M12 8v13" />
    <path d="M5 12v9h14v-9" />
    <path d="M12 8s-1.5-5-4.5-5C5 3 5 8 12 8Z" />
    <path d="M12 8s1.5-5 4.5-5C19 3 19 8 12 8Z" />
  </Svg>
);

const IconTag = (p) => (
  <Svg {...p}>
    <path d="M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4Z" />
    <circle cx="7" cy="7" r="1.5" fill="currentColor" />
  </Svg>
);

const IconHelp = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4" />
    <circle cx="12" cy="17" r="0.5" fill="currentColor" />
  </Svg>
);

const IconClose = (p) => (
  <Svg {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Svg>
);

const IconMinus = (p) => (
  <Svg {...p}>
    <path d="M5 12h14" />
  </Svg>
);

const IconPlus = (p) => (
  <Svg {...p}>
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </Svg>
);

const IconCash = (p) => (
  <Svg {...p}>
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <circle cx="12" cy="12" r="2.5" />
    <path d="M6 12h.01" />
    <path d="M18 12h.01" />
  </Svg>
);

const IconQr = (p) => (
  <Svg {...p}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 14h3v3h-3z" />
    <path d="M21 14v.01" />
    <path d="M14 21v.01" />
    <path d="M21 21v.01" />
  </Svg>
);

const IconReceipt = (p) => (
  <Svg {...p}>
    <path d="M5 3h14v18l-2.3-1.5L14.5 21l-2.5-1.5L9.5 21l-2.2-1.5L5 21Z" />
    <path d="M9 8h6" />
    <path d="M9 12h6" />
  </Svg>
);

/* ================= Komponen utama ================= */

export default function Home() {
  const [tab, setTab] = useState('beranda');
  const [loaded, setLoaded] = useState(false);
  const [saldo, setSaldo] = useState(DEFAULT_SALDO);
  const [harga, setHarga] = useState(DEFAULT_HARGA);
  const [stok, setStok] = useState(DEFAULT_STOK);
  const [pesanan, setPesanan] = useState([]);
  const [search, setSearch] = useState('');
  const [slide, setSlide] = useState(0);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Bottom sheet pemesanan
  const [sheetProduk, setSheetProduk] = useState(null);
  const [liter, setLiter] = useState(5);
  const [bayar, setBayar] = useState('saldo');
  const [sukses, setSukses] = useState(null);

  // Modal lain
  const [modal, setModal] = useState(null); // voucher | promo | bantuan | topup

  // Menu Informasi (tombol titik tiga di header)
  const [infoBuka, setInfoBuka] = useState(false);
  const [promoAktif, setPromoAktif] = useState(0);
  const [topupNominal, setTopupNominal] = useState(100000);
  const [topupCustom, setTopupCustom] = useState('');

  // Akun: form harga & stok
  const [formHarga, setFormHarga] = useState(DEFAULT_HARGA);
  const [waPenjual, setWaPenjual] = useState(DEFAULT_WA);
  const [formWa, setFormWa] = useState(DEFAULT_WA);
  const [lokasi, setLokasi] = useState(DEFAULT_LOKASI);
  const [formLokasi, setFormLokasi] = useState(DEFAULT_LOKASI);
  const [stokProduk, setStokProduk] = useState('pertalite');
  const [stokTambah, setStokTambah] = useState(100);

  // Install PWA
  const [installEvt, setInstallEvt] = useState(null);
  const [installTutup, setInstallTutup] = useState(false);

  /* ----- Muat data dari localStorage ----- */
  useEffect(() => {
    try {
      const s = window.localStorage.getItem(LS_SALDO);
      const h = window.localStorage.getItem(LS_HARGA);
      const st = window.localStorage.getItem(LS_STOK);
      const p = window.localStorage.getItem(LS_PESANAN);
      const w = window.localStorage.getItem(LS_WA);
      if (s !== null) setSaldo(Number(s));
      if (h) setHarga({ ...DEFAULT_HARGA, ...JSON.parse(h) });
      if (st) setStok({ ...DEFAULT_STOK, ...JSON.parse(st) });
      if (p) setPesanan(JSON.parse(p));
      if (w) {
        setWaPenjual(w);
        setFormWa(w);
      }
      const lk = window.localStorage.getItem(LS_LOKASI);
      if (lk) {
        const parsed = JSON.parse(lk);
        setLokasi({ ...DEFAULT_LOKASI, ...parsed });
        setFormLokasi({ ...DEFAULT_LOKASI, ...parsed });
      }
    } catch (e) {
      console.log('Gagal memuat data:', e);
    }
    setLoaded(true);
  }, []);

  /* ----- Simpan perubahan ke localStorage ----- */
  useEffect(() => {
    if (loaded) window.localStorage.setItem(LS_SALDO, String(saldo));
  }, [saldo, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(LS_HARGA, JSON.stringify(harga));
  }, [harga, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(LS_STOK, JSON.stringify(stok));
  }, [stok, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(LS_PESANAN, JSON.stringify(pesanan));
  }, [pesanan, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(LS_WA, waPenjual);
  }, [waPenjual, loaded]);
  useEffect(() => {
    if (loaded) window.localStorage.setItem(LS_LOKASI, JSON.stringify(lokasi));
  }, [lokasi, loaded]);

  /* ----- Carousel otomatis ----- */
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % PROMO.length), 4000);
    return () => clearInterval(t);
  }, []);

  /* ----- Tangkap event install PWA ----- */
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallEvt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  /* ----- Tutup menu Informasi dengan tombol Escape ----- */
  useEffect(() => {
    if (!infoBuka) return;
    const tutup = (e) => {
      if (e.key === 'Escape') setInfoBuka(false);
    };
    window.addEventListener('keydown', tutup);
    return () => window.removeEventListener('keydown', tutup);
  }, [infoBuka]);

  function showToast(pesan) {
    setToast({ id: Date.now(), pesan });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  /* ----- Alur pesan ----- */
  const produkAktif = sheetProduk ? PRODUK[sheetProduk] : null;
  const hargaAktif = sheetProduk ? harga[sheetProduk] : 0;
  const stokAktif = sheetProduk ? stok[sheetProduk] : 0;
  const literMaks = Math.max(1, Math.min(50, Math.floor(stokAktif)));
  const totalHarga = Math.round(liter * hargaAktif);

  function bukaSheet(id) {
    setSheetProduk(id);
    setLiter(5);
    setBayar('saldo');
    setSukses(null);
  }

  function tutupSheet() {
    setSheetProduk(null);
    setSukses(null);
  }

  function aturLiter(nilai) {
    const v = Math.round(Number(nilai) * 10) / 10;
    setLiter(Math.min(literMaks, Math.max(1, v || 1)));
  }

  function pilihChip(nominal) {
    aturLiter(nominal / hargaAktif);
  }

  /* ----- Pesan via WhatsApp ----- */
  function linkWA(order) {
    const baris = [
      'Halo Lek Supi! Saya mau pesan BBM:',
      '',
      'Produk: ' + PRODUK[order.produk].nama,
      'Jumlah: ' + order.liter + ' liter',
      'Harga per liter: ' + formatIDR(order.hargaPerLiter),
      'Total: ' + formatIDR(order.total),
      'Pembayaran: ' + labelBayar(order.bayar),
      'Kode Pesanan: ' + order.kode,
    ];
    return 'https://wa.me/' + waPenjual + '?text=' + encodeURIComponent(baris.join('\n'));
  }

  function konfirmasiPesanan() {
    if (!produkAktif) return;
    if (bayar === 'saldo' && saldo < totalHarga) {
      showToast('Saldo tidak cukup, silakan top up dulu.');
      return;
    }
    if (stokAktif < liter) {
      showToast('Stok tidak mencukupi.');
      return;
    }
    const order = {
      kode: buatKodePesanan(),
      produk: sheetProduk,
      liter,
      hargaPerLiter: hargaAktif,
      total: totalHarga,
      bayar,
      tanggal: new Date().toISOString(),
      status: 'Selesai',
    };
    setStok((prev) => ({
      ...prev,
      [sheetProduk]: Math.max(0, prev[sheetProduk] - liter),
    }));
    if (bayar === 'saldo') setSaldo((prev) => prev - totalHarga);
    setPesanan((prev) => [order, ...prev]);
    setSukses(order);
    window.open(linkWA(order), '_blank');
    showToast('Pesanan berhasil dibuat!');
  }

  /* ----- Top up ----- */
  function konfirmasiTopup() {
    const nominal = topupCustom ? Number(topupCustom) : topupNominal;
    if (!nominal || nominal < 10000) {
      showToast('Minimal top up Rp10.000.');
      return;
    }
    setSaldo((prev) => prev + nominal);
    setModal(null);
    setTopupCustom('');
    showToast('Top up ' + formatIDR(nominal) + ' berhasil!');
  }

  /* ----- Akun: simpan harga, tambah stok, reset ----- */
  function simpanHarga() {
    const p1 = Number(formHarga.pertalite);
    const p2 = Number(formHarga.pertamax);
    if (!p1 || !p2 || p1 < 1000 || p2 < 1000) {
      showToast('Harga tidak valid, minimal Rp1.000.');
      return;
    }
    setHarga({ pertalite: p1, pertamax: p2 });
    showToast('Harga per liter berhasil disimpan.');
  }

  function simpanWa() {
    const angka = String(formWa).replace(/[^0-9]/g, '');
    const norm = angka.startsWith('0') ? '62' + angka.slice(1) : angka;
    if (!norm || norm.length < 10) {
      showToast('Nomor WhatsApp tidak valid.');
      return;
    }
    setWaPenjual(norm);
    setFormWa(norm);
    showToast('Nomor WhatsApp berhasil disimpan.');
  }

  function simpanLokasi() {
    const alamat = String(formLokasi.alamat || '').trim();
    const maps = String(formLokasi.maps || '').trim();
    if (!alamat || !maps) {
      showToast('Alamat dan link Google Maps harus diisi.');
      return;
    }
    setLokasi({ alamat, maps });
    setFormLokasi({ alamat, maps });
    showToast('Lokasi rumah BBM berhasil disimpan.');
  }

  function tambahStok() {
    const jml = Number(stokTambah);
    if (!jml || jml < 1) {
      showToast('Jumlah stok tidak valid.');
      return;
    }
    setStok((prev) => ({ ...prev, [stokProduk]: prev[stokProduk] + jml }));
    showToast('Stok ' + PRODUK[stokProduk].nama + ' bertambah ' + jml + ' liter.');
  }

  function resetData() {
    if (!window.confirm('Reset semua data? Saldo, harga, stok, nomor WA, lokasi, dan riwayat akan kembali ke awal.')) {
      return;
    }
    window.localStorage.removeItem(LS_SALDO);
    window.localStorage.removeItem(LS_HARGA);
    window.localStorage.removeItem(LS_STOK);
    window.localStorage.removeItem(LS_PESANAN);
    window.localStorage.removeItem(LS_WA);
    window.localStorage.removeItem(LS_LOKASI);
    setSaldo(DEFAULT_SALDO);
    setHarga(DEFAULT_HARGA);
    setStok(DEFAULT_STOK);
    setPesanan([]);
    setFormHarga(DEFAULT_HARGA);
    setWaPenjual(DEFAULT_WA);
    setFormWa(DEFAULT_WA);
    setLokasi(DEFAULT_LOKASI);
    setFormLokasi(DEFAULT_LOKASI);
    showToast('Semua data berhasil direset.');
  }

  function pasangAplikasi() {
    if (!installEvt) return;
    installEvt.prompt();
    installEvt.userChoice.then(() => setInstallEvt(null));
  }

  function salinVoucher(kode) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(kode).catch(() => {});
    }
    showToast('Kode ' + kode + ' disalin!');
  }

  const produkTampil = Object.values(PRODUK).filter((p) =>
    p.nama.toLowerCase().includes(search.trim().toLowerCase())
  );

  const menuCepat = [
    { label: 'Beli Pertalite', ikon: <IconPump size={24} />, cls: 'qi-green', aksi: () => bukaSheet('pertalite') },
    { label: 'Beli Pertamax', ikon: <IconPump size={24} />, cls: 'qi-blue', aksi: () => bukaSheet('pertamax') },
    { label: 'Voucher', ikon: <IconGift size={24} />, cls: 'qi-orange', aksi: () => setModal('voucher') },
    { label: 'Promo', ikon: <IconTag size={24} />, cls: 'qi-red', aksi: () => setModal('promo') },
    { label: 'Lokasi Rumah BBM', ikon: <IconPin size={24} />, cls: 'qi-teal', aksi: () => window.open(lokasi.maps, '_blank') },
    { label: 'Bantuan', ikon: <IconHelp size={24} />, cls: 'qi-purple', aksi: () => setModal('bantuan') },
  ];

  return (
    <div className="app">
      {tab === 'beranda' && (
        <div className="tab-fade">
          {/* ===== Header hijau ===== */}
          <header className="header">
            <div className="header-blobs" aria-hidden="true">
              <span className="blob blob-1" />
              <span className="blob blob-2" />
            </div>
            <div className="header-top">
              <img src="/icon-192.png" alt="Logo Lek Supi" className="header-logo" />
              <div className="header-brand">
                Lek Supi
                <small>Jualan Pertalite &amp; Pertamax</small>
              </div>
              <div className="header-actions">
                <button
                  className="header-bell"
                  aria-label="Notifikasi"
                  onClick={() => showToast('Belum ada notifikasi baru.')}
                >
                  <IconBell size={20} color="#fff" />
                </button>
                <button
                  className="header-dots"
                  aria-label="Informasi"
                  aria-expanded={infoBuka}
                  onClick={() => setInfoBuka((v) => !v)}
                >
                  ⋮
                </button>
                {infoBuka && (
                  <>
                    <div className="info-overlay" onClick={() => setInfoBuka(false)} />
                    <div className="info-menu" role="dialog" aria-label="Informasi">
                      <h3>
                        Informasi
                        <button
                          className="info-close"
                          aria-label="Tutup informasi"
                          onClick={() => setInfoBuka(false)}
                        >
                          ✕
                        </button>
                      </h3>
                      <div className="info-app">Lek Supi</div>
                      <p>
                        Aplikasi jualan Pertalite &amp; Pertamax — pesan BBM, top up
                        saldo, dan lacak riwayat pesanan.
                      </p>
                      <div className="info-meta">
                        Versi 1.0
                        <br />
                        Dibuat oleh Nggu You (Bagus Alfiansyah)
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
            <p className="header-greet">{sapaan()}, Bos!</p>
            <h1 className="header-name">Mau isi BBM apa hari ini?</h1>
            <div className="header-loc">
              <IconPin size={15} color="#fff" />
              Purworejo, Jawa Tengah
            </div>
          </header>

          {/* ===== Kartu saldo ===== */}
          <div className="balance-card">
            <div className="balance-icon">
              <IconWallet size={24} color="#00AA13" />
            </div>
            <div>
              <div className="balance-label">Saldo Lek Supi</div>
              <div className="balance-amount">{formatIDR(saldo)}</div>
            </div>
            <button className="btn-topup" onClick={() => setModal('topup')}>
              Top Up
            </button>
          </div>

          {/* ===== Search ===== */}
          <div className="search-wrap">
            <IconSearch size={19} color="#757575" />
            <input
              type="text"
              placeholder="Cari Pertalite, Pertamax..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* ===== Banner install PWA ===== */}
          {installEvt && !installTutup && (
            <div className="install-banner">
              <img src="/icon-192.png" alt="Lek Supi" />
              <p>
                <b>Pasang Aplikasi Lek Supi</b>
                <br />
                Beli BBM lebih cepat dari layar utama.
              </p>
              <button className="btn-install" onClick={pasangAplikasi}>
                Pasang
              </button>
              <button
                className="install-close"
                aria-label="Tutup banner"
                onClick={() => setInstallTutup(true)}
              >
                ✕
              </button>
            </div>
          )}

          {/* ===== Carousel promo ===== */}
          <div className="carousel">
            <div
              className="carousel-track"
              style={{ transform: `translateX(-${slide * 100}%)` }}
            >
              {PROMO.map((p, i) => (
                <div
                  key={i}
                  className={`carousel-slide slide-${i}`}
                  onClick={() => {
                    setPromoAktif(i);
                    setModal('promo');
                  }}
                >
                  <span className="carousel-tag">{p.tag}</span>
                  <h2 className="carousel-title">{p.judul}</h2>
                  <p className="carousel-desc">{p.desc}</p>
                </div>
              ))}
            </div>
            <div className="carousel-dots">
              {PROMO.map((_, i) => (
                <button
                  key={i}
                  className={`carousel-dot${slide === i ? ' active' : ''}`}
                  aria-label={'Promo ' + (i + 1)}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
          </div>

          {/* ===== Menu cepat ===== */}
          <h2 className="section-title" style={{ animationDelay: '0.3s' }}>Menu Cepat</h2>
          <div className="quick-grid">
            {menuCepat.map((m, i) => (
              <button
                key={m.label}
                className="quick-item"
                style={{ animationDelay: `${i * 70}ms` }}
                onClick={m.aksi}
              >
                <span className={`quick-icon ${m.cls}`}>{m.ikon}</span>
                {m.label}
              </button>
            ))}
          </div>

          {/* ===== Produk ===== */}
          <h2 className="section-title" style={{ animationDelay: '0.42s' }}>Beli BBM</h2>
          {produkTampil.length === 0 ? (
            <div className="empty-search">
              Produk &quot;{search}&quot; tidak ditemukan.
              <br />
              Coba kata kunci lain, misal Pertalite.
            </div>
          ) : (
            <div className="product-list">
              {produkTampil.map((p, i) => {
                const persen = Math.min(100, Math.round((stok[p.id] / STOK_MAX) * 100));
                const rendah = persen < 20;
                return (
                  <div
                    key={p.id}
                    className={`product-card accent-${p.aksen}`}
                    style={{ animationDelay: `${0.3 + i * 0.1}s` }}
                  >
                    <div className="product-head">
                      <div className="product-pump">
                        <IconPump size={24} />
                      </div>
                      <div>
                        <div className="product-name">{p.nama}</div>
                        <div className="product-sub">{p.sub}</div>
                      </div>
                      <div className="product-price">
                        <b>{formatIDR(harga[p.id])}</b>
                        <span>per liter</span>
                      </div>
                    </div>
                    <div className="stock-row">
                      <span>Stok: {stok[p.id]} liter</span>
                      <div className="stock-bar">
                        <div
                          className={`stock-fill${rendah ? ' low' : ''}`}
                          style={{ width: persen + '%' }}
                        />
                      </div>
                      <span>{persen}%</span>
                    </div>
                    <button
                      className="btn-buy"
                      disabled={stok[p.id] < 1}
                      onClick={() => bukaSheet(p.id)}
                    >
                      {stok[p.id] < 1 ? 'Stok Habis' : 'Beli ' + p.nama}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <p className="price-note">
            Harga dapat berubah sewaktu-waktu.
          </p>
        </div>
      )}

      {tab === 'riwayat' && (
        <div className="tab-fade">
          <div className="page-head">
            <h1>Riwayat Pesanan</h1>
            <p>Semua pesanan BBM kamu tersimpan di sini.</p>
          </div>
          {pesanan.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <IconReceipt size={38} />
              </div>
              <b>Belum ada pesanan</b>
              <p>
                Kamu belum pernah memesan BBM.
                <br />
                Yuk, isi BBM pertama kamu di Beranda.
              </p>
            </div>
          ) : (
            <div className="history-list">
              {pesanan.map((o, i) => {
                const p = PRODUK[o.produk];
                return (
                  <div
                    key={o.kode}
                    className="history-card"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="history-top">
                      <span className="history-code">{o.kode}</span>
                      <span className="status-chip">{o.status}</span>
                    </div>
                    <div className="history-mid">
                      <div className={`history-pump ${p.aksen}`}>
                        <IconPump size={20} />
                      </div>
                      <div>
                        <b>{p.nama}</b>
                        <small>
                          {o.liter} liter × {formatIDR(o.hargaPerLiter)} ·{' '}
                          {labelBayar(o.bayar)}
                        </small>
                      </div>
                      <div className="history-total">{formatIDR(o.total)}</div>
                    </div>
                    <div className="history-date">{formatTanggal(o.tanggal)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'akun' && (
        <div className="tab-fade">
          <div className="page-head">
            <h1>Akun Saya</h1>
            <p>Kelola saldo, harga, dan stok toko kamu.</p>
          </div>

          <div className="profile-card">
            <img src="/icon-192.png" alt="Logo Lek Supi" />
            <div>
              <b>Lek Supi</b>
              <small>Pemilik Toko BBM · Purworejo</small>
            </div>
          </div>

          <div className="account-card">
            <h3>Saldo Saya</h3>
            <p className="hint">Saldo dipakai untuk pembayaran lewat Saldo Lek Supi.</p>
            <div className="saldo-row">
              <b>{formatIDR(saldo)}</b>
              <button className="btn-topup" onClick={() => setModal('topup')}>
                Top Up
              </button>
            </div>
          </div>

          <div className="account-card">
            <h3>Ubah Harga per Liter</h3>
            <p className="hint">Harga tersimpan di perangkat dan langsung dipakai di Beranda.</p>
            <div className="field-row">
              <div className="field">
                <label>Pertalite (Rp/liter)</label>
                <input
                  type="number"
                  min="1000"
                  value={formHarga.pertalite}
                  onChange={(e) =>
                    setFormHarga({ ...formHarga, pertalite: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Pertamax (Rp/liter)</label>
                <input
                  type="number"
                  min="1000"
                  value={formHarga.pertamax}
                  onChange={(e) =>
                    setFormHarga({ ...formHarga, pertamax: e.target.value })
                  }
                />
              </div>
            </div>
            <button className="btn-primary" onClick={simpanHarga}>
              Simpan Harga
            </button>
          </div>

          <div className="account-card">
            <h3>Nomor WhatsApp Penjual</h3>
            <p className="hint">Pesanan pelanggan akan diteruskan ke nomor ini via WhatsApp.</p>
            <div className="field">
              <label>Nomor WhatsApp (format 62)</label>
              <input
                type="tel"
                inputMode="numeric"
                value={formWa}
                onChange={(e) => setFormWa(e.target.value)}
              />
            </div>
            <button className="btn-primary" onClick={simpanWa}>
              Simpan Nomor WA
            </button>
          </div>

          <div className="account-card">
            <h3>Lokasi Rumah BBM</h3>
            <p className="hint">Pelanggan yang menekan menu Lokasi Rumah BBM akan diarahkan ke Google Maps.</p>
            <div className="field" style={{ marginBottom: 10 }}>
              <label>Alamat</label>
              <input
                type="text"
                value={formLokasi.alamat}
                onChange={(e) => setFormLokasi({ ...formLokasi, alamat: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Link Google Maps</label>
              <input
                type="url"
                inputMode="url"
                value={formLokasi.maps}
                onChange={(e) => setFormLokasi({ ...formLokasi, maps: e.target.value })}
              />
            </div>
            <button className="btn-primary" onClick={simpanLokasi}>
              Simpan Lokasi
            </button>
          </div>

          <div className="account-card">
            <h3>Tambah Stok</h3>
            <p className="hint">Tambah stok BBM yang tersedia di toko.</p>
            <div className="field-row">
              <div className="field">
                <label>Produk</label>
                <select
                  value={stokProduk}
                  onChange={(e) => setStokProduk(e.target.value)}
                  style={{
                    width: '100%',
                    border: '1.5px solid var(--line)',
                    borderRadius: 11,
                    padding: '10px 12px',
                    fontSize: 14,
                    outline: 'none',
                    background: '#fff',
                  }}
                >
                  <option value="pertalite">Pertalite</option>
                  <option value="pertamax">Pertamax</option>
                </select>
              </div>
              <div className="field">
                <label>Jumlah (liter)</label>
                <input
                  type="number"
                  min="1"
                  value={stokTambah}
                  onChange={(e) => setStokTambah(e.target.value)}
                />
              </div>
            </div>
            <button className="btn-primary blue" onClick={tambahStok}>
              Tambah Stok
            </button>
          </div>

          <div className="account-card">
            <h3>Tentang Aplikasi</h3>
            <div className="info-list">
              <div>
                <span>Nama aplikasi: </span>Lek Supi
              </div>
              <div>
                <span>Versi: </span>1.0.0
              </div>
              <div>
                <span>Produk: </span>Pertalite &amp; Pertamax
              </div>
              <div>
                <span>Harga: </span>dapat berubah sewaktu-waktu
              </div>
            </div>
            <button className="btn-danger" onClick={resetData}>
              Reset Semua Data
            </button>
          </div>
        </div>
      )}

      {/* ===== Bottom navigation ===== */}
      <nav className="bottom-nav">
        <button
          className={`nav-item${tab === 'beranda' ? ' active' : ''}`}
          onClick={() => setTab('beranda')}
        >
          <IconHome size={22} />
          Beranda
        </button>
        <button
          className={`nav-item${tab === 'riwayat' ? ' active' : ''}`}
          onClick={() => setTab('riwayat')}
        >
          <IconHistory size={22} />
          Riwayat
        </button>
        <button
          className={`nav-item${tab === 'akun' ? ' active' : ''}`}
          onClick={() => setTab('akun')}
        >
          <IconUser size={22} />
          Akun
        </button>
      </nav>

      {/* ===== Bottom sheet pemesanan ===== */}
      {sheetProduk && produkAktif && (
        <div className="sheet-overlay" onClick={tutupSheet}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            {sukses ? (
              <div className="success-wrap">
                <svg className="check-circle" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="46" />
                  <path d="M31 51l13 13 25-28" />
                </svg>
                <h3 className="success-title">Pesanan Berhasil!</h3>
                <p className="success-sub">
                  Terima kasih, pesanan kamu sudah kami terima.
                </p>
                <span className="order-code">{sukses.kode}</span>
                <div className="receipt">
                  <div className="receipt-row">
                    <span>Produk</span>
                    <b>{PRODUK[sukses.produk].nama}</b>
                  </div>
                  <div className="receipt-row">
                    <span>Jumlah</span>
                    <b>{sukses.liter} liter</b>
                  </div>
                  <div className="receipt-row">
                    <span>Harga per liter</span>
                    <b>{formatIDR(sukses.hargaPerLiter)}</b>
                  </div>
                  <div className="receipt-row">
                    <span>Pembayaran</span>
                    <b>{labelBayar(sukses.bayar)}</b>
                  </div>
                  <div className="receipt-row">
                    <span>Waktu</span>
                    <b>{formatTanggal(sukses.tanggal)}</b>
                  </div>
                  <div className="receipt-row total">
                    <span>Total bayar</span>
                    <b>{formatIDR(sukses.total)}</b>
                  </div>
                </div>
                <button
                  className="btn-confirm"
                  onClick={() => {
                    tutupSheet();
                    setTab('riwayat');
                  }}
                >
                  Lihat Riwayat
                </button>
                <button
                  className="btn-wa"
                  onClick={() => window.open(linkWA(sukses), '_blank')}
                >
                  Kirim via WhatsApp
                </button>
              </div>
            ) : (
              <>
                <div className="sheet-title">
                  Beli {produkAktif.nama}
                  <button className="sheet-close" aria-label="Tutup" onClick={tutupSheet}>
                    <IconClose size={17} color="#555" />
                  </button>
                </div>
                <div className="sheet-product">
                  <span className={`dot dot-${produkAktif.aksen}`} />
                  <b>{produkAktif.nama}</b>
                  <span>
                    {formatIDR(hargaAktif)}/liter · Stok {stokAktif} L
                  </span>
                </div>

                <div className="stepper">
                  <button
                    className="stepper-btn"
                    aria-label="Kurangi liter"
                    disabled={liter <= 1}
                    onClick={() => aturLiter(liter - 1)}
                  >
                    <IconMinus size={20} />
                  </button>
                  <div className="stepper-value">
                    <b>{liter}</b>
                    <span>liter</span>
                  </div>
                  <button
                    className="stepper-btn"
                    aria-label="Tambah liter"
                    disabled={liter >= literMaks}
                    onClick={() => aturLiter(liter + 1)}
                  >
                    <IconPlus size={20} />
                  </button>
                </div>

                <input
                  type="range"
                  className="liter-slider"
                  min="1"
                  max={literMaks}
                  step="1"
                  value={liter}
                  onChange={(e) => aturLiter(Number(e.target.value))}
                  aria-label="Pilih jumlah liter"
                />
                <div className="slider-labels">
                  <span>1 liter</span>
                  <span>Maks {literMaks} liter</span>
                </div>

                <div className="chip-row">
                  {[20000, 50000, 100000, 200000].map((n) => (
                    <button
                      key={n}
                      className={`chip${
                        Math.round(liter * hargaAktif) === n ? ' active' : ''
                      }`}
                      onClick={() => pilihChip(n)}
                    >
                      {formatIDR(n)}
                    </button>
                  ))}
                </div>

                <div className="total-box">
                  <span>Total harga</span>
                  <b>{formatIDR(totalHarga)}</b>
                </div>

                <p className="pay-title">Pilih Pembayaran</p>
                <div
                  className={`pay-option${bayar === 'saldo' ? ' active' : ''}${
                    saldo < totalHarga ? ' disabled' : ''
                  }`}
                  onClick={() => saldo >= totalHarga && setBayar('saldo')}
                >
                  <div className="pay-icon">
                    <IconWallet size={20} />
                  </div>
                  <div>
                    <b>Saldo Lek Supi</b>
                    <small>Saldo kamu: {formatIDR(saldo)}</small>
                  </div>
                  <span className="pay-radio" />
                </div>
                <div
                  className={`pay-option${bayar === 'tunai' ? ' active' : ''}`}
                  onClick={() => setBayar('tunai')}
                >
                  <div className="pay-icon">
                    <IconCash size={20} />
                  </div>
                  <div>
                    <b>Tunai</b>
                    <small>Bayar saat BBM diterima</small>
                  </div>
                  <span className="pay-radio" />
                </div>
                <div
                  className={`pay-option${bayar === 'qris' ? ' active' : ''}`}
                  onClick={() => setBayar('qris')}
                >
                  <div className="pay-icon">
                    <IconQr size={20} />
                  </div>
                  <div>
                    <b>QRIS</b>
                    <small>Scan kode QR saat konfirmasi</small>
                  </div>
                  <span className="pay-radio" />
                </div>

                <button
                  className="btn-confirm"
                  disabled={stokAktif < 1}
                  onClick={konfirmasiPesanan}
                >
                  Konfirmasi · {formatIDR(totalHarga)}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== Modal Top Up ===== */}
      {modal === 'topup' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">
              Top Up Saldo
              <button className="sheet-close" aria-label="Tutup" onClick={() => setModal(null)}>
                <IconClose size={17} color="#555" />
              </button>
            </div>
            <div className="chip-row">
              {[50000, 100000, 200000, 500000].map((n) => (
                <button
                  key={n}
                  className={`chip${topupNominal === n && !topupCustom ? ' active' : ''}`}
                  onClick={() => {
                    setTopupNominal(n);
                    setTopupCustom('');
                  }}
                >
                  {formatIDR(n)}
                </button>
              ))}
            </div>
            <div className="field" style={{ marginTop: 12 }}>
              <label>Atau nominal lain (Rp)</label>
              <input
                type="number"
                min="10000"
                placeholder="Contoh: 75000"
                value={topupCustom}
                onChange={(e) => setTopupCustom(e.target.value)}
              />
            </div>
            <button className="btn-primary" onClick={konfirmasiTopup}>
              Top Up{' '}
              {formatIDR(topupCustom ? Number(topupCustom) || 0 : topupNominal)}
            </button>
          </div>
        </div>
      )}

      {/* ===== Modal Voucher ===== */}
      {modal === 'voucher' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">
              Voucher Saya
              <button className="sheet-close" aria-label="Tutup" onClick={() => setModal(null)}>
                <IconClose size={17} color="#555" />
              </button>
            </div>
            {VOUCHER.map((v) => (
              <div key={v.kode} className="voucher-item">
                <div>
                  <b>{v.kode}</b>
                  <small>{v.desc}</small>
                </div>
                <button className="btn-copy" onClick={() => salinVoucher(v.kode)}>
                  Salin
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== Modal Promo ===== */}
      {modal === 'promo' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">
              Promo
              <button className="sheet-close" aria-label="Tutup" onClick={() => setModal(null)}>
                <IconClose size={17} color="#555" />
              </button>
            </div>
            {PROMO.map((p, i) => (
              <div
                key={i}
                className={`carousel-slide slide-${i}`}
                style={{
                  borderRadius: 14,
                  marginBottom: 10,
                  cursor: 'default',
                  border: promoAktif === i ? '2px solid #fff' : 'none',
                  boxShadow: '0 0 0 2px rgba(0,0,0,0.06)',
                }}
              >
                <span className="carousel-tag">{p.tag}</span>
                <h2 className="carousel-title">{p.judul}</h2>
                <p className="carousel-desc">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== Modal Bantuan ===== */}
      {modal === 'bantuan' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">
              Bantuan
              <button className="sheet-close" aria-label="Tutup" onClick={() => setModal(null)}>
                <IconClose size={17} color="#555" />
              </button>
            </div>
            {FAQ.map((f) => (
              <div key={f.q} className="faq-item">
                <b>{f.q}</b>
                <p>{f.a}</p>
              </div>
            ))}
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 14 }}>
              Butuh bantuan lain? Hubungi kami di toko Lek Supi, Jl. Merdeka No. 12,
              Purworejo.
            </p>
          </div>
        </div>
      )}

      {/* ===== Toast ===== */}
      {toast && <div key={toast.id} className="toast">{toast.pesan}</div>}
    </div>
  );
}
