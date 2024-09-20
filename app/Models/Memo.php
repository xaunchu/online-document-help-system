<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Memo extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 4,
    table = 'memos',
    tablename = '便签表';

  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }

  public function creators()
  {
    return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
  }
}
