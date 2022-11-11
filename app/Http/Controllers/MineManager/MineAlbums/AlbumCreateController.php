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

class AlbumCreateController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '新建文集');
    }
    /**
     * “我”可能以1种角色创建文集：
     * 1. 用户。
     *  可以创建为自己的文集。
     * @param albumname 文集名称
     *  albumname.available[1-4]
     * @param isprivate 是否私有
     *  isprivate.available[1-3]
     *  私有：isprivate = 1 => isenable = 0
     *  公开：isprivate = 0 => isenable = 1
     * @param remark 描述
     *  remark.available[1-3]
     *
     * @return Mix 结果。
     *  200. 返回创建的文集。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        // 我的文集
        $albumname = $req->albumname;
        $isprivate = $req->isprivate;
        $remark = $req->remark;
        $isenable = $isprivate ? 'n' : 'y';
        try {
            $album = Category::create(array('name' => $albumname,
            'adminuuid' => Auth::user()->uuid, 'isofficial' => 'n',
            'type' => 'album', 'rank' => 0, 'isenable' => $isenable,
            'remark' => $remark,
            'createtime' => time(),
            'modifytime' => time(),
            'creatoruuid' => Auth::user()->uuid,
            'modifieruuid' => Auth::user()->uuid,
            ));
            $success = $album->save();

        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '创建文集成功！',
                'success',
                $album,
                ['name', 'isprivate', 'remark']
            );
        } else {
            return $this->respond_process(
                201,
                '创建文集失败！',
                'warning',
                [],
                ['name', 'isprivate', 'remark']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // name.available
        // if ($res = $this->validate_name_available($req)) {
        //     return $res;
        // }
        // isprivate.available
        if ($res = $this->validate_isprivate_available($req)) {
            return $res;
        }
        // remark.available
        if ($res = $this->validate_remark_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
