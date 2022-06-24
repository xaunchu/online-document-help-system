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
 * @property-read int|null $category_count
 * @property-read \App\Models\User|null $creator
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereDeleted($value)
 * @property string $isdeleted
 * @method static \Illuminate\Database\Eloquent\Builder|Article whereIsdeleted($value)
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Artclick[] $click
 * @property-read int|null $click_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Artcomment[] $comment
 * @property-read int|null $comment_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Artlike[] $like
 * @property-read int|null $like_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Keyword[] $keyword
 * @property-read int|null $keyword_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\User[] $collector
 * @property-read int|null $collector_count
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
        'filesize',
        'creatoruuid',
        'modifyuuid'
    ];
    public function htmlContent()
    {
        $createtime = Carbon::createFromTimestamp($this->createtime);
        // 这里是 / 而不是 DIRECTORY_SEPARATOR 或 \ ，否则在前端marked.parse()中会出错
        $media_path = implode('/', [
            'storage',
            'media',
            $createtime->year,
            $createtime->month,
            $this->id,
            '',
        ]);
        $content = str_replace('{MEDIALABEL}', $media_path, $this->content);
        return $content;
    }
    // 包含它自己的类别及引用（cite）到它的文集
    // todo
    public function category()
    {
        return  $this->belongsToMany('App\Models\Category', 'catarticles', 'articleid', 'categoryid', 'id');
    }
    public function categories()
    {
        return  $this->belongsToMany('App\Models\Category', 'catarticles', 'articleid', 'categoryid', 'id');
    }
    // todo
    public function creator()
    {
        return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
    }
    /**
     * 获得创建者列表
     *
     * 因为users.id使用的是身份编号，creatoruuid是自然人编号。在users表中可能有多条记录与之对应。
     */
    public function creators()
    {
        return $this->belongsTo('App\Models\User', 'creatoruuid', 'uuid');
    }
    // todo favorites
    public function collector()
    {
        return  $this->belongsToMany('App\Models\User', 'artfavorites', 'articleid', 'creatoruuid', 'id', 'uuid');
    }

    public function click()
    {
        return $this->hasMany('App\Models\Artclick', 'articleid', 'id');
    }
    public function clicks()
    {
        return $this->hasMany('App\Models\Artclick', 'articleid', 'id');
    }

    public function like()
    {
        return $this->hasMany('App\Models\Artlike', 'articleid', 'id');
    }
    public function likes()
    {
        return $this->hasMany('App\Models\Artlike', 'articleid', 'id');
    }

    public function comment()
    {
        return $this->hasMany('App\Models\Artcomment', 'articleid', 'id');
    }
    public function comments()
    {
        return $this->hasMany('App\Models\Artcomment', 'articleid', 'id');
    }

    public function keyword()
    {
        return $this->belongsToMany('App\Models\Keyword', 'artkws', 'articleid', 'keywordid', 'id');
    }
    public function keywords()
    {
        return $this->belongsToMany('App\Models\Keyword', 'artkws', 'articleid', 'keywordid', 'id');
    }
}
