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

class AlbumCatalogDeleteController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文集取消引用文章');
    }
    /**
     * “我”可能以1种角色添加文章：
     * 1. 用户。
     *  可以在自己的文集中的取消引用某些文章。
     *
     * @param albumid 文集编号。
     * albumid.available[1-5]
     * albumid.controllable[31]
     * @param articleids 文章编号集合。
     * articleids.available[1-3]
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $albumid = $req->albumid;
        $articleids = $req->articleids;
        try {
            $album = Category::find($albumid);
            $album->articles()->detach($articleids);
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '取消引用文章成功！',
                'success',
                [],
                ['albumid', 'articleids']
            );
        } else {
            return $this->respond_process(
                201,
                '取消引用文章失败！',
                'warning',
                [],
                ['albumid', 'articleids']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // albumid.available
        if ($res = $this->validate_albumid_available($req)) {
            return $res;
        }
        // albumid.controllable
        if ($res = $this->validate_albumid_controllable($req)) {
            return $res;
        }
        // articleids.available
        if ($res = $this->validate_articleids_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
