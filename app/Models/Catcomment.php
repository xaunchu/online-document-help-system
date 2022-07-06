<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Catcomment
 *
 * @property int $id
 * @property int|null $fid
 * @property int $categoryid
 * @property string $content
 * @property int $createuuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment query()
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereCategoryid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereContent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereCreateuuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereFid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catcomment whereId($value)
 * @mixin \Eloquent
 */
class Catcomment extends Model
{
    use HasFactory;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
    protected $dateFormat = "U";
    public $timestamps = false;
}
