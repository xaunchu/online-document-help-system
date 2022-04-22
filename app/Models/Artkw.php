<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Artkw
 *
 * @property int $id 文章关键字编号
 * @property int $articleid 文章编号
 * @property int $keywordid 关键字编号
 * @property int $creatoruuid 创建者编号
 * @property int $createtime 创建时间
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw query()
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw whereArticleid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artkw whereKeywordid($value)
 * @mixin \Eloquent
 */
class Artkw extends Model
{
    use HasFactory;
    protected $dateFormat = "U";
    const CREATED_AT = 'createtime';
}
