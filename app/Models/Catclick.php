<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Catclick
 *
 * @property int $id
 * @property int $categoryid
 * @property int $creatoruuid
 * @property int $createtime
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick query()
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick whereCategoryid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Catclick whereId($value)
 * @mixin \Eloquent
 */
class Catclick extends Model
{
    use HasFactory;
    protected $guarded = ['id'];
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = null;
}
