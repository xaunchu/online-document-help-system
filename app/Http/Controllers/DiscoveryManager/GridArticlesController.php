<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Http\Controllers\DiscoveryManager\ModuleDiscoveryManagerController;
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

class GridArticlesController extends ModuleDiscoveryManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文档系统的文章排序列表');
    }
    /**
     * “我”可能以1种角色看到系统下的文章：
     * 1. 用户。
     *  可以看到公开的所有文章。
     *
     * @param String $criteria 排序标准。
     *  排序标准包括：最新、阅读、点赞、引用、评论
     *  criteria.available[1-5]
     *
     * @param String $criteria 是否排序。
     *  0 或 1
     *  criteria.available[1-3]
     *
     * @param String $keywords 关键字。
     *  关键字查询的字段包括：文章名称、作者姓名、文章关键词。
     *  keywords.available[1-2]
     *
     * @return Mix 结果。
     *  200. 获取文章集合成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        // criteria：排序规则
        // createtime 根据创建时间排序，最新的最前
        // comprehensive 综合排序，需进一步指定规则
        // like 根据点赞数排序
        // click 根据点击数排序
        // comment 根据评论数排序
        // cite 根据引用数排序
        // todo 分页Pagination
        $criteria = $req->criteria!=null? $req->criteria: "createtime";
        // 如果是排行榜单（isRank==1)，则限制20条
        $isRank = $req->isRank;
        $keywords = array_unique(explode(' ', $req->keywords));
        $articles = Article::with(['category'=>function($query){
            return $query->where('type', 'category');
        }, 'creator'])->withCount(['category as cite_count'=>function($query){
            return $query->where('type', 'album');
        }, 'like', 'click', 'comment', 'keyword'])
        ->where('isdeleted', 'n');

        foreach ($keywords as $keyword) {
            $keyword = trim($keyword);
            if ($keyword) {
                $articles = $articles->where(function ($query) use ($keyword) {
                    $query->where('title', 'LIKE', '%' . $keyword . '%');
                });
            }
        }
        switch($criteria){
            case "latest":
                $articles = $articles->orderByDesc('createtime')->orderByDesc('id');
                break;
            case "read":
                $articles = $articles->orderByDesc('click_count');
                break;
            case "like":
                $articles = $articles->orderByDesc('like_count');
                break;
            case "cite":
                $articles = $articles->orderByDesc('cite_count');
                break;
            case "comment":
                $articles = $articles->orderByDesc('comment_count');
                break;
            default:
                // $articles = $articles->orderByDesc('createtime')->orderByDesc('id');
                break;
        }
        if($isRank){
            $articles = $articles->limit(20)->get();
        }else{
            $articles = $articles->limit(100)->get();
        }

        if ($articles->isNotEmpty()) {
            return $this->respond_process(
                200,
                '获取文章数据成功！',
                'success',
                $articles,
                ['criteria', 'isRank', 'keywords']
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的文章记录！',
                'warning',
                [],
                ['criteria', 'isRank', 'keywords']
            );
        }
    }
    private function action_validate(Request $req)
    {
        // criteria.available
        if ($res = $this->validate_criteria_available($req)) {
            return $res;
        }
        // isRank.available
        if ($res = $this->validate_isRank_available($req)) {
            return $res;
        }
        // keywords.available[1-2]
        if ($res = $this->validate_keywords_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
