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
        $categories = Category::find($categoryids);
        
         
    }

}
