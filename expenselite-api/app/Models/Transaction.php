<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    // Menghapus batasan fillable, artinya semua data dari React boleh langsung masuk ke database
    protected $guarded = []; 
}