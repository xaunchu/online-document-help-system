<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Article;
use App\Models\User;
use Barryvdh\Debugbar\Facades\Debugbar as DebugBar;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class CategoryController extends Controller
{
    public function album(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        $album = Category::find($albumid);
        $creator = User::whereUuid($album->creatoruuid)->first()['realname'];
        // 获取点击数
        $clickNum = $album->click->count();
        // 获取点赞数
        $likeNum = $album->like->count();
        // 获取引用数
        $collectNum = $album->collector->count();
        // 获取评论数
        $commentNum = $album->comment->count();
        $success = true;
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文集数据成功！',
            'errs' => [],
            'data' => [
                'id' => $albumid,
                'name'=> $album->name,
                'remark'=> $album->remark,
                'isofficial'=> $album->isofficial,
                'isenable'=> $album->isenable,
                'creator' => $creator,
                'createtime' => $album->createtime,
                'modifytime' => $album->modifytime,
                'clickNum' => $clickNum,
                'likeNum' => $likeNum,
                'collectNum' => $collectNum,
                'commentNum' => $commentNum,
            ]
        ]);
    }
    public function albums(Request $request)
    {
        $albums = Category::with(['creator'])
        ->where('isenable', 'y')
        ->where('type', 'album')
        ->orderByDesc('id')->get();
        
        return response([
            'msgid' => $albums->count() == 0 ? 201 : 200,
            'msg' => $albums->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }
    public function myAlbums(Request $request)
    {
        $albums = Category::with(['creator'])
        ->where('isenable', 'y')
        ->where('type', 'album')
        ->where('creatoruuid', '=', Auth::user()->uuid)
        ->orderByDesc('id')->get();
        
        return response([
            'msgid' => $albums->count() == 0 ? 201 : 200,
            'msg' => $albums->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }

    public function albumPreview(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        $album = Category::find($albumid);
        $creator = User::whereUuid($album->creatoruuid)->first()['realname'];
        // 获取点击数
        $clickNum = $album->click->count();
        // 获取点赞数
        $likeNum = $album->like->count();
        // 获取引用数
        $collectNum = $album->collector->count();
        // 获取评论数
        $commentNum = $album->comment->count();
        // 获取文章
        $articleids = $album->article()->withPivot('rank')->orderBy('rank')->pluck('articleid');
        $articles = [];
        foreach($articleids as $articleid){
            $article = Article::find($articleid);
            $author = User::whereUuid($article->creatoruuid)->first()['realname'];
            $title = $article->title;
            $contentOrigin = $article->content;
            $createtime = $article->createtime;
            $modifytime = $article->modifytime;
            // 获取类别 todo: 多类别
            if($article->category->where("type", "category")->count()==0){
                $category = null;
            }else{
                $category = $article->category->where("type", "category")->first()['name'];
            }
            // 获取点击数
            $clickNum = $article->click->count();
            // 获取点赞数
            $likeNum = $article->like->count();
            // 获取引用数
            $citeNum = $article->category->where("type", "album")->count();
            // 获取评论数
            $commentNum = $article->comment->count();
            // 获取图片路径
            $time = $article->createtime;
            $time_list = explode("-",$time);
            $year = $time_list[0];
            $month = $time_list[1];
            $media_path = url("storage".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$articleid).DIRECTORY_SEPARATOR;
            $media_path = str_replace('\\', '/', $media_path);
            $content = str_replace('{MEDIALABEL}', $media_path, $contentOrigin);
            $content = str_replace('\\', '\\\\', $content);
            array_push($articles, [
                'id' => $articleid,
                'title' => $title,
                'author' => $author,
                "media_path" => $media_path,
                'contentOrigin' => $contentOrigin,
                'content' => $content,
                'category' => $category,
                'createtime' => $createtime,
                'modifytime' => $modifytime,
                'clickNum' => $clickNum,
                'likeNum' => $likeNum,
                'citeNum' => $citeNum,
                'commentNum' => $commentNum,
            ]);
        }
        $success = true;
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文集数据成功！',
            'errs' => [],
            'data' => [
                'id' => $albumid,
                'name'=> $album->name,
                'remark'=> $album->remark,
                'isofficial'=> $album->isofficial,
                'isenable'=> $album->isenable,
                'creator' => $creator,
                'createtime' => $album->createtime,
                'modifytime' => $album->modifytime,
                'clickNum' => $clickNum,
                'likeNum' => $likeNum,
                'collectNum' => $collectNum,
                'commentNum' => $commentNum,
                'articles' => $articles,
            ]
        ]);
    }

    public function othersAlbums(Request $request)
    {
        $collectedids = Auth::user()->favoriteAlbum()->pluck('categoryid');
        $albums = Category::with(['creator'])
        ->where('isenable', 'y')
        ->where('type', 'album')
        ->where('creatoruuid', '!=', Auth::user()->uuid)
        ->whereNotIn('id', $collectedids)
        ->orderByDesc('id')->get();
        
        return response([
            'msgid' => $albums->count() == 0 ? 201 : 200,
            'msg' => $albums->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }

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
            // ->whereIn('adminuuid', $uids)
            ->where('isenable', '=', 'y')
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
            // ->whereIn('id', $ids)
            ->whereNull('fid')
            ->where('type', '=', 'category')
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
        // >=200
        $categoryid = $request->categoryid;
        // $keywords = strlen($request->keywords) > 32 ? substr($request->keywords, 0, 32) : $request->keywords;
        // $keywords = explode(" ", $keywords);
        // $records = DB::table('categories', 'cat')
        //     ->leftJoin('users as u', 'cat.adminuuid', '=', 'u.id')
        //     ->where('cat.fid', $categoryid);
        // // 将空格分隔的关键字逐个以“与”的方式加入条件
        // foreach ($keywords as $keyword) {
        //     $keyword = trim($keyword);
        //     echo($keyword);
        //     if ($keyword) {
        //         $records = $records->where(function ($query) use ($keyword) {
        //             $query->where('cat.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.realname', 'LIKE', '%' . $keyword . '%');
        //         });
        //     }
        // }
        $articles = Category::find($categoryid)->article;
        return response([
            'msgid' => $articles->count() == 0 ? 201 : 200,
            'msg' => $articles->count() == 0 ? '没有匹配记录！' : '获取子类别数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }
    /**
     * 验证器
     */
    // private function datagridSubcategories_validate(Request $request)
    // {
    //     $rules = [
    //         'categoryid' => [
    //             'required', // 1.必须传入参数
    //             'integer', // 2. 整数
    //             function ($attribute, $categoryid, $fail) {
    //                 // 3. 类别存在
    //                 $category = Category::find($categoryid);
    //                 if (!$category->exists()) {
    //                     $fail('类别不存在！');
    //                     return;
    //                 }
    //                 // 4.“我”是管理员
    //                 if (!Auth::user()
    //                     ->users()
    //                     ->pluck('id')
    //                     ->contains($category->adminuid)) {
    //                     $fail('无权管理他人的类别！');
    //                     return;
    //                 }
    //                 // 5. 类别启用
    //                 if ($category->isenable != 'y') {
    //                     $fail('类别被禁用，无权查看！');
    //                     return;
    //                 }
    //             }
    //         ],
    //     ];
    //     $messages = [
    //         'categoryid.required' => '未传入参数（:attribute）！',
    //         'categoryid.integer' => '类别编号必须是整数！',
    //     ];
    //     $attributes = [
    //         'categoryid' => '类别编号',
    //     ];
    //     $validator = Validator::make($request->all(), $rules, $messages, $attributes);
    //     return $validator->fails() ? response([
    //         'msgid' => 100,
    //         'msg' => '验证器验证失败！',
    //         'errs' => $validator->errors(),
    //         'data' => [],
    //     ]) : false;
    // }

    public function datagridMyalbums(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albums = Category::with('creator')
        ->where('creatoruuid', Auth::user()->uuid)
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();
        $success = true;
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文集数据成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }
    /**
     * 验证器
     */
    public function datagridMyalbums_validate(Request $request)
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

    public function collectAlbumNewCollect(Request $request){
        try{
            $albumids = $request->albumids;
            Auth::user()->favoriteAlbum()->attach($albumids, ['createtime' => time()]);
            $success = true;
        }catch (Exception $e) {
            $success = false;
        }
        return response([
            'msgid' => $success ? 200 : 201,
            'msg' => $success ? '添加收藏文集成功' : '添加收藏文集失败！',
            'errs' => [],
            'data' => $success,
        ]);
    }

    public function datagridAlbumcatalog(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        // $albumid = $request->albumid;
        $albumid = $request->albumid;
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.articleid')
            ->rightJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->where('ca.categoryid', $albumid)
            ->whereNotNull('art.title');
        $records = $records
            ->select([
                'art.id as id',
                'u.realname as creator',
                'art.title',
                'cat.name as category',
                'art.filesize',
                'art.modifytime',
            ])
            ->orderBy('ca.rank','asc')
            ->distinct()
            ->get();
        
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }
    /**
     * 验证器
     */
    public function datagridAlbumcatalog_validate(Request $request)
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

    public function myalbumNew(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumname = $request->albumname;
        $isprivate = $request->isprivate;
        $remark = $request->remark;
        $isenable = $isprivate ? 'n' : 'y';
        try {
            $album = Category::create(array('name' => $albumname, 
            'adminuuid' => Auth::user()->uuid, 'isofficial' => 'n', 
            'type' => 'album', 'rank' => 0, 'isenable' => $isenable, 
            'remark' => $remark,
            'creatoruuid' => Auth::user()->uuid,
            'modifieruuid' => Auth::user()->uuid,
            ));
            $album->save();
            $issuccess = true;

        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '新建文集成功' : '新建文集失败！',
            'errs' => [],
            'data' => [],
        ]);
    }

    public function myalbumDelete(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        try {
            $album = Category::find($albumid);
            if($album->creatoruuid == Auth::user()->uuid){
                $album->article()->detach();
                $album->delete();
            }
            $issuccess = true;
        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '文集已成功！' : '删除文集失败！',
            'errs' => [],
            'data' => [],
        ]);
    }
    public function myalbumDiscard(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        try {
            Auth::user()->favoriteAlbum()->detach($albumid);
            $issuccess = true;
        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '文集已成功！' : '删除文集失败！',
            'errs' => [],
            'data' => [],
        ]);
    }

    public function myalbumAdd(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        $articleids = $request->articleids;
        try {
            $album = Category::find($albumid);
            $album->article()->attach($articleids, ["createtime" => time(), "rank" => 0]);
            $issuccess = true;
        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '已收藏' : '收藏失败！',
            'errs' => [],
            'data' => [],
        ]);
    }

    public function myalbumcatalogDelete(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        $articleids = $request->articleids;
        try {
            $album = Category::find($albumid);
            $album->article()->detach($articleids);
            $issuccess = true;
        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '已取消收藏' : '取消收藏失败！',
            'errs' => [],
            'data' => [],
        ]);
    }


    public function datagridCollectalbums(Request $request)
    {
        // 先不验证
        // $res = $this->datagridCollectalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albums = Category::with(['collector'=>function($query){
            return $query->where('creatoruuid', '=', Auth::user()->uuid);
        }, 'creator'])
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();
        $albums = array_values($albums->where('collector', '!=', '[]')->all());
        $success = true;
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文集数据成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }

    /**
     * 验证器 参考
     */
    public function datagridCollectalbums_validate(Request $request)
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

    public function collectalbumDelete(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        try {
            $albumids = $request->albumids;
            $user = Auth::user();
            $user->favoriteAlbum()->detach($albumids);
            $issuccess = true;
        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '已取消收藏文集' : '取消收藏文集失败！',
            'errs' => [],
            'data' => [],
        ]);
    }
}
