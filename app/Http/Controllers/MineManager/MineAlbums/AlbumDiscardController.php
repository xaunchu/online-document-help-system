<?php

namespace App\Http\Controllers\MineManager\MineAlbums;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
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

class AlbumDiscardController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '取消我收藏的文集');
    }
    /**
     * “我”可能以1种角色执行discard操作：
     * 1. 收藏者。
     *  可以取消收藏我收藏（favorite）的文集。
     *
     * @param albumid 文集编号。
     * albumid.available[1-5]
     * albumid.discardable[41]
     * @return Mix 结果。
     *  200. 取消收藏文集成功。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $albumid = $req->albumid;
        try {
            Auth::user()->favoriteAlbums()->detach($albumid);
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '取消收藏文章成功！',
                'success',
                [],
                ['albumid']
            );
        } else {
            return $this->respond_process(
                201,
                '取消收藏文章失败！',
                'warning',
                [],
                ['albumid']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // albumid.available
        if ($res = $this->validate_albumid_available($req)) {
            return $res;
        }
        // albumid.discardable
        if ($res = $this->validate_albumid_discardable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
