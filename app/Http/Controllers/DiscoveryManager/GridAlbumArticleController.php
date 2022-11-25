<?php

namespace App\Http\Controllers\DiscoveryManager;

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

class GridAlbumArticleController extends ModuleDiscoveryManagerController
{
    public function __construct()
    {
        parent::__construct(102, '文集文章列表');
    }

    public function action(Request $req) {
        $category = Category::find($req->albumid);
        $articles = $category->articles()->with('creators')->get();
        if ($articles->isNotEmpty()) {
            return $this->respond_process(
                200,
                '获取文章数据成功！',
                'success',
                $articles,
                //['categoryid']
            );
        } else {
            return $this->respond_process(
                201,
                '文章获取失败！',
                'warning',
                [],
                //['categoryid']
            );
        }
    }
}
