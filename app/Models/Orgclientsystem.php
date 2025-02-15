<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20240826
 * @version 20240719
 * @version 20240205
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Orgclientsystem extends Model
{
    use HasFactory;
    public $timestamps = false;
    protected $table = self::table;
    protected $dateFormat = "U";
    const
        CREATED_AT = 'createtime',
        UPDATED_AT = 'modifytime',
        appid = APPID_ORG,
        tableid = 3,
        table = 'orgclientsystems',
        tablename = '部门子系统表';

    protected $fillable = ['orgid'];
    static function fulltableid(): string
    {
        return sprintf('%02d%02d', self::appid, self::tableid);
    }

    public function org()
    {
        return  $this->hasOne('App\Models\Organization', 'id', 'orgid');
    }
    public function clientsystem()
    {
        return $this->hasOne('App\Models\Clientsystem', 'id', 'clientsystemid');
    }
    public function admin()
    {
        return $this->hasOne('App\Models\User', 'id', 'adminuid');
    }
}
