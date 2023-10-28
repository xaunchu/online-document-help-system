<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as AuthUser;

class User extends AuthUser
{
    use HasFactory;
    protected $dateFormat = "U";
    public $timestamps = false;
    public function users()
    {
        return User::where('uuid', $this->uuid)
            ->get();
    }

    public function articles()
    {
        return $this->hasMany('App\Models\Article', 'creatoruuid', 'uuid');
    }

    public function categories()
    {
        return $this->hasMany('App\Models\Category', 'creatoruuid', 'uuid');
    }

    public function favoriteAlbums()
    {
        return $this->belongsToMany('App\Models\Category', 'catfavorites', 'creatoruuid', 'categoryid', 'uuid');
    }

    public function favoriteArticles()
    {
        return $this->belongsToMany('App\Models\Article', 'artfavorites', 'creatoruuid', 'articleid', 'uuid');
    }

    public function memos()
    {
        return $this->hasMany('App\Models\Memo', 'creatoruuid', 'uuid');
    }
}
