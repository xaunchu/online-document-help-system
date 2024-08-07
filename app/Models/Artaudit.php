<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Artaudit extends Model
{
    use HasFactory;


    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $fillable = [
        'status',
        'content',
        'point',
        'creatoruuid',
    ];

    public function creator()
    {
        return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
    }
    public function articles()
    {
        return $this->belongsTo("App\Models\Article", "artid", "id");
    }
}
