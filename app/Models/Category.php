<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Category extends Model
{
    use HasFactory;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $dateFormat = "U";
    public function tag(){
        return $this->hasOne('App\Models\Tag','id','tagid');
    }
    public function admin(){
        return $this->hasOne('App\Models\User','id','adminuid');
    }
}
