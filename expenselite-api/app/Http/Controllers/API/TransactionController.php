<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    // Pastikan fungsi index() ini tertulis dengan benar di dalam class
    public function index()
    {
        $transactions = Transaction::latest()->get();
        
        return response()->json([
            'success' => true,
            'message' => 'Daftar semua transaksi',
            'data'    => $transactions
        ], 200);
    }

    public function store(Request $request)
    {
        $transaction = Transaction::create([
            'user_id' => null, // Kita set null karena tidak mengikat ke user mana pun
            'title'   => $request->title,
            'amount'  => $request->amount,
            'type'    => $request->type,
        ]);
    }
    public function destroy($id)
    {
        $transaction = Transaction::find($id);

        if (!$transaction) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak ditemukan!'
            ], 404);
        }

        $transaction->delete();

        return response()->json([
            'success' => true,
            'message' => 'Transaksi berhasil dihapus!'
        ], 200);
    }
} // Tanda kurung penutup class harus ada di paling bawah