<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Artlike
 *
 * @property int $id
 * @property int $articleid
 * @property int $creatoruuid
 * @property \Illuminate\Support\Carbon $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike query()
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike whereArticleid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artlike whereId($value)
 * @mixin \Eloquent
 */
class Artlike extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
}
