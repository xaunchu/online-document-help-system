<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20240826
 * @version 20240205
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    use HasFactory;
    public $timestamps = false;
    protected $table = self::table;
    protected $dateFormat = "U";
    const
        CREATED_AT = 'createtime',
        UPDATED_AT = 'modifytime',
        appid = APPID_ORG,
        tableid = 1,
        table = 'organizations',
        tablename = '部门表';
    static function fulltableid(): string
    {
        return sprintf('%02d%02d', self::appid, self::tableid);
    }

    public function tag()
    {
        return $this->hasOne('App\Models\Tag', 'id', 'tagid');
    }

    public function admin()
    {
        return $this->hasOne('App\Models\User', 'id', 'adminuid');
    }
}
