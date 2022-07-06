<?php

namespace App\Http\Controllers\CommonManager;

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

class CategoryController extends ModuleCommonManagerController
{
    public function album(Request $request)
    {
        // 验证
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
        $clickNum = $album->clicks->count();
        // 获取点赞数
        $likeNum = $album->likes->count();
        // 获取引用数
        $collectNum = $album->favorites->count();
        // 获取评论数
        $commentNum = $album->comments->count();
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
        $albums = Category::with(['creators'])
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
        $albums = Category::with(['creators'])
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

    public function othersAlbums(Request $request)
    {
        $collectedids = Auth::user()->favoriteAlbums()->pluck('categoryid');
        $albums = Category::with(['creators'])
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

    public function datagridMyalbums(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albums = Category::with('creators')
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
            Auth::user()->favoriteAlbums()->attach($albumids, ['createtime' => time()]);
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
        // 验证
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


    public function myalbumDelete(Request $request)
    {
        // 验证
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
                $album->articles()->detach();
                $album->delete();
            }
            $issuccess = true;
        } catch (Exception $e) {
            $issuccess = false;
        }
        return response([
            'msgid' => $issuccess ? 200 : 201,
            'msg' => $issuccess ? '文集删除成功！' : '文集删除失败！',
            'errs' => [],
            'data' => [],
        ]);
    }
    public function myalbumDiscard(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbumcatalog_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albumid = $request->albumid;
        try {
            Auth::user()->favoriteAlbums()->detach($albumid);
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
        // 验证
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
            $album->articles()->attach($articleids, ["createtime" => time(), "rank" => 0]);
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
        // 验证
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
            $album->articles()->detach($articleids);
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
        // 验证
        // $res = $this->datagridCollectalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albums = Category::with(['favorites'=>function($query){
            return $query->where('creatoruuid', '=', Auth::user()->uuid);
        }, 'creators'])
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();
        $albums = array_values($albums->where('favorites', '!=', '[]')->all());
        $success = true;
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文集数据成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }

    public function datagridAlbums(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $albums = Category::with('creators')
        ->where('creatoruuid', Auth::user()->uuid)
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();

        $albums->each(function ($item, $key) {
            $item['isMine'] = true;
            return $item;
        });
        $collectAlbums = Category::with('creators')
        ->whereHas('favorites', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })
        ->where('type', 'album')
        ->orderByDesc('createtime')
        ->get();
        $collectAlbums->each(function ($item, $key) {
            $item['isMine'] = false;
            return $item;
        });
        // 连接
        $albums = $albums->push($collectAlbums)->flatten();
        $success = true;

        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文集数据成功！',
            'errs' => [],
            'data' => $albums,
        ]);
    }
    public function collectalbumDelete(Request $request)
    {
        // 验证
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
            $user->favoriteAlbums()->detach($albumids);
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
