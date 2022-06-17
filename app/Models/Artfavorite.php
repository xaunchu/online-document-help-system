<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Artfavorite
 *
 * @property int $id
 * @property int $articleid
 * @property int $creatoruuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite query()
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite whereArticleid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Artfavorite whereId($value)
 * @mixin \Eloquent
 */
class Artfavorite extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
}
