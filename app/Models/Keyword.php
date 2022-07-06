<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Keyword
 *
 * @property int $id 关键字编号
 * @property string $name 关键字名称
 * @property string $isenable 是否启用
 * @property int $creatoruuid 创建者编号
 * @property int $createtime 创建时间
 * @property int $modifieruuid 修改者编号
 * @property int $modifytime 修改时间
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword query()
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereIsenable($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereModifieruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereModifytime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Keyword whereName($value)
 * @mixin \Eloquent
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Article[] $articles
 * @property-read int|null $articles_count
 */
class Keyword extends Model
{
    use HasFactory;
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $guarded = ['id'];

    public function articles(){
        return  $this->belongsToMany('App\Models\Article', 'artkws', 'keywordid', 'articleid', 'id');
    }
}
