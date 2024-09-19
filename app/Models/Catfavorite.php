<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Catfavorite
 *
 * @property int $id
 * @property int $categoryid
 * @property int $creatoruuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite query()
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereCategoryid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereId($value)
 * @mixin \Eloquent
 */
class Catfavorite extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 9,
    table = 'catfavorites',
    tablename = '类别收藏表';
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
}
