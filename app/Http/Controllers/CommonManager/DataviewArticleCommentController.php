<?php

namespace App\Http\Controllers\CommonManager;

use App\Http\Controllers\CommonManager\ModuleCommonManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Artcomment;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class DataviewArticleCommentController extends ModuleCommonManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文章评论');
    }
    /**
     * “我”可能以1种角色看到文章下的评论：
     * 1. 用户。
     *  可以看到所有文章评论。
     *
     * @param String $articleid 文章编号。
     *  articleid.available[1-6]
     *
     * @return Mix 结果。
     *  200. 获取文章成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $artcomments = Artcomment::with('creators')
            ->where('articleid', $req->articleid)
            ->where('fid', null)
            ->orderByDesc('createtime')
            ->get();
            $records = new Collection();
            $artcomments->each(function ($artcomment) use ($records) {
                // dd($artcomment);
                if (!$records->has($artcomment->id)) {
                    $records->put($artcomment->id, [
                        'id' => $artcomment->id,
                        'fid' => $artcomment->fid,
                        'articleid' => $artcomment->articleid,
                        'content' => $artcomment->content,
                        'creatoruuid' => $artcomment->createuuid,
                        'createtime' => $artcomment->createtime,
                        'creator' => $artcomment->creators->realname,
                        'reply_count' => Artcomment::where('fid', $artcomment->id)->count(),
                        'isMine' => $artcomment->creatoruuid == Auth::user()->uuid ? 1 : 0,
                        'replies' => Artcomment::where('fid', $artcomment->id)->count(),
                    ]);
                }
            });
            $records = $records->values()->all();
            $success = true;
        } catch (Exception $e) {
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '获取文章评论成功！',
                'success',
                $records,
                ['articleid']
            );
        } else {
            return $this->respond_process(
                201,
                '获取文章评论失败！',
                'warning',
                [],
                ['articleid']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    /**
     * “我”可能以1种角色看到文章下的评论的子评论：
     * 1. 用户。
     *  可以看到所有文章评论。
     *
     * @param String $articleid 文章编号。
     *  articleid.available[1-6]
     * @param String $commentid 评论编号。
     *  commentid.available[1-6]
     *
     * @return Mix 结果。
     *  200. 获取文章成功，且非空。
     */
    public function comment(Request $req)
    {
        // <200
        if ($res = $this->comment_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $artcomment = Artcomment::with('creators')
            ->where('articleid', $req->articleid)
            ->where('fid', $req->commentid)
            ->orderByDesc('createtime')
            ->get();
            $success = true;
        } catch (Exception $e) {
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '获取文章评论成功！',
                'success',
                $artcomment,
                ['articleid']
            );
        } else {
            return $this->respond_process(
                201,
                '获取文章评论失败！',
                'warning',
                [],
                ['articleid']
            );
        }
    }

    private function comment_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // commentid.available
        if ($res = $this->validate_commentid_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }


    /**
     * “我”可能以1种角色新建评论：
     * 1. 用户。
     *  可以新建评论。
     *
     * @param String $articleid 文章编号。
     *  articleid.available[1-5]
     * @param String $commentid 评论编号。
     *  commentid.available[1-5]
     * @param String $content 评论内容。
     *  content.available[1-5]
     *
     * @return Mix 结果。
     *  200. 返回保存的该条评论。
     */
    public function create(Request $req)
    {
        // <200
        if ($res = $this->create_validate($req)) {
            return $res;
        }

        // >=200
        $comment = new Artcomment();
        $comment->articleid = $req->articleid;
        $comment->fid = $req->commentid != null? $req->commentid : null;
        $comment->content = $req->content;
        $comment->creatoruuid = Auth::user()->uuid;
        $comment->createtime = time();
        $success = $comment->save();

        if ($success) {
            return $this->respond_process(
                200,
                '评论保存成功！',
                'success',
                [
                    'comment' => [
                        'id' => $comment->id,
                        'fid' => $comment->fid,
                        'articleid' => $comment->articleid,
                        'content' => $comment->content,
                        'creatoruuid' => $comment->creatoruuid,
                        'createtime' => $comment->createtime,
                    ],
                ],
                ['content']
            );
        } else {
            return $this->respond_process(
                201,
                '评论保存失败！',
                'warning',
                [],
                ['content']
            );
        }
    }

    private function create_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        if($req->commentid != null){
            // commentid.available
            if ($res = $this->validate_commentid_available($req)) {
                return $res;
            }
        }
        // content.available
        if ($res = $this->validate_content_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    /**
     * “我”可能以1种角色删除评论：
     * 1. 用户。
     *  可以删除自己创建评论。
     *
     * @param String $commentid 评论编号。
     *  commentid.available[1-5]
     *  commentid.controllable[31]
     *
     * @return Mix 结果。
     *  200. 返回保存的该条评论。
     */
    public function delete(Request $req)
    {
        // <200
        if ($res = $this->delete_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $comment = Artcomment::find($req->commentid);
            $comment->delete();
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '评论删除成功！',
                'success',
                [],
                ['commentid']
            );
        } else {
            return $this->respond_process(
                201,
                '评论删除失败！',
                'warning',
                [],
                ['commentid']
            );
        }
    }

    private function delete_validate(Request $req)
    {
        // commentid.available
        if ($res = $this->validate_commentid_available($req)) {
            return $res;
        }
        // commentid.controllable
        if ($res = $this->validate_commentid_controllable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
