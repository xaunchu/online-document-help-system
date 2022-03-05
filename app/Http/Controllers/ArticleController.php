<?php

namespace App\Http\Controllers;

use App\Models\Groupuser;
use App\Models\Article;
use App\Models\Category;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

Auth::loginUsingId(25943);

function findsubCategories(int $categoryid, bool $includeself=true){
    $subcategories = new Collection();
    if($includeself){
        $subcategories->push($categoryid);
    }
    $subids = DB::table('categories', 'cat')
    ->Where('cat.fid', $categoryid)
    ->pluck('id');
    foreach($subids as $subid){
        if($subid!=null){
            findsubCategories($subid);
            $subcategories->push($subid);
        }
    }
    return $subcategories;
}
class ArticleController extends Controller
{
    /**
     * 获得“我”的私有群体树
     *
     * 该树有3层。
     * 第1层（顶层），是单位。所有“我”所在的单位都会列出，不管其中是否有“我”的群体。
     * 第2层，是类别。类别必须是启用的。包含2类：
     *      第1类，是所有的“我”作为群体有效成员所在的群体（不分类型），这些群体的所在类别；
     *      第2类，是所有的“我”作为群体管理员管理的群体（不分类型），这些群体所在的类别。
     *      特别地，顶层类别在此不作显示。
     * 第3层，是“我”的私有群体。所有的第2层的类别下的所有私有群体。
     *      特别地，顶层类别下的私有群体，将作为第2层节点，作为单位下的直接私有群体。
     *
     * @return Mix 结果。
     *  200. 获取私有群体导航树成功，且非空。节点数据data：
     *      1）顶层节点数据（单位）：
     *          a) id 节点编号，形如：tag_[tagid]；
     *          b) value 单位名称，文本；
     *          c) items[] 子节点，数组，存放二层节点数据。
     *      2）二层节点数据（类别）：
     *          a) id 节点编号，形如：org_[orgid]；
     *          b）value 类别名称，文本；
     *          c）items[] 子节点，数组，存放三层节点数据。
     *      3）三层节点数据（私有群体）
     *          a）id 节点编号，形如：group_[groupid]；
     *          b）value 群体名称，文本。
     *
     */
    public function article(Request $request)
    {            
        $articleid = $request->id; 
        $records = DB::table('articles', 'art')
            // ->leftJoin('catarticles as ca', 'art.id', '=', 'ca.articleid')
            // ->leftJoin('catrgories as cat', 'ca.catrgoryid', '=', 'cat.id')
            // ->leftJoin('users as u', 'cat.creatoruuid', '=', 'u.uuid')
            ->where('art.id', $articleid);

        $article = $records
            ->select([
                'art.content as content',
            ])
            ->get();
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $article,
        ]);
    }



    /**
     * “我”管理的有效的类别下的群体列表
     *
     * @param Integer $orgid 类别编号。
     *  100.1 必须传入非空参数；
     *  100.2 必须是整数；
     *  100.3 orgid对应类别必须存在；
     *  100.4 “我”是orgid对应类别管理员；
     *  100.5 orgid对应类别启用
     * @param String $keywords 关键字。多个关键字以空格分隔，关键字间是“且”的关系。
     *  长度超过32的部分将被截断。关键字查询的字段包括：群体名称、管理员身份值和管理员姓名。
     *  101 必须传入参数（可以为空）。
     * @return Mix 结果。
     *  200. 获取群体成功，且非空。data数据包含的字段有：
     *      1）id 群体编号
     *      2）category 类型
     *      3）isfreezed 成员锁定（y/n转1/0）
     *      4) name 群体名称
     *      5）adminuid 管理员身份编号
     *      6）adminname 管理员身份值
     *      7) adminrealname 管理员姓名
     *      8) remark 备注
     *  201. 群体为空。
     */
    public function datagridArticles(Request $request)
    {
        // 先不验证
        // $res = $this->datagridArticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        if (!$request->has('keywords')) {
            return response([
                'msgid' => 101,
                'msg' => '未传入关键字参数！',
                'errs' => [],
                'data' => [],
            ]);
        }
        // >=200
        $categoryid = $request->categoryid;
        $categoryids = findsubCategories($categoryid);

        $keywords = strlen($request->keywords) > 32 ? substr($request->keywords, 0, 32) : $request->keywords;
        $keywords = explode(" ", $keywords);
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.id')
            ->leftJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->whereIn('cat.id', $categoryids)
            ->whereNotNull('art.title');
        // 将空格分隔的关键字逐个以“与”的方式加入条件
        foreach ($keywords as $keyword) {
            $keyword = trim($keyword);
            if ($keyword) {
                $records = $records->where(function ($query) use ($keyword) {
                    $query->where('cat.name', 'LIKE', '%' . $keyword . '%')
                        ->orWhere('u.name', 'LIKE', '%' . $keyword . '%')
                        ->orWhere('art.title', 'LIKE', '%' . $keyword . '%')
                        ->orWhere('u.realname', 'LIKE', '%' . $keyword . '%');
                });
            }
        }
        $records = $records
            ->select([
                'u.realname as creator',
                'art.title',
                'cat.name as category',
                'art.filesize',
                'art.modifytime',
            ])
            ->orderBy('art.title','desc')
            ->get();
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            // 'msg' => $records->count(),
            'msg' => $categoryids->count(),
            // 'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }
    /**
     * 验证器
     */
    public function datagridArticles_validate(Request $request)
    {
        $rules = [
            'orgid' => [
                'required', // 1.必须传入参数
                'integer', // 2. 整数
                function ($attribute, $orgid, $fail) {
                    // 3. 类别存在
                    $org = Category::find($orgid);
                    if (!$org->exists()) {
                        $fail('类别不存在！');
                        return;
                    }
                    // 4.“我”是管理员
                    if (!Auth::user()
                        ->users()
                        ->pluck('id')
                        ->contains($org->adminuid)) {
                        $fail('无权管理他人的类别！');
                        return;
                    }
                    // 5. 类别启用
                    if ($org->isenable != 'y') {
                        $fail('类别被禁用，无权查看！');
                        return;
                    }
                }
            ],
        ];
        $messages = [
            'orgid.required' => '未传入参数（:attribute）！',
            'orgid.integer' => '类别编号必须是整数！',
        ];
        $attributes = [
            'orgid' => '类别编号',
        ];
        $validator = Validator::make($request->all(), $rules, $messages, $attributes);
        return $validator->fails() ? response([
            'msgid' => 100,
            'msg' => '验证器验证失败！',
            'errs' => $validator->errors(),
            'data' => [],
        ]) : false;
    }

    public function datagridMyarticles(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');

        // >=200
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.articleid')
            ->leftJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->where('cat.type', '=', 'category')
            ->whereIn('art.creatoruuid', $uids)
            ->whereNotNull('art.title');
        // $records = DB::table('categories', 'cat')
        //     ->delete('id', '1');
        $records = $records
            ->select([
                'u.realname as creator',
                'art.title',
                'cat.name as category',
                'art.filesize',
                'art.modifytime',
            ])
            ->orderBy('art.title','desc')
            ->get();
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count(),
            // 'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }
    /**
     * 验证器
     */
    public function datagridMyarticles_validate(Request $request)
    {
        $rules = [
            'orgid' => [
                'required', // 1.必须传入参数
                'integer', // 2. 整数
                function ($attribute, $orgid, $fail) {
                    // 3. 类别存在
                    $org = Category::find($orgid);
                    if (!$org->exists()) {
                        $fail('类别不存在！');
                        return;
                    }
                    // 4.“我”是管理员
                    if (!Auth::user()
                        ->users()
                        ->pluck('id')
                        ->contains($org->adminuid)) {
                        $fail('无权管理他人的类别！');
                        return;
                    }
                    // 5. 类别启用
                    if ($org->isenable != 'y') {
                        $fail('类别被禁用，无权查看！');
                        return;
                    }
                }
            ],
        ];
        $messages = [
            'orgid.required' => '未传入参数（:attribute）！',
            'orgid.integer' => '类别编号必须是整数！',
        ];
        $attributes = [
            'orgid' => '类别编号',
        ];
        $validator = Validator::make($request->all(), $rules, $messages, $attributes);
        return $validator->fails() ? response([
            'msgid' => 100,
            'msg' => '验证器验证失败！',
            'errs' => $validator->errors(),
            'data' => [],
        ]) : false;
    }
}
