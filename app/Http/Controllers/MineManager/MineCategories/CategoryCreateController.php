<?php

namespace App\Http\Controllers\MineManager\MineCategories;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class CategoryCreateController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '创建类别');
    }

    public function action(Request $req) {
        
        // >=200
        $category = new Category();
        $category->fid = $category->id;
        $category->name = $req->name;
        $category->adminuuid = Auth::user()->uuid;
        $category->isofficial = 'y';
        $category->type = 'category';
        $category->rank = 13;
        $category->isenable = 'y';
        $category->remark = $req->name;
        $category->creatoruuid = Auth::user()->uuid;
        $category->createtime = time();
        $category->modifieruuid = Auth::user()->uuid;
        $category->modifytime = time();
        $success = $category->save();

        if ($success) {
            return $this->respond_process(
                200,
                '类别创建成功',
                'success',
                [
                    'category' => [
                        'id' => $category->id,
                        'name' => $category->name,
                        'adminuuid' => $category->adminuuid,
                        'isofficial' => $category->isofficial,
                        'type' => $category->type,
                        'rank' => $category->rank,
                        'isenable' => $category->isenable,
                        'remark' => $category->remark,
                        'creatorid' => $category->creatorid,
                        'createtime' => $category->createtime,
                        'modifieruuid' => $category->modifieruuid,
                        'modifytime' => $category->modifytime,
                    ]
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '类别创建失败！',
                'warning',
                [],
                []
            );
        }
    }

}
