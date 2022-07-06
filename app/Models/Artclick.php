<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Artclick
 *
 * @property int $id
 * @property int $articleid
 * @property int $creatoruuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick query()
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick whereArticleid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artclick whereId($value)
 * @mixin \Eloquent
 */
class Artclick extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
}
