<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Tip
 *
 * @property int $id 便签编号
 * @property string $tipcontent 便签内容
 * @property int|null $creatoruuid 便签创建者
 * @property \Illuminate\Support\Carbon|null $createtime 创建时间
 * @property \Illuminate\Support\Carbon|null $modifytime
 * @method static \Illuminate\Database\Eloquent\Builder|Tip newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Tip newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Tip query()
 * @method static \Illuminate\Database\Eloquent\Builder|Tip whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Tip whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Tip whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Tip whereModifytime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Tip whereTipcontent($value)
 * @mixin \Eloquent
 * @property string $content 便签内容
 * @property-read \App\Models\User|null $user
 * @method static \Illuminate\Database\Eloquent\Builder|Tip whereContent($value)
 */
class Tip extends Model
{
    use HasFactory;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $dateFormat = "U";

    public function user(){
        return $this->belongsTo('App\Models\User', 'creatoruuid', 'id');
    }
}

