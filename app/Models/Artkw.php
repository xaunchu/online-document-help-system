<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Artkw extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 11,
    table = 'artkws',
    tablename = '文章关键词表';
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
  public function creators()
  {
    return $this->belongsTo('App\Models\User', 'createuuid', 'uuid');
  }
}
