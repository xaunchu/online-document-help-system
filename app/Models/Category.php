<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Category
 *
 * @property int $id 分类编号
 * @property int|null $fid 父分类编号
 * @property string $name 分类名称
 * @property int $adminuid 管理员编号
 * @property string $isofficial 是否官方
 * @property string $type 类型：分类，文集
 * @property int $rank 排序
 * @property string $isenable 是否启用
 * @property string $remark 分类介绍（供用户查看）
 * @property int $creatoruuid 创建者编号
 * @property \Illuminate\Support\Carbon $createtime 创建时间
 * @property int $modifieruuid 修改者编号
 * @property \Illuminate\Support\Carbon $modifytime 修改时间
 * @property-read \App\Models\User|null $admin
 * @method static \Illuminate\Database\Eloquent\Builder|Category newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Category newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Category query()
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereAdminuuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereFid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereIsenable($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereIsofficial($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereModifieruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereModifytime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereRank($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereRemark($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Category whereType($value)
 * @mixin \Eloquent
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Article[] $article
 * @property-read int|null $article_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\User[] $favorites
 * @property-read int|null $favorites_count
 * @property-read \App\Models\User|null $creator
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Catclick[] $clicks
 * @property-read int|null $clicks_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Catcomment[] $comments
 * @property-read int|null $comments_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Keyword[] $keywords
 * @property-read int|null $keywords_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Catlike[] $likes
 * @property-read int|null $likes_count
 */
class Category extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    table = 'categories',
    tableid = 1,
    tablename = '类别表';
  const types = [
    'official' => '官方',
    'category' => '类别',
    'album' => '相册',
    'guided' => '指引',
  ];

  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }
  public function htmlContent()
  {
    $createtime = Carbon::createFromTimestamp($this->createtime);
    $media_path = implode(DIRECTORY_SEPARATOR, [
      'storage',
      'media',
      $createtime->year,
      $createtime->month,
      $this->id,
      '',
    ]);
    $content = str_replace('{MEDIALABEL}', $media_path, $this->content);
    return $content;
  }

  public function articles()
  {
    return  $this->belongsToMany('App\Models\Article', 'catarticles', 'categoryid', 'articleid', 'id');
  }

  public function admin()
  {
    return $this->hasOne('App\Models\User', 'uuid', 'adminuid');
  }

  public function creators()
  {
    return $this->hasOne('App\Models\User', 'uuid', 'creatoruuid');
  }

  public function favorites()
  {
    return  $this->belongsToMany('App\Models\User', 'catfavorites', 'categoryid', 'creatoruuid', 'id', 'uuid');
  }

  public function clicks()
  {
    return $this->hasMany('App\Models\Catclick', 'categoryid', 'id');
  }

  public function likes()
  {
    return $this->hasMany('App\Models\Catlike', 'categoryid', 'id');
  }

  public function comments()
  {
    return $this->hasMany('App\Models\Catcomment', 'categoryid', 'id');
  }

  public function keywords()
  {
    return $this->belongsToMany('App\Models\Keyword', 'catkws', 'categoryid', 'keywordid', 'id');
  }

  public function catarticles()
  {
    return $this->hasMany('App\Models\CatArticle', 'categoryid');
  }
}
