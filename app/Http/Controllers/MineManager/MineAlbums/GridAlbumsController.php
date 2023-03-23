<?php

namespace App\Http\Controllers\MineManager\MineAlbums;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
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

class GridAlbumsController extends ModuleController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '我的文集');
    }
    /**
     * “我”可能以1种角色看到我的：
     * 1. 用户。
     *  可以看到自己的所有文集和自己收藏的所有文集。
     *
     * @return Mix 结果。
     *  200. 获取文集集合成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        // 我的文集
        $albums = Category::with('creators')
        ->where('creatoruuid', Auth::user()->uuid)
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();

        $albums->each(function ($item, $key) {
            $item['isMine'] = true;
            return $item;
        });
        $collectAlbums = Category::with('creators')
        ->whereHas('favorites', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();
        $collectAlbums->each(function ($item, $key) {
            $item['isMine'] = false;
            return $item;
        });
        // 连接
        $albums = $albums->push($collectAlbums)->flatten();

        if ($albums->count() != 0) {
            return $this->respond_process(
                200,
                '获取文集数据成功！',
                'success',
                $albums,
                []
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的文集记录！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
