<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Response;
use stdClass;

class DataviewAttachmentsController extends ModuleMineManagerController
{
    public function __construct()
    {
        parent::__construct(201, '附件列表');
    }
    public function action(Request $req): Response
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $attachments = Attachment
            ::where('articleid', $req->articleid);
        $attachments = querykeywords($attachments, ['name'], $req->keywords)
            ->orderBy('createtime', 'desc')
            ->get()
            ->map(function ($attachment) {
                $a = new stdClass();
                $a->id = $attachment->id;
                $a->value = $attachment->name;
                $a->filename = $attachment->filename();
                $a->ext = $attachment->ext;
                $a->createtime = $attachment->createtime;
                $a->modifytime = $attachment->modifytime;
                return $a;
            });
        return  $this->respond_success(
            200,
            '获取附件成功！',
            [
                'attachments' => $attachments,
            ]
        )();
    }

    private function action_validate(Request $req): GResponse
    {
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
