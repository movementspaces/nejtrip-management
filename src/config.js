import {
  BarChart3,
  Bell,
  Calendar,
  ChartLine,
  ClipboardCheck,
  CreditCard,
  FileText,
  MapPin,
  PieChart,
  Ticket,
  Truck,
  UserCheck,
  Users,
  DollarSign,
  TrendingUp
} from 'lucide-react';

export function field(name, label, type = 'text', required = false, selectOptions = []) {
  return { name, label, type, required, selectOptions };
}

export function relation(name, label, target) {
  return { name, label, type: 'relation', target };
}

export const tables = [
  {
    key: 'dashboard',
    label: 'Dasbor Utama',
    title: 'Ringkasan Operasional',
    description: 'Lihat metrik real-time, arus kas, dan ringkasan setiap modul sebelum masuk ke data detail.',
    columns: []
  },
  {
    key: 'users',
    label: 'Kelola User',
    title: 'Manajemen User & Role',
    description: 'Kelola user account, assign role, dan atur permissions.',
    columns: [
      field('email', 'Email', 'email', true),
      field('role', 'Role', 'select', true, ['owner', 'admin']),
      field('last_sign_in_at', 'Terakhir Login', 'datetime'),
    ]
  },
  {
    key: 'trips',
    label: 'Trip',
    title: 'Manajemen Trip',
    description: 'Kelola paket perjalanan, kuota, tanggal, dan ringkasan omset, biaya, serta profit per trip.',
    columns: [
      field('trip_code', 'Kode Trip', 'text', false),
      field('trip_name', 'Nama Trip', 'text', true),
      field('trip_type', 'Jenis Trip', 'select', true, ['Open Trip', 'Via Pelni', 'Via Fastboat']),
      field('trip_category', 'Kategori Trip', 'select', true, ['Open Trip', 'Private Trip']),
      field('start_date', 'Mulai', 'date'),
      field('end_date', 'Selesai', 'date'),
      field('duration', 'Durasi', 'text'),
      field('meeting_point', 'Start Point', 'text'),
      field('status', 'Status', 'select', false, ['Perencanaan', 'Terkonfirmasi', 'Dalam Perjalanan', 'Selesai', 'Batal']),
      field('quota', 'Kuota Peserta', 'number'),
      field('transport_included', 'Termasuk Transport', 'boolean'),
      field('color_tag', 'Warna Tag', 'select', false, ['Biru', 'Orange', 'Hijau', 'Merah', 'Ungu', 'Pink', 'Kuning', 'Abu']),
      field('wa_group_link', 'Link Grup WA', 'url')
    ]
  },
  {
    key: 'participants',
    label: 'Reservasi',
    title: 'Manajemen Peserta',
    description: 'Rekam peserta, no KTP, kontak, status pembayaran dan proses komunikasi WA per peserta.',
    columns: [
      field('booking_ref', 'Kode Booking', 'text'),
      relation('trip_id', 'Trip', 'trips'),
      field('full_name', 'Nama Lengkap', 'text', true),
      field('id_number', 'No. KTP', 'text'),
      field('phone', 'Telepon'),
      field('email', 'Email', 'email'),
      field('package_price', 'Harga Paket', 'currency'),
      field('participant_status', 'Status Peserta', 'select', false, ['Isi formulir', 'DP', 'Lunas', 'Menunggu Refund', 'Batal', 'Batal & Refunded']),
      field('group_name', 'Nama Group', 'text'),
      field('city', 'Kota'),
      field('medical_history', 'Riwayat Penyakit', 'text'),
      field('jenis_kelamin', 'Jenis Kelamin', 'select', false, ['Laki-laki', 'Perempuan']),
      field('alergi_makanan', 'Alergi Makanan', 'text'),
      field('fins_size', 'Nomer Fins', 'text'),
      field('departure_flight', 'Keberangkatan Peserta', 'text'),
      field('return_flight', 'Kepulangan (Request / Add-On)', 'text'),
      field('instagram', 'Instagram', 'text'),
      field('meeting_point', 'Start Point', 'select', false, ['Jakarta', 'Surabaya', 'Makassar', 'Bau-Bau', 'Bitung', 'Ternate', 'Bacan', 'Sanana', 'Namlea', 'Ambon', 'Banda', 'Banda Neira']),
      field('booking_source', 'Sumber', 'select', false, ['admin', 'public_form']),
      field('payment_preference', 'Niat Bayar', 'select', false, ['DP', 'Lunas']),
      field('dp_amount', 'Nominal DP', 'currency'),
      field('refund_bank', 'Bank Refund', 'text'),
      field('refund_account', 'Rek Refund', 'text'),
      field('refund_name', 'Nama Refund', 'text'),
      field('additional_charges', 'Biaya Tambahan', 'text'),
      { name: 'addons_total', label: 'Harga Add Ons', type: 'currency', computed: true },
      { name: 'total_price', label: 'Total Harga', type: 'currency', computed: true },
      field('payment_deadline', 'Deadline Bayar', 'date'),
      field('wa_group_joined', 'Masuk Grup WA', 'boolean')
    ]
  },
  {
    key: 'itineraries',
    label: 'Itinerary',
    title: 'Rencana Itinerary',
    description: 'Atur rencana aktivitas harian dengan konteks trip dan tindak lanjut komunikasi sesuai lokasi.',
    columns: [
      relation('trip_id', 'Trip', 'trips'),
      field('notes', 'Deskripsi Itinerary', 'text')
    ]
  },
  {
    key: 'expenses',
    label: 'Pengeluaran',
    title: 'Pengeluaran Trip & Operasional',
    description: 'Input manual semua pengeluaran per trip. Termasuk biaya internal dan barang luar open trip.',
    columns: [
      relation('trip_id', 'Trip', 'trips'),
      relation('vendor_id', 'Vendor', 'vendors'),
      field('expense_category', 'Kategori', 'text'),
      field('amount', 'Jumlah', 'currency'),
      field('expense_date', 'Tanggal Biaya', 'date'),
      field('notes', 'Catatan', 'text'),
      // field('external_item', 'Barang Non-Trip', 'boolean'),
      // field('receipt_url', 'Bukti / Lokasi Simpan', 'url')
    ]
  },
  {
    key: 'profit_distributions',
    label: 'Arus Kas & Profit',
    title: 'Arus Kas, Gaji Tim & Laporan Kuartal',
    description: 'Kelola arus kas per trip, gaji tim per trip, pembagian laba, dan laporan kuartal.',
    columns: [
      relation('trip_id', 'Trip', 'trips'),
      field('total_income', 'Total Pendapatan', 'currency'),
      field('total_expense', 'Total Pengeluaran', 'currency'),
      field('net_profit', 'Laba Bersih', 'currency'),
      field('emergency_fund', 'Dana Darurat (10%)', 'currency'),
      field('company_cash', 'Kas Perusahaan (40%)', 'currency'),
      field('team_bonus', 'Bonus Tim (20%)', 'currency'),
      field('owner1_share', 'Owner 1 (15%)', 'currency'),
      field('owner2_share', 'Owner 2 (15%)', 'currency')
    ]
  },
  {
    key: 'inventories',
    label: 'Inventory',
    title: 'Manajemen Inventory',
    description: 'Rekam inventaris, harga, PIC, dan status balik modal.',
    columns: [
      field('item_name', 'Nama Item', 'text', true),
      field('unit_price', 'Harga', 'currency'),
      relation('employee_id', 'PIC', 'employees'),
      field('category', 'Kategori', 'select', true, ['Aset Snorkeling', 'Aset Dokumentasi']),
      field('unit_quantity', 'Jumlah Unit', 'number', true),
      field('returned_to_profit', 'Balik Modal', 'boolean')
    ]
  },
  {
    key: 'payments',
    label: 'Pembayaran',
    title: 'Catatan Pembayaran',
    description: 'Catat status pembayaran DP / lunas peserta dengan bukti dan riwayat WA.',
    columns: [
      relation('participant_id', 'Peserta', 'participants'),
      field('payment_type', 'Tipe Bayar'),
      field('amount', 'Jumlah', 'currency'),
      field('payment_method', 'Metode'),
      field('payment_date', 'Tanggal Bayar', 'date'),
      field('proof_url', 'URL Bukti', 'url')
    ]
  },
  {
    key: 'follow_ups',
    label: 'Tindak Lanjut',
    title: 'Tindak Lanjut WA',
    description: 'Siapkan pengingat pembayaran, follow up WA grup, dan status komunikasi peserta.',
    columns: [
      relation('participant_id', 'Peserta', 'participants'),
      field('reminder_type', 'Jenis Pengingat'),
      field('reminder_date', 'Tanggal Pengingat', 'date'),
      field('sent_at', 'Terkirim Pada', 'datetime'),
      field('status', 'Status'),
      field('wa_link', 'Link WhatsApp', 'url')
    ]
  },
  {
    key: 'employees',
    label: 'Tim',
    title: 'Data Tim',
    description: 'Rekam tim, bonus, dan PIC untuk trip.',
    columns: [
      field('full_name', 'Nama Lengkap', 'text', true),
      field('position', 'Posisi'),
      field('id_number', 'No. KTP', 'text'),
      field('phone', 'Telepon'),
      field('email', 'Email', 'email'),
      field('salary_amount', 'Gaji Pokok', 'currency'),
      field('bank_name', 'Bank'),
      field('bank_account_number', 'No. Rekening'),
      field('bank_account_name', 'Nama Rekening')
    ]
  },
  {
    key: 'vendors',
    label: 'Vendor',
    title: 'Data Vendor',
    description: 'Mitra transport, hotel, konsumsi, dokumentasi, dan kebutuhan operasional.',
    columns: [
      field('vendor_name', 'Nama Vendor', 'text', true),
      field('vendor_type', 'Tipe Vendor'),
      field('price', 'Harga', 'currency'),
      field('contact_person', 'PIC'),
      field('phone', 'Telepon')
    ]
  },
  {
    key: 'trip_transports',
    label: 'Transport Trip',
    title: 'Transport Trip',
    description: 'Transportasi per trip beserta vendor, provider, dan rute.',
    columns: [
      relation('trip_id', 'Trip', 'trips'),
      relation('vendor_id', 'Vendor', 'vendors'),
      field('transport_type', 'Tipe Transport'),
      field('provider', 'Provider'),
      field('route', 'Rute'),
      field('included', 'Termasuk Paket', 'boolean')
    ]
  },
  {
    key: 'participant_transports',
    label: 'Tiket',
    title: 'Tiket Peserta',
    description: 'Tiket transport peserta, nomor tiket, file, dan status.',
    columns: [
      relation('participant_id', 'Peserta', 'participants'),
      relation('trip_transport_id', 'Transport Trip', 'trip_transports'),
      field('ticket_number', 'Nomor Tiket'),
      field('ticket_file', 'File Tiket', 'url'),
      field('ticket_status', 'Status Tiket')
    ]
  },
  {
    key: 'trip_crews',
    label: 'Kru Trip',
    title: 'Penugasan Kru Trip',
    description: 'Penugasan kru atau tour leader untuk setiap trip.',
    columns: [
      relation('trip_id', 'Trip', 'trips'),
      relation('employee_id', 'Tim', 'employees'),
      field('role', 'Peran'),
      field('fee', 'Fee', 'currency')
    ]
  },
  {
    key: 'evaluations',
    label: 'Evaluasi',
    title: 'Evaluasi Trip',
    description: 'Kritik dan saran dari peserta untuk setiap trip.',
    columns: [
      relation('trip_id', 'Trip', 'trips'),
      field('notes', 'Kritik & Saran', 'text')
    ]
  },
  {
    key: 'employee_earnings',
    label: 'Penghasilan Tim',
    title: 'Tracking Penghasilan Tim',
    description: 'Catat gaji, bonus, kasbon, dan slip penghasilan tim per bulan.',
    columns: [
      relation('employee_id', 'Tim', 'employees'),
      field('period_month', 'Periode (YYYY-MM)', 'text', true),
      field('salary_amount', 'Gaji Pokok', 'currency'),
      field('bonus_amount', 'Bonus', 'currency'),
      field('loan_amount', 'Kasbon/Pinjaman', 'currency'),
      field('deduction_amount', 'Potongan', 'currency'),
      { name: 'total_earnings', label: 'Total Bersih', type: 'currency', computed: true },
      field('paid_status', 'Status', 'select', false, ['Belum Lunas', 'Lunas']),
      field('payment_date', 'Tanggal Bayar', 'date'),
      field('notes', 'Catatan', 'text')
    ]
  }
];

export const labelFields = {
  trips: ['trip_code', 'trip_name'],
  participants: ['full_name', 'phone'],
  vendors: ['vendor_name', 'vendor_type'],
  employees: ['full_name', 'position'],
  trip_transports: ['transport_type', 'route'],
  itineraries: ['trip_id', 'notes'],
  evaluations: ['trip_id', 'notes']
};

export const navIconMap = {
  dashboard: PieChart,
  users: UserCheck,
  trips: ChartLine,
  participants: Users,
  itineraries: Calendar,
  expenses: FileText,
  profit_distributions: DollarSign,
  inventories: Truck,
  payments: CreditCard,
  follow_ups: Bell,
  employees: UserCheck,
  employee_earnings: DollarSign,
  vendors: MapPin,
  trip_transports: TrendingUp,
  participant_transports: Ticket,
  trip_crews: BarChart3,
  evaluations: ClipboardCheck
};

export const navSections = [
  {
    title: 'Admin',
    keys: ['dashboard', 'users']
  },
  {
    title: 'Operasional',
    keys: ['trips', 'participants', 'itineraries']
  },
  {
    title: 'Keuangan & Aset',
    keys: ['expenses', 'profit_distributions', 'inventories']
  },
  {
    title: 'Data Master',
    keys: ['vendors', 'employees', 'employee_earnings', 'evaluations']
  }
];

export const money = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0
});
