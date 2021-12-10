<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as AuthUser;
class User extends AuthUser
{
    use HasFactory;
    public function users(){
        return User::where('uuid',$this->uuid)
        ->get();
    }
}
