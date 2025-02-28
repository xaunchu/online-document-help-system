<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\URL;

class Attachment extends Model
{
  use HasFactory;
  public $timestamps = false;
  protected $table = self::table;
  protected $dateFormat = 'U';
  const
    CREATED_AT = 'createtime',
    UPDATED_AT = 'modifytime',
    appid = APPID_DOCS,
    tableid = 17,
    table = 'attachments',
    tablename = '附件表';
  static function fulltableid(): string
  {
    return sprintf('%02d%02d', self::appid, self::tableid);
  }

  public function filename()
  {
    return sprintf(
      '%d_%s.%s',
      $this->id,
      md5(md5($this->createtime) . md5($this->salt)),
      $this->ext
    );
  }
  public function article()
  {
    return $this->hasOne('App\Models\Article', 'id', 'articleid');
  }
  public function renewImage5minute(string $size): string
  {
    return URL::temporarySignedRoute('images.' . $size, now()->addMinutes(5), ['attachmentid' => $this->id]);
  }
}
