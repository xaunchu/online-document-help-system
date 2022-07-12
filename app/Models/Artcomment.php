<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Artcomment
 *
 * @property int $id 评论编号
 * @property int|null $fid 父评论编号
 * @property int $articleid 文章编号
 * @property int $createuuid 创建者编号
 * @property int $createtime 创建时间
 * @property string $content 评论内容
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment query()
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment whereArticleid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment whereContent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment whereCreateuuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment whereFid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artcomment whereId($value)
 * @mixin \Eloquent
 */
class Artcomment extends Model
{
    use HasFactory;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
    protected $dateFormat = "U";
    public $timestamps = false;

    public function creators()
    {
        return $this->belongsTo('App\Models\User', 'createuuid', 'uuid');
    }
}
