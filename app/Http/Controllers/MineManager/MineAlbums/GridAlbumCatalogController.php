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

class GridAlbumCatalogController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '我的文集的内容目录');
    }
    /**
     * “我”可能以1种角色看到我的：
     * 1. 用户。
     *  可以看到该文集内的所有文章。
     * @param albumid 文集编号
     * albumid.available[1-5]
     *
     * @return Mix 结果。
     *  200. 获取文集内容的目录成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $albumid = $req->albumid;
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.articleid')
            ->rightJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->where('ca.categoryid', $albumid)
            ->whereNotNull('art.title');
        $articles = $records
            ->select([
                'art.id as id',
                'u.realname as creator',
                'art.title',
                'cat.name as category',
//                'art.filesize',
                'art.createtime',
                'art.modifytime',
                'ca.rank'
            ])
            ->orderBy('ca.rank','asc')
            ->distinct()
            ->get();

        if ($articles->count() != 0) {
            return $this->respond_process(
                200,
                '获取文集目录成功！',
                'success',
                $articles,
                ['albumid']
            );
        } else {
            return $this->respond_process(
                201,
                '文集为空！',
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
        // 通过验证
        return false;
    }
}
