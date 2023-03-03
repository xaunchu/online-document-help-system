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

class CategoryModifyController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '修改类别');
    }

    public function action(Request $req) {
        // >=200
        if($req->has('nameChange'))
        {
            $category = Category::find($req->categoryid);
            $category->name = $req->nameChange;
            
        }
        else
        {
            $category = Category::find($req->dragData["start"]);
            if($req->dragData['target'] == "tree")
                $category->fid = null;
            else
                $category->fid = $req->dragData['target'];
        }
        $category->modifieruuid = Auth::user()->uuid;
        $category->modifytime = time();
        $success = $category->save();
        

        if ($success) {
            return $this->respond_process(
                200,
                '类别修改成功',
                'success',
                [],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '类别修改失败',
                'warning',
                [],
                []
            );
        }
    }
}
