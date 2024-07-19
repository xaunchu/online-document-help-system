<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20240205
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tagclientsystem extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = 'tagclientsystems';
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_XAUTH,
    tableid = 5,
    tablename = '单位子系统表';
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
  public function admin()
  {
    return $this->hasOne('App\Models\User', 'id', 'adminuid');
  }
  public function tag()
  {
    return $this->hasOne('App\Models\Tag', 'id', 'tagid');
  }
}
