<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attachment extends Model
{
    use HasFactory;
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    public function filename()
    {
        return sprintf(
            '%d_%s.%s',
            $this->id,
            md5(md5($this->createtime) . md5($this->salt)),
            $this->ext
        );
    }
    public function article()
    {
        return $this->hasOne('App\Models\Article', 'id', 'articleid');
    }
}
