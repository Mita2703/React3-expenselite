import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Alamat API gateway ke Laravel kamu
const API_URL = 'http://127.0.0.1:8000/api/transactions';

function App() {
  // State utama diisi array kosong karena data asli akan diambil dari database MySQL lewat Laravel
  const [transactions, setTransactions] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('income');

  // 1. FUNGSI AMBIL DATA (GET) DARI LARAVEL
  const fetchTransactions = async () => {
    try {
      const response = await axios.get(API_URL);
      // Memastikan struktur data dari API sukses dimuat
      if (response.data && response.data.data) {
        setTransactions(response.data.data);
      } else {
        setTransactions(response.data);
      }
    } catch (error) {
      console.error('Gagal mengambil data dari API Laravel:', error);
    }
  };

  // Menjalankan fungsi fetch saat pertama kali aplikasi di-refresh
  useEffect(() => {
    fetchTransactions();
  }, []);

  // 2. FUNGSI TAMBAH DATA (POST) KE DATABASE LARAVEL
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !amount) return alert('Semua data harus diisi!');

    try {
      const response = await axios.post(API_URL, {
        title: title,
        amount: parseInt(amount), // Mengubah text input menjadi angka integer murni
        type: type,
      });

      // Jika Laravel sukses menyimpan, ambil data terbaru dari database lalu bersihkan input form
      if (response.status === 201 || response.data.success) {
        fetchTransactions();
        setTitle('');
        setAmount('');
      }
    } catch (error) {
      console.error('Gagal menyimpan transaksi ke database:', error);
      alert('Gagal menyimpan ke database! Periksa koneksi backend.');
    }
  };

  // 3. FUNGSI HAPUS DATA (DELETE) DARI DATABASE LARAVEL
  const handleDelete = async (id) => {
    if (confirm('Yakin ingin menghapus catatan ini secara permanen dari database?')) {
      try {
        const response = await axios.delete(`${API_URL}/${id}`);
        if (response.status === 200 || response.data.success) {
          fetchTransactions(); // Segarkan tampilan
        }
      } catch (error) {
        console.error('Gagal menghapus data di database:', error);
      }
    }
  };

  // HITUNG OTOMATIS BERDASARKAN REAL-DATA API
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + parseInt(item.amount || 0), 0);

  const totalExpense = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + parseInt(item.amount || 0), 0);

  const totalSaldo = totalIncome - totalExpense;

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      {/* Header App */}
      <nav className="bg-white shadow-sm py-4 px-6 mb-8">
        <h1 className="text-xl font-bold text-emerald-600">💸 ExpenseLite (Fullstack Connected)</h1>
      </nav>

      <div className="max-w-4xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* KOLOM KIRI: Card Saldo & Form Input */}
        <div className="md:col-span-1 space-y-6">

          {/* Card Total Saldo */}
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-md">
            <p className="text-sm opacity-80 font-medium">Sisa Saldo Kamu</p>
            <h2 className="text-2xl font-bold mt-1">
              Rp {totalSaldo.toLocaleString('id-ID')}
            </h2>
            <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="opacity-80">Pemasukan</p>
                <p className="font-semibold text-emerald-100">+{totalIncome.toLocaleString('id-ID')}</p>
              </div>
              <div>
                <p className="opacity-80">Pengeluaran</p>
                <p className="font-semibold text-rose-200">-{totalExpense.toLocaleString('id-ID')}</p>
              </div>
            </div>
          </div>

          {/* Form Tambah Transaksi */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-semibold mb-4 text-slate-700">Tambah Catatan</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500">Judul Catatan</label>
                <input
                  type="text"
                  placeholder="Contoh: Beli Boba"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500">Nominal (Rp) - Ketik Tanpa Titik</label>
                <input
                  type="number"
                  placeholder="Contoh: 15000"
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500">Jenis Transaksi</label>
                <select
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="income">🟢 Pemasukan</option>
                  <option value="expense">🔴 Pengeluaran</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 rounded-xl text-sm transition shadow-sm"
              >
                Simpan Transaksi
              </button>
            </form>
          </div>
        </div>

        {/* KOLOM KANAN: Riwayat Transaksi Database */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
          <h3 className="font-semibold mb-4 text-slate-700">Riwayat Transaksi (Database MySQL)</h3>

          {transactions.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Belum ada catatan transaksi di database.</p>
          ) : (
            <div className="space-y-3">
              {transactions.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl transition border border-slate-100"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{item.title}</p>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${item.type === 'income'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                        }`}
                    >
                      {item.type === 'income' ? 'Masuk' : 'Keluar'}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <p
                      className={`text-sm font-bold ${item.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                    >
                      {item.type === 'income' ? '+' : '-'} Rp {parseInt(item.amount).toLocaleString('id-ID')}
                    </p>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-slate-400 hover:text-rose-500 transition text-sm font-medium"
                      title="Hapus permanen dari database"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;