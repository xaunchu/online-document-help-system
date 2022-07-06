<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Memo
 *
 * @property-read \App\Models\User|null $user
 * @method static \Illuminate\Database\Eloquent\Builder|Memo newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Memo newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Memo query()
 * @mixin \Eloquent
 * @property int $id
 * @property string|null $name
 * @property string $content
 * @property string $istop
 * @property int $creatoruuid
 * @property \Illuminate\Support\Carbon $createtime
 * @property \Illuminate\Support\Carbon $modifytime
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereContent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereIstop($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereModifytime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Memo whereName($value)
 */
class Memo extends Model
{
    use HasFactory;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $dateFormat = "U";
    public $timestamps = false;

    public function creators()
    {
        return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
    }
}
