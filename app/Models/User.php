<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as AuthUser;
/**
 * App\Models\User
 *
 * @property int $id
 * @property int $uuid 用户ID
 * @property string|null $realname 默认语言的姓名，可能中文，也可能英文
 * @property string $name 登录名
 * @property int|null $tagid
 * @property string|null $tagenname 英文缩写
 * @property string|null $tagzhname 中文名字
 * @method static \Database\Factories\UserFactory factory(...$parameters)
 * @method static \Illuminate\Database\Eloquent\Builder|User newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|User newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder|User query()
 * @method static \Illuminate\Database\Eloquent\Builder|User whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|User whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder|User whereRealname($value)
 * @method static \Illuminate\Database\Eloquent\Builder|User whereTagenname($value)
 * @method static \Illuminate\Database\Eloquent\Builder|User whereTagid($value)
 * @method static \Illuminate\Database\Eloquent\Builder|User whereTagzhname($value)
 * @method static \Illuminate\Database\Eloquent\Builder|User whereUuid($value)
 * @mixin \Eloquent
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Tip[] $tip
 * @property-read int|null $tip_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Article[] $article
 * @property-read int|null $article_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Category[] $category
 * @property-read int|null $category_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Category[] $favoriteAlbum
 * @property-read int|null $favorite_album_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Memo[] $memo
 * @property-read int|null $memo_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Models\Article[] $favoriteArticle
 * @property-read int|null $favorite_article_count
 */
class User extends AuthUser
{
    use HasFactory;
    protected $dateFormat = "U";
    public $timestamps = false;
    public function users(){
        return User::where('uuid', $this->uuid)
        ->get();
    }

    public function articles(){
        return $this->hasMany('App\Models\Article', 'creatoruuid', 'uuid');
    }

    public function categories(){
        return $this->hasMany('App\Models\Category', 'creatoruuid', 'uuid');
    }

    public function favoriteAlbums(){
        return $this->belongsToMany('App\Models\Category', 'catfavorites', 'creatoruuid', 'categoryid', 'uuid');
    }

    public function favoriteArticles(){
        return $this->belongsToMany('App\Models\Article', 'artfavorites', 'creatoruuid', 'articleid', 'uuid');
    }

    public function memos(){
        return $this->hasMany('App\Models\Memo', 'creatoruuid', 'uuid');
    }
}
