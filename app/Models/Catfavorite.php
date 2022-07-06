<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Catfavorite
 *
 * @property int $id
 * @property int $categoryid
 * @property int $creatoruuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite query()
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereCategoryid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catfavorite whereId($value)
 * @mixin \Eloquent
 */
class Catfavorite extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
}
