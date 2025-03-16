<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 2,
    table = 'articles',
    tablename = '文章表';

  const statuses = [
    'editing' => '编辑中',
    'applied' => '待审核',
    'rejected' => '被拒绝',
    'reediting' => '再编辑',
    'confirmed' => '已通过',
  ];

  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }

  /**
   * 用作文件系统物理存储
   * 相对于 storage_path('app')的路径。
   * 对于需要使用绝对路径的应用，其完整路径应该是 storage_path('app').'/mypath'，
   * 而对于某些相对路径而言，则使用使用本目录，例如 UploadFile的实例 $file->storeAs('mypath')，它使用相对路径，是相对于storage_path('app')的
   *
   */
  public function mediapath()
  {
    $createtime = Carbon::createFromTimestamp($this->createtime);
    // 这里是 / 而不是 DIRECTORY_SEPARATOR 或 \ ，否则在前端marked.parse()中会出错
    $media_path = '/' . implode('/', [
      'public',
      'media',
      $createtime->year,
      $createtime->month,
      $createtime->day,
      $this->id,
      '',
    ]);
    return $media_path;
  }
  /**
   * 用作URL页面显示
   */
  public function mediaurl()
  {
    $createtime = Carbon::createFromTimestamp($this->createtime);
    // 这里是 / 而不是 DIRECTORY_SEPARATOR 或 \ ，否则在前端marked.parse()中会出错
    $media_path = '/' . implode('/', [
      'storage',
      'media',
      $createtime->year,
      $createtime->month,
      $createtime->day,
      $this->id,
      '',
    ]);
    return $media_path;
  }
  /**
   * 获得文章内容
   *
   * 文章中替换的内容：
   * 1. attachments，形式：{{IMAGE#size#attachmentid}}
   */
  public function htmlContent()
  {
    return str_replace('{MEDIALABEL}', $this->mediaurl(), $this->content);
  }

  public function admin()
  {
    return $this->hasOne('App\Models\User', 'id', 'adminuid');
  }
  public function auditor()
  {
    return $this->hasOne('App\Models\User', 'id', 'auditoruid');
  }

  // 包含它自己的类别及引用（cite）到它的文集
  public function categories()
  {
    return  $this->belongsToMany('App\Models\Category', 'catarticles', 'articleid', 'categoryid', 'id');
  }

  public function favorites()
  {
    return  $this->belongsToMany('App\Models\User', 'artfavorites', 'articleid', 'creatoruuid', 'id', 'uuid');
  }

  public function clicks()
  {
    return $this->hasMany('App\Models\Artclick', 'articleid', 'id');
  }

  public function feedback()
  {
    return $this->hasMany('App\Models\Artaudit', 'artid', 'id');
  }

  public function likes()
  {
    return $this->hasMany('App\Models\Artlike', 'articleid', 'id');
  }

  public function comments()
  {
    return $this->hasMany('App\Models\Artcomment', 'articleid', 'id');
  }

  public function keywords()
  {
    return $this->belongsToMany('App\Models\Keyword', 'artkws', 'articleid', 'keywordid', 'id');
  }
  public function attachments()
  {
    return $this->hasMany('App\Models\Attachment', 'articleid', 'id');
  }
  public function creator()
  {
    return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
  }
}
