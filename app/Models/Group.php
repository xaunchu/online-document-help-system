<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20240826
 * @version 20240719
 * @version 20240416
 * @version 20240331
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Group extends Model
{
    use HasFactory;
    public $timestamps = false;
    protected $table = self::table;
    protected $dateFormat = "U";
    const
        CREATED_AT = 'createtime',
        UPDATED_AT = 'modifytime',
        appid = APPID_ORG,
        tableid = 2,
        table = 'groups',
        tablename = '群体表';

    const genres = [
        'admin' => '副手群体',
        'general' => '普通群体',
    ];
    static function fulltableid(): string
    {
        return sprintf('%02d%02d', self::appid, self::tableid);
    }

    public function orgclientsystem()
    {
        return  $this->hasOne('App\Models\Orgclientsystem', 'id', 'orgclientsystemid');
    }
    public function grouprole()
    {
        return $this->hasOne('App\Models\Grouprole', 'id', 'roleid');
    }
    public function admin()
    {
        return $this->hasOne('App\Models\User', 'id', 'adminuid');
    }
}
