<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Artaudit extends Model
{

  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 16, 
    table = 'artaudits', 
    tablename = '文章审核表'; 

  static function fulltableid(): string
  {
  return sprintf('%02d%02d', self::appid, self::tableid);
  }
  const statuses = [
    'editing' => '编辑中',
    'applied' => '待审核',
    'rejected' => '被拒绝',
    'reediting' => '再编辑',
    'confirmed' => '已通过',
  ];
  public function creators()
  {
    return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
  }
  public function article()
  {
    return $this->hasOne('App\Models\Article', 'id', 'articleid');
  }

  public function articles()
  {
    return $this->belongsTo("App\Models\Article", "articleid", "id");
  }
}
