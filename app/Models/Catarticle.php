<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Catarticle extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    table = 'catarticles',
    tableid = 5,
    tablename = '文章类别表';
  protected $fillable = [
    'categoryid',
    'articleid',
    'rank'
  ];
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
}
