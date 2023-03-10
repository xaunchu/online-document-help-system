<?php

namespace App\Http\Controllers\MineManager\MineSubmit;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use App\Models\Catarticle;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class AlbumSubmitController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '提交文集');
    }
    /**
     * “我”可能以1种角色提交：
     * 1. 用户。
     *  可以提交文集为自己的文集。
     *
     * @param name 文集标题
     *  title.available[1-3]
     * @param content 文集内容
     *  content.available[1-2]
     * @return Mix 结果。
     *  200. 获取文章信息成功。
     */
    public function action(Request $req)
    {
        // <200
        // 验证 title 和 content
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $categories = $req->categories;
        $albumids = $req->albumids;
        $success = Category::where('id', $albumids)
        ->update([
            'fid' => $categories[0],
            'modifytime' => time(),
            'modifieruuid' => Auth::user()->uuid
        ]);
        if ($success) {
            return $this->respond_process(
                200,
                '文集提交成功！',
                'success',
                [
                    // 'article' => [
                    //     'id' => $articles->id,
                    //     'title' => $articles->title,
                    //     'content' => $articles->content,
                    //     'filesize' => $articles->filesize,
                    //     'creatoruuid' => $articles->creatoruuid,
                    //     'createtime' => $articles->createtime,
                    //     'modifieruuid' => $articles->modifieruuid,
                    //     'modifytime' => $articles->modifytime,
                    // ],
                    'album' => [
                        
                    ]
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文集提交失败！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // title.available
        // if ($res = $this->validate_title_available($req)) {
        //     return $res;
        // }
        // content.available
        // if ($res = $this->validate_content_available($req)) {
        //     return $res;
        // }
        // 通过验证
        return false;
    }
}
