<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Catcomment
 *
 * @property int $id
 * @property int|null $fid
 * @property int $categoryid
 * @property string $content
 * @property int $createuuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment query()
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereCategoryid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereContent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereCreateuuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereFid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereId($value)
 * @mixin \Eloquent
 */
class Catcomment extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 8,
    table = 'catcomments',
    tablename = '类别评论表';
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
}
