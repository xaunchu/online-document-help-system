<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasFactory;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $dateFormat = "U";
    public function org(){
        return  $this->hasOne('App\Models\Category', 'id', 'orgid');
    }

    public function admin()
    {
        return $this->hasOne('App\Models\User','id','adminuid');
    }
}
