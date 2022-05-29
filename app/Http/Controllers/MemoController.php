<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Category;
use App\Models\Memo;
use App\Models\User;
use App\Models\Article;
use Barryvdh\Debugbar\Facades\Debugbar as DebugBar;
use Exception;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\FileBag;

class MemoController extends Controller
{
    public function memoSave(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $memo = new Memo();
        $content = $request->content;

        $lines = explode("\n", $content);
        if(strlen($lines[0])<80){
            $memo->name = $lines[0];
            $content = substr($content, strlen($lines[0]) + 1);
        }
        $memo->content = $content;
        $memo->istop = 'n';
        $memo->creatoruuid = Auth::user()->uuid;
        $memo->createtime = time();
        $memo->modifytime = time();
        $success = $memo->save();


        return response([
            'msgid' => $success == 0 ? 201 : 200,
            'msg' => $success ? '便签已保存！' : '便签保存失败！',
            'errs' => [],
            'data' => $success ? [
                'memo' => [
                    'id' => $memo->id,
                    'name' => $memo->name,
                    'content' => $memo->content,
                    'istop' => $memo->istop,
                    'creatoruuid' => $memo->creatoruuid,
                    'createtime' => $memo->createtime,
                    'modifytime' => $memo->modifytime,
                ],
            ] : [],
        ]);
    }
    /**
     * 验证器
     */
    public function memoSave_validate(Request $request)
    {

    }

    public function memoEdit(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $memo = Memo::find($request->id);
        $memo->name = $request->name;
        $success = $memo->save();

        return response([
            'msgid' => $success == 0 ? 201 : 200,
            'msg' => $success ? '便签已更新！' : '便签更新失败！',
            'errs' => [],
            'data' => $success ? [
                'memo' => [
                    'id' => $memo->id,
                    'name' => $memo->name,
                    'content' => $memo->content,
                    'istop' => $memo->istop,
                    'creatoruuid' => $memo->creatoruuid,
                    'createtime' => $memo->createtime,
                    'modifytime' => $memo->modifytime,
                ],
            ] : [],
        ]);
    }
    public function memoSettop(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $memo = Memo::find($request->id);
        Debugbar::info($memo);
        $memo->istop = $request->settop? 'y' : 'n';
        Debugbar::info($memo->istop);
        $success = $memo->save();

        return response([
            'msgid' => $success == 0 ? 201 : 200,
            'msg' => $success ? '便签已更新！' : '便签更新失败！',
            'errs' => [],
            'data' => $success ? [
                'memo' => [
                    'id' => $memo->id,
                    'name' => $memo->name,
                    'content' => $memo->content,
                    'istop' => $memo->istop,
                    'creatoruuid' => $memo->creatoruuid,
                    'createtime' => $memo->createtime,
                    'modifytime' => $memo->modifytime,
                ],
            ] : [],
        ]);
    }

    public function dataDataviewMymemos(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // >=200
        $memos = Memo::select('*')
        ->whereIn('creatoruuid', [Auth::user()->uuid])
        ->orderBy('istop')
        ->orderByDesc('modifytime')
        ->get()
        ->unique();

        return response([
            'msgid' => $memos->count() == 0 ? 201 : 200,
            'msg' => $memos->count() == 0 ? '没有便签记录！' : '获取便签数据成功！',
            'errs' => [],
            'data' => $memos,
        ]);
    }
    public function memoDelete(Request $request)
    {
        // 验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $memoid = $request->memoid;
        try{
            $memo = Memo::find($memoid);
            $memo->delete();
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }
        return response([
            'msgid' => $success == 0 ? 201 : 200,
            'msg' => $success ? '便签已删除' : '便签删除失败！',
            'errs' => [],
            'data' => [],
        ]);
    }


    public function test(Request $request){
        $article = Article::find($request->articleid);
        if($article->creatoruuid == Auth::user()->uuid){
            return response([
                'msgid' => 101,
                'msg' => '不能收藏自己的文章',
                'errs' => [],
                'data' => 0
            ]);
        }else{
            return 0;
        }
    }
}
