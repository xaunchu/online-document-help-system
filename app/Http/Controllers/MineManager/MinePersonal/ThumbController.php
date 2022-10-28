<?php

namespace App\Http\Controllers\MineManager\MinePersonal;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Memo;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class ThumbController extends Controller
{
    //
    public function action(){
        $uids = Auth::user()->users()->pluck('uuid');

        $likes = Article::select([
            'id',
            'title',
            'creatoruuid',
        ])->whereIn('creatoruuid',$uids)
        ->withCount(['likes'])
        ->get();
        $likes = $likes->sortBy(function($likes) {
            $likes->likes_count;
        })->reverse();
        return $likes->first();
    }
}
