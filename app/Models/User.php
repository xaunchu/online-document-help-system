<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240826
 * @version 20231213
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
  use HasFactory, Notifiable;

  /**
   * The attributes that are mass assignable.
   *
   * @var array<int, string>
   */
  protected $fillable = [];

  /**
   * The attributes that should be hidden for serialization.
   *
   * @var array<int, string>
   */
  protected $hidden = [];

  /**
   * The attributes that should be cast.
   *
   * @var array<string, string>
   */
  protected $casts = [];
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    tableid = 51,
    table = 'users',
    tablename = '用户表';
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', env('APP_ID'), self::tableid);
  }

  public function users()
  {
    return self::where('uuid', $this->uuid)
      ->get();
  }
}
