'use strict';

const HARD = {
  d1Url: 'https://aiza6.aizaciruji0.workers.dev',
  gasUrl: 'https://script.google.com/macros/s/AKfycbwC-Y1x4hGeBHWgBmrRZ15749veAwoJDEFAuqjlq3d0RTbtbdTV_mp7Z5MyRiusVBoL/exec',
  store: {
    name: 'TB. AIZA CIRUJI',
    sub: 'Jl. Raya Saketi-Bayah',
    phone: '08787 117 6447',
    bank: 'BRI 0166 0113 7004 507',
    footer: 'Terima kasih'
  },
  defUsers: [
    ['admin', 'admin', 'admin']
  ],
  defRoles: [
    ['admin', '07:00', '21:00', '-', '-', '-', '-']
  ],
  defTemas: [
    ['singularity', '#09090b', '#fafafa', '#d4af37', 'dark', 'ya'],
    ['void', '#000000', '#e4e4e7', '#27272a', 'dark', ''],
    ['dark', '#111827', '#f3f4f6', '#374151', 'dark', ''],
    ['light', '#ffffff', '#111827', '#d1d5db', 'light', ''],
    ['profesional', '#0f172a', '#f8fafc', '#38bdf8', 'dark', '']
  ],
  shs: [
    'penjualan', 'produk_jual', 'produk', 'pembelian', 'produk_beli',
    'kas', 'kontak', 'cicil', 'ecer', 'users', 'roles', 'cms',
    'absen', 'printer', 'toko', 'tema', 'skema'
  ],
  cols: {
    penjualan: ['idpenjualan', 'user', 'date', 'bayar', 'metode', 'catatan', 'diskon', 'idkontak', 'koordinat', 'foto', 'status'],
    produk_jual: ['idprodukjual', 'idpenjualan', 'idproduk', 'namaproduk', 'hargabeli', 'hargajual', 'qty', 'diskon', 'catatan'],
    produk: ['idproduk', 'subkategori', 'kategori', 'namaproduk', 'hargabeli', 'hargajual', 'stok', 'foto'],
    pembelian: ['idpembelian', 'user', 'date', 'bayar', 'metode', 'catatan', 'idkontak', 'koordinat', 'foto', 'status'],
    produk_beli: ['idprodukbeli', 'idpembelian', 'idproduk', 'namaproduk', 'hargabeli', 'hargajual', 'qty'],
    kas: ['idkas', 'user', 'date', 'kategori', 'metode', 'masuk', 'keluar', 'uraian', 'foto'],
    kontak: ['idkontak', 'user', 'kategori', 'nama', 'alamat', 'hp', 'koordinat', 'foto'],
    cicil: ['idcicil', 'idpenjualan', 'user', 'date', 'jumlah', 'metode', 'catatan', 'idkontak'],
    ecer: ['idecer', 'date', 'user', 'idproduk', 'namaproduk', 'hargabeli', 'hargajual', 'qty', 'diskon', 'catatan'],
    users: ['user', 'password', 'role'],
    roles: ['role', 'jammasuk', 'jampulang', 'koordinat', 'alamat', 'validasi', 'hide'],
    cms: ['idcms', 'date', 'user', 'judul', 'kategori', 'foto', 'file', 'status', 'konten'],
    absen: ['idabsen', 'user', 'date', 'tipe', 'jammasuk', 'jampulang', 'catatan'],
    printer: ['idprinter', 'nama', 'role', 'aktif'],
    toko: ['id', 'name', 'sub', 'phone', 'bank', 'footer'],
    tema: ['idtema', 'bg', 'fg', 'bd', 'scheme', 'aktif'],
    skema: ['sheet', 'cols', 'vis', 'form', 'datalist', 'type']
  },
  vis: {
    penjualan: ['date', 'idkontak', 'metode', 'status', 'user'],
    produk_jual: ['namaproduk', 'qty', 'hargajual'],
    produk: ['namaproduk', 'stok', 'hargajual'],
    pembelian: ['date', 'idkontak', 'metode', 'status', 'user'],
    produk_beli: ['namaproduk', 'qty', 'hargabeli'],
    kas: ['date', 'kategori', 'metode', 'uraian', 'masuk', 'keluar'],
    kontak: ['nama', 'hp', 'kategori'],
    cicil: ['date', 'idpenjualan', 'jumlah', 'metode'],
    ecer: ['date', 'namaproduk', 'qty'],
    users: ['user', 'role'],
    roles: ['role', 'jammasuk', 'jampulang', 'koordinat', 'alamat', 'validasi', 'hide'],
    cms: ['judul', 'kategori', 'status'],
    absen: ['date', 'user', 'tipe', 'jammasuk', 'jampulang'],
    printer: ['nama', 'role', 'aktif'],
    toko: ['id', 'name', 'phone'],
    tema: ['idtema', 'bg', 'fg', 'aktif'],
    skema: ['sheet', 'cols', 'vis', 'datalist', 'type']
  },
  dl: {
    penjualan: ['idkontak', 'bayar', 'metode'],
    pembelian: ['idkontak', 'bayar', 'metode'],
    produk_jual: ['idproduk', 'namaproduk'],
    produk_beli: ['idproduk', 'namaproduk'],
    ecer: ['idproduk', 'namaproduk'],
    cicil: ['idpenjualan', 'idkontak', 'metode'],
    kas: ['kategori', 'metode'],
    produk: ['kategori', 'subkategori'],
    kontak: ['kategori'],
    absen: ['tipe'],
    printer: ['role', 'aktif'],
    tema: ['scheme', 'aktif']
  },
  tp: {
    penjualan: { date: 'date', bayar: 'number', diskon: 'number', catatan: 'textarea' },
    produk_jual: { hargabeli: 'number', hargajual: 'number', qty: 'number', diskon: 'number', catatan: 'textarea' },
    produk: { hargabeli: 'number', hargajual: 'number', stok: 'number' },
    pembelian: { date: 'date', bayar: 'number', catatan: 'textarea' },
    produk_beli: { hargabeli: 'number', hargajual: 'number', qty: 'number' },
    kas: { date: 'date', masuk: 'number', keluar: 'number', uraian: 'textarea' },
    kontak: { alamat: 'textarea', hp: 'tel' },
    cicil: { date: 'date', jumlah: 'number', catatan: 'textarea' },
    ecer: { date: 'date', hargabeli: 'number', hargajual: 'number', qty: 'number', diskon: 'number', catatan: 'textarea' },
    users: { password: 'password' },
    roles: { hide: 'textarea', validasi: 'textarea', jammasuk: 'time', jampulang: 'time', alamat: 'textarea' },
    cms: { date: 'date', konten: 'textarea' },
    absen: { date: 'date', jammasuk: 'time', jampulang: 'time', catatan: 'textarea' },
    tema: { bg: 'color', fg: 'color', bd: 'color' }
  },
  // Data demo awal yang otomatis dimuat jika database lokal masih kosong
  demoData: {
    toko: [
      ['1', 'TB. AIZA CIRUJI', 'Jl. Raya Saketi-Bayah', '08787 117 6447', 'BRI 0166 0113 7004 507', 'Terima kasih']
    ],
    produk: [
      ['PRD001', 'Semen', 'Material Bangunan', 'Semen Tiga Roda 50kg', '58000', '65000', '120', ''],
      ['PRD002', 'Cat Tembok', 'Cat & Pelapis', 'Cat Dulux Catylac Putih 5kg', '125000', '145000', '35', ''],
      ['PRD003', 'Besi Beton', 'Besi & Baja', 'Besi Beton Polos 10mm SNI', '62000', '72000', '80', ''],
      ['PRD004', 'Pipa PVC', 'Sanitasi & Pipa', 'Pipa Rucika AW 1/2 inch', '22000', '28000', '60', ''],
      ['PRD005', 'Perkakas', 'Alat Tukang', 'Palu Kambing Gagang Fiber', '32000', '45000', '18', '']
    ],
    kontak: [
      ['KTK001', 'admin', 'pelanggan', 'Bpk. H. Ahmad', 'Kp. Ciruji RT 02/01', '6281234567890', '', ''],
      ['KTK002', 'admin', 'supplier', 'PT. Sinar Material Jaya', 'Serang, Banten', '6285711223344', '', '']
    ],
    kas: [
      ['KAS001', 'admin', new Date().toISOString().slice(0, 10), 'Modal Awal', 'tunai', '5000000', '0', 'Saldo awal kas laci', '']
    ],
    cms: [
      ['CMS001', new Date().toISOString().slice(0, 10), 'admin', 'Selamat Datang di TB. AIZA CIRUJI', 'info', '', '', 'publish', 'Menyediakan berbagai kebutuhan material bangunan lengkap dengan harga bersaing.']
    ]
  }
};