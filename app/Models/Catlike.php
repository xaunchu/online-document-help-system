<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Catlike
 *
 * @property int $id
 * @property int $categoryid
 * @property int $creatoruuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike query()
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike whereCategoryid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catlike whereId($value)
 * @mixin \Eloquent
 */
class Catlike extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
}
