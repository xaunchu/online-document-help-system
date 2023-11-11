<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use App\Models\Article;
use Illuminate\Http\Request;
use App\Models\Attachment;
use Exception;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;

class UploadAttachmentsController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '上传文件');
    }
    /**
     * “我”可能以1种角色上传文件：
     * 1. 用户。
     *  提交文章时添加图片文件。
     *
     * @param createtime 创建时间
     *  和文章同一创建时间，以得到文件路径
     * @param articleid 文章编号
     *  图片所在的文章编号，且必须是“我”的文章
     * @param file 文件
     */
    public function action(Request $req)
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $attachments = collect();
        try {
            $article = Article::find($req->articleid);
            $files = $req->file('file');
            if (!is_array($files)) $files = [$files];
            $files = collect($files);
            $attachments = $files->map(function (UploadedFile $file) use ($article) {
                $attachment = new Attachment();
                $attachment->articleid = $article->id;
                $attachment->name = $file->getClientOriginalName();
                $attachment->ext = $file->extension();
                $attachment->salt = rand();
                $attachment->creatoruuid = Auth::user()->uuid;
                $attachment->createtime = time();
                $attachment->modifieruuid = Auth::user()->uuid;
                $attachment->modifytime = time();
                $attachment->save();
                $file->storeAs($article->mediapath(), $attachment->filename());
                return [
                    'id' => $attachment->id,
                    'value' => $attachment->name, // 标题
                    'filename' => $attachment->filename(),
                    'ext' => $attachment->ext,
                    'createtime' => $attachment->createtime,
                    'modifytime' => $attachment->modifytime,
                ];
            });
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_success(200, '文件上传成功！', [
                'attachments' => $attachments,
            ])();
        } else {
            return $this->respond_error(201, '文件上传失败、文章提交失败！')();
        }
    }

    private function action_validate(Request $req)
    {
        // articleid

        // file.available

        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
