<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * App\Models\Article
 *
 * @property int $id 文章编号
 * @property string $title 文章标题
 * @property string $content 文章内容
 * @property int $filesize 文件大小（字节）
 * @property int $creatoruuid 创建者编号
 * @property \Illuminate\Support\Carbon $createtime 创建时间
 * @property int $modifieruuid 修改者编号
 * @property \Illuminate\Support\Carbon|null $modifytime 最后修改时间
 * @property-read \App\Models\User|null $admin
 * @property-read \App\Models\Category|null $category
 * @method static \Illuminate\Database\Eloquent\Builder|Article newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Article newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|Article query()
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereContent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereCreatetime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereCreatoruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereFilesize($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereModifieruuid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereModifytime($value)
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereTitle($value)
 * @mixin \Eloquent
 * @property string $deleted 是否已删除（软删除）
 * @property-read int|null $categories_count
 * @property-read \App\Models\User|null $creator
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereDeleted($value)
 * @property string $isdeleted
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereIsdeleted($value)
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Artclick[] $clicks
 * @property-read int|null $clicks_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Artcomment[] $comments
 * @property-read int|null $comments_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Artlike[] $likes
 * @property-read int|null $likes_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Keyword[] $keywords
 * @property-read int|null $keywords_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\User[] $favorites
 * @property-read int|null $favorites_count
 */
class Article extends Model
{
    use HasFactory;
    protected $dateFormat = "U";
    public $timestamps = false;
    const CREATED_AT = 'createtime';
    const UPDATED_AT = 'modifytime';
    protected $fillable = [
        'title',
        'content',
        'creatoruuid',
        'modifyuuid'
    ];
    public function mediapath()
    {
        $createtime = Carbon::createFromTimestamp($this->createtime);
        // 这里是 / 而不是 DIRECTORY_SEPARATOR 或 \ ，否则在前端marked.parse()中会出错
        $media_path = '/' . implode('/', [
            'public',
            'media',
            $createtime->year,
            $createtime->month,
            $createtime->day,
            $this->id,
            '',
        ]);
        return $media_path;
    }
    public function mediaurl()
    {
        $createtime = Carbon::createFromTimestamp($this->createtime);
        // 这里是 / 而不是 DIRECTORY_SEPARATOR 或 \ ，否则在前端marked.parse()中会出错
        $media_path = '/' . implode('/', [
            'storage',
            'media',
            $createtime->year,
            $createtime->month,
            $createtime->day,
            $this->id,
            '',
        ]);
        return $media_path;
    }
    public function htmlContent()
    {
        return str_replace('{MEDIALABEL}', $this->mediaurl(), $this->content);
    }

    // 包含它自己的类别及引用（cite）到它的文集
    public function categories()
    {
        return  $this->belongsToMany('App\Models\Category', 'catarticles', 'articleid', 'categoryid', 'id');
    }

    /**
     * 获得创建者列表
     *
     * 因为users.id使用的是身份编号，creatoruuid是自然人编号。在users表中可能有多条记录与之对应。
     */
    public function creators()
    {
        return $this->hasMany('App\Models\User', 'uuid', 'creatoruuid');
    }

    public function favorites()
    {
        return  $this->belongsToMany('App\Models\User', 'artfavorites', 'articleid', 'creatoruuid', 'id', 'uuid');
    }

    public function clicks()
    {
        return $this->hasMany('App\Models\Artclick', 'articleid', 'id');
    }

    public function feedback()
    {
        return $this->hasMany('App\Models\Artaudits', 'artid', 'id');
    }

    public function likes()
    {
        return $this->hasMany('App\Models\Artlike', 'articleid', 'id');
    }

    public function comments()
    {
        return $this->hasMany('App\Models\Artcomment', 'articleid', 'id');
    }

    public function keywords()
    {
        return $this->belongsToMany('App\Models\Keyword', 'artkws', 'articleid', 'keywordid', 'id');
    }
}
