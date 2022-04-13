<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Tip;
use App\Models\User;
use App\Models\Article;
use Barryvdh\Debugbar\Facades\Debugbar as DebugBar;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\FileBag;

class TipsController extends Controller
{
    public function tipSave(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $tip = new Tip();
        $tip->content = $request->content;
        $tip->creatoruuid = Auth::user()->uuid;
        $tip->createtime = time();
        $tip->modifytime = time();
        $success = $tip->save();

        
        return response([
            'msgid' => $success == 0 ? 201 : 200,
            'msg' => $success ? '便签已保存！' : '便签保存失败！',
            'errs' => [],
            'data' => $success ? [
                'tip' => [
                    'id' => $tip->id,
                    'content' => $tip->content,
                    'creatoruuid' => $tip->creatoruuid,
                    'createtime' => $tip->createtime,
                    'modifytime' => $tip->modifytime,
                ],
            ] : [],
        ]);
    }
    /**
     * 验证器
     */
    public function tipSave_validate(Request $request)
    {

    }

    public function tipEdit(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $tip = Tip::find($request->id);
        $tip->content = $request->content;
        $success = $tip->save();

        
        return response([
            'msgid' => $success == 0 ? 201 : 200,
            'msg' => $success ? '便签已更新！' : '便签更新失败！',
            'errs' => [],
            'data' => $success ? [
                'tip' => [
                    'id' => $tip->id,
                    'content' => $tip->content,
                    'creatoruuid' => $tip->creatoruuid,
                    'createtime' => $tip->createtime,
                    'modifytime' => $tip->modifytime,
                ],
            ] : [],
        ]);
    }

    public function dataDataviewMytips(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('id');
        // >=200
        $records = DB::table('tips')
        ->whereIn('creatoruuid', [Auth::user()->uuid])
        ->select([
            'tips.id as id',
            'tips.content as value',
            'tips.creatoruuid as creatoruuid',
            'tips.createtime as createtime',
            'tips.modifytime as modifytime',
        ])
        ->orderByDesc("createtime")
        ->get()
        ->unique();
        
        $tips = array();

        foreach ($records as $key => $value) {
            array_push($tips, $value);
        }

        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取便签数据成功！',
            'errs' => [],
            'data' => $tips,
        ]);
    }
    public function tipDelete(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $tipid = $request->tipid;
        try{
            $tip = Tip::find($tipid);
            $tip->delete();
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
        $user = Auth::user();
        return $user->collectAlbum()->attach(12, ['collecttime' => time()]);
    }
}
