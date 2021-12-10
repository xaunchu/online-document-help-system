<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

Auth::loginUsingId(15750);
class CategoryController extends Controller
{
    /**
     * “我”管理的类别树
     *
     * 该树显示为n层：
     * 第1层（顶层），显示顶层类别。只要有管理本单位的任何一个类别，则都会显示顶层类别。
     * 第n层，所有“我”管理的非顶层类别。
     *
     * @return Mix 结果。
     *  200. 获取类别树成功，且非空。
     *  201. 没有可管理的类别。
     */
    
    public function datatreeFullcategories(Request $request)
    {
        // 我的所有身份
        $uids = Auth::user()->users()->pluck('id');
        // 我涉及类别管理的所有类别编号
        $mycategories = Category::select('*')
            ->whereIn('adminuuid', $uids)
            ->where('isenable', 'y')
            ->orderBy('id', 'desc')
            ->get();
        $ids = $mycategories
            ->pluck('id')
            ->unique();
        // 201 没有可管理的类别
        if (empty($ids)) {
            return response([
                'msgid' => 201,
                'msg' => '您没有可管理的类别！',
                'errs' => [],
                'data' => [],
            ]);
        }
        
        // 200
        // 
        $topcategories = Category::select('*')
            ->whereIn('id', $ids)
            ->whereNull('fid')
            ->get();
        
        // 最顶层节点
        $nodes_topcategory = new Collection();
        $topcategories->each(function ($topcategory) use (&$nodes_topcategory) {
            if (!$nodes_topcategory->has($topcategory->id)) {
                $nodes_topcategory->put($topcategory->id, [
                    'id' => $topcategory->id,
                    'value' => $topcategory->name,
                    'items' => new Collection(),
                ]);
            }
        });
        
        // function insertsubCategories(int $categoryid){
        //     $subcategories = new Collection();
        //     $subids = Category::select('*')
        //     ->whereIn('fid', $categoryid)
        //     ->get();
        //     foreach($subids as $subid){
        //         if($subid!=null){
        //             $subcategory = $subcategories->get($subids->fid);
        //             $subcategory['items']->push([
        //                 'id' => $subids->id,
        //                 'value' => $subids->name,
        //                 'items' => new Collection(),
        //             ]);
        //             $subcategories->put($subids->fid, $subcategory);
        //             insertsubCategories($subid);
        //         }
        //     }
        //     return $subcategories;
        // }
        // $topcategoriesid = $topcategories->pluck('id');
        // foreach($topcategoriesid as $topcategoriyid){
        //     $nodes_topcategory = insertsubCategories($topcategoriyid);
        // }

        $mycategories->each(function ($mycategory) use (&$nodes_topcategory) {
            if (!is_null($mycategory->fid)) {
                $node_topcategory = $nodes_topcategory->get($mycategory->fid);
                $node_topcategory['items']->push([
                    'id' => $mycategory->id,
                    'value' => $mycategory->name,
                    'items' => new Collection(),
                ]);
                $nodes_topcategory->put($mycategory->fid, $node_topcategory);
            }
        });
        return response([
            'msgid' => 200,
            'msg' => '获取类别树数据成功！',
            'errs' => [],
            'data' => $nodes_topcategory->values(),
        ]);
    }
    /**
     * “我”管理的有效的类别下的子类别列表
     *
     * @param Integer $categoryid 类别编号。
     *  100.1 必须传入非空参数；
     *  100.2 必须是整数；
     *  100.3 categoryid对应类别必须存在；
     *  100.4 “我”是categoryid对应类别管理员；
     *  100.5 categoryid对应类别启用
     * @param String $keywords 关键字。多个关键字以空格分隔，关键字间是“且”的关系。
     *  长度超过32的部分将被截断。关键字查询的字段包括：类别名称、管理员身份值和管理员姓名。
     *  101 必须传入参数（可以为空）。
     * @return Mix 结果。
     *  200. 获取类别成功，且非空。data数据包含的字段有：
     *      1）id 类别编号
     *      2）isenable 是否启用
     *      3) name 类别名称
     *      4）adminuid 管理员身份编号
     *      5）adminname 管理员身份值
     *      6) adminrealname 管理员姓名
     *      7) remark 备注
     *  201. 子类别为空。
     */
    public function datagridSubcategories(Request $request)
    {
        // 先不验证
        // $res = $this->datagridSubcategories_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // 先不传关键字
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
        $keywords = strlen($request->keywords) > 32 ? substr($request->keywords, 0, 32) : $request->keywords;
        $keywords = explode(" ", $keywords);
        $records = DB::table('categories', 'cat')
            ->leftJoin('users as u', 'cat.adminuuid', '=', 'u.id')
            ->where('cat.fid', $categoryid);
        // 将空格分隔的关键字逐个以“与”的方式加入条件
        foreach ($keywords as $keyword) {
            $keyword = trim($keyword);
            echo($keyword);
            if ($keyword) {
                $records = $records->where(function ($query) use ($keyword) {
                    $query->where('cat.name', 'LIKE', '%' . $keyword . '%')
                        ->orWhere('u.name', 'LIKE', '%' . $keyword . '%')
                        ->orWhere('u.realname', 'LIKE', '%' . $keyword . '%');
                });
            }
        }
        $records = $records
            ->select([
                'cat.id',
                'cat.isenable',
                'cat.name as categoryname',
                'cat.adminuuid',
                'u.name as adminname',
                'u.realname as adminrealname',
                'cat.remark'
            ])
            ->get()
            ->each(function ($item) {
                $item->isenable = $item->isenable == 'y';
            });
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取子类别数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }
    /**
     * 验证器
     */
    private function datagridSubcategories_validate(Request $request)
    {
        $rules = [
            'categoryid' => [
                'required', // 1.必须传入参数
                'integer', // 2. 整数
                function ($attribute, $categoryid, $fail) {
                    // 3. 类别存在
                    $category = Category::find($categoryid);
                    if (!$category->exists()) {
                        $fail('类别不存在！');
                        return;
                    }
                    // 4.“我”是管理员
                    if (!Auth::user()
                        ->users()
                        ->pluck('id')
                        ->contains($category->adminuid)) {
                        $fail('无权管理他人的类别！');
                        return;
                    }
                    // 5. 类别启用
                    if ($category->isenable != 'y') {
                        $fail('类别被禁用，无权查看！');
                        return;
                    }
                }
            ],
        ];
        $messages = [
            'categoryid.required' => '未传入参数（:attribute）！',
            'categoryid.integer' => '类别编号必须是整数！',
        ];
        $attributes = [
            'categoryid' => '类别编号',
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
