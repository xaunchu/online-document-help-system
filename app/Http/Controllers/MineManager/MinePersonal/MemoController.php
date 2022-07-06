<?php

namespace App\Http\Controllers\MineManager\MinePersonal;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Memo;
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

class MemoController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '我的主页的便签操作');
    }
    /**
     * “我”可能以1种角色看到便签：
     * 1. 用户。
     *  可以看到自己的所有便签。
     *
     * @return Mix 结果。
     *  200. 获取便签集合成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $memos = Memo::select('*')
        ->whereIn('creatoruuid', [Auth::user()->uuid])
        ->orderBy('istop')
        ->orderByDesc('modifytime')
        ->get()
        ->unique();


        if ($memos->count() != 0) {
            return $this->respond_process(
                200,
                '获取便签数据成功！',
                'success',
                $memos,
                []
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的便签记录！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }

    /**
     * “我”可能以1种角色查找便签：
     * 1. 用户。
     *  可以查找自己的所有便签。
     *
     * @return Mix 结果。
     *  200. 获取便签成功，且非空。
     */
    public function search(Request $req)
    {
        // <200
        if ($res = $this->search_validate($req)) {
            return $res;
        }

        // >=200
        $memo = Memo::find($req->memoid)->get();


        if ($memo->count() != 0) {
            return $this->respond_process(
                200,
                '获取便签数据成功！',
                'success',
                $memo,
                []
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的便签记录！',
                'warning',
                [],
                []
            );
        }
    }

    private function search_validate(Request $req)
    {
        // 通过验证
        return false;
    }

    /**
     * “我”可能以1种角色保存便签：
     * 1. 用户。
     *  可以保存为自己的便签。
     *
     * @param String $content 便签内容。
     *  content.available[1-5]
     *
     * @return Mix 结果。
     *  200. 返回保存的该条便签。
     */
    public function create(Request $req)
    {
        // <200
        if ($res = $this->create_validate($req)) {
            return $res;
        }

        // >=200
        $memo = new Memo();
        $content = $req->content;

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

        if ($success) {
            return $this->respond_process(
                200,
                '便签保存成功！',
                'success',
                [
                    'memo' => [
                        'id' => $memo->id,
                        'name' => $memo->name,
                        'content' => $memo->content,
                        'istop' => $memo->istop,
                        'creatoruuid' => $memo->creatoruuid,
                        'createtime' => $memo->createtime,
                        'modifytime' => $memo->modifytime,
                    ],
                ],
                ['content']
            );
        } else {
            return $this->respond_process(
                201,
                '便签保存失败！',
                'warning',
                [],
                ['content']
            );
        }
    }

    private function create_validate(Request $req)
    {
        // content.available
        if ($res = $this->validate_content_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    /**
     * “我”可能以1种角色编辑便签：
     * 1. 用户。
     *  可以编辑属于自己的便签。
     *
     * @param String $memoid 便签编号。
     *  memoid.available[1-5]
     * @param String $name 便签名字。
     *  name.available[1-5]
     * @return Mix 结果。
     *  200. 返回保存的该条便签。
     */
    public function edit(Request $req)
    {
        // <200
        if ($res = $this->edit_validate($req)) {
            return $res;
        }

        // >=200
        $memo = Memo::find($req->memoid);
        $content = $req->content;

        $lines = explode("\n", $content);
        if(strlen($lines[0])<80){
            $memo->name = $lines[0];
            $content = substr($content, strlen($lines[0]) + 1);
        }
        $memo->content = $content;
        $success = $memo->save();

        if ($success) {
            return $this->respond_process(
                200,
                '便签更新成功！',
                'success',
                [
                    'memo' => [
                        'id' => $memo->id,
                        'name' => $memo->name,
                        'content' => $memo->content,
                        'istop' => $memo->istop,
                        'creatoruuid' => $memo->creatoruuid,
                        'createtime' => $memo->createtime,
                        'modifytime' => $memo->modifytime,
                    ],
                ],
                ['memoid', 'content']
            );
        } else {
            return $this->respond_process(
                201,
                '便签更新失败！',
                'warning',
                [],
                ['memoid', 'content']
            );
        }
    }

    private function edit_validate(Request $req)
    {
        // memoid.available
        if ($res = $this->validate_memoid_available($req)) {
            return $res;
        }
        // memoid.controllable
        if ($res = $this->validate_memoid_controllable($req)) {
            return $res;
        }
        // content.available
        if ($res = $this->validate_content_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    /**
     * “我”可能以1种角色指置顶便签：
     * 1. 用户。
     *  可以置顶属于自己的便签。
     *
     * @param String $memoid 便签编号。
     *  memo.available[1-5]
     * @param String $setTop 置顶/取消置顶。
     *  0 - 取消置顶
     *  1 - 置顶
     * @return Mix 结果。
     *  200. 返回保存的该条便签。
     */
    public function setTop(Request $req)
    {
        // <200
        if ($res = $this->setTop_validate($req)) {
            return $res;
        }

        // >=200
        $memo = Memo::find($req->memoid);
        if($memo->istop == 'y'){
            $memo->istop = 'n';
        }else{
            $memo->istop = 'y';
        };
        $success = $memo->save();

        if ($success) {
            return $this->respond_process(
                200,
                '便签更新成功！',
                'success',
                [
                    'memo' => [
                        'id' => $memo->id,
                        'name' => $memo->name,
                        'content' => $memo->content,
                        'istop' => $memo->istop,
                        'creatoruuid' => $memo->creatoruuid,
                        'createtime' => $memo->createtime,
                        'modifytime' => $memo->modifytime,
                    ],
                ],
                ['memoid', 'setTop']
            );
        } else {
            return $this->respond_process(
                201,
                '便签更新失败！',
                'warning',
                [],
                ['memoid', 'setTop']
            );
        }
    }

    private function setTop_validate(Request $req)
    {
        // memoid.available
        if ($res = $this->validate_memoid_available($req)) {
            return $res;
        }
        // memoid.controllable
        if ($res = $this->validate_memoid_controllable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    public function delete(Request $req)
    {
        // <200
        if ($res = $this->delete_validate($req)) {
            return $res;
        }

        // >=200
        $memoid = $req->memoid;
        try{
            $memo = Memo::find($memoid);
            $memo->delete();
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '便签删除成功！',
                'success',
                [
                    'memo' => [
                        'id' => $memo->id,
                        'name' => $memo->name,
                        'content' => $memo->content,
                        'istop' => $memo->istop,
                        'creatoruuid' => $memo->creatoruuid,
                        'createtime' => $memo->createtime,
                        'modifytime' => $memo->modifytime,
                    ],
                ],
                ['memoid']
            );
        } else {
            return $this->respond_process(
                201,
                '便签删除失败！',
                'warning',
                [],
                ['memoid']
            );
        }
    }

    private function delete_validate(Request $req)
    {
        // memoid.available
        if ($res = $this->validate_memoid_available($req)) {
            return $res;
        }
        // memoid.controllable
        if ($res = $this->validate_memoid_controllable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
