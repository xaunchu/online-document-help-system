<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Catkw extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = 'articles';
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 6,
    table = 'catkws',
    tablename = '类别关键字表';

  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
}
