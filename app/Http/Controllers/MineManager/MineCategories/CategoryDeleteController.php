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


class CategoryDeleteController extends ModuleMineManagerController
{
    //
    public function __construct()
    {
        parent::__construct(201, '删除类别');
    }

    public function action(Request $req) {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        $categoryids = $req->categoryids;
        try{
            foreach($categoryids as $categoryid){
                $category = Category::find($categoryid);
                // 自己的文章：删除
                if($category->creatoruuid == Auth::user()->uuid){
                    $category->isdeleted = 'y';
                    $category->save();
                    //$category->categories()->detach();
                }
                // 收藏的文章：取消收藏
                else{
                    //Auth::user()->favoriteArticles()->detach($categoryid);
                }
            }
            $success = true;
        } catch (Exception $e) {
            echo($e);
            $success = false;
        }
        if ($success) {
            return $this->respond_process(
                200,
                '删除/取消收藏类别成功！',
                'success',
                [],
                ['categoryids']
            );
        } else {
            return $this->respond_process(
                201,
                '删除/取消收藏类别失败！',
                'warning',
                [],
                ['categoryids']
            );
        }

         
    }

}
