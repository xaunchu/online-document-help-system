<?php

namespace App\Http\Controllers\AuditManager;

use App\Http\Controllers\Controller;
use App\Models\Artaudits;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ArticleFeedbackCreateController extends ModuleAuditManagerController
{
    //
    public function __construct() {
        parent::__construct(102, "审核反馈");
    }

    public function action(Request $req) {
        $feedback = new Artaudits();
        $feedback->artid = $req->articleid;
        $feedback->status = $req->status;
        $feedback->content = $req->content;
        $feedback->createtime = time();
        $feedback->creatoruuid = Auth::user()->uuid;
        
        $success = $feedback->save();

        if($success) {
            return $this->respond_process(
                200,
                "反馈提交成功",
                'success',
                [
                    'feedback' => [
                        'id' => $feedback->id,
                        'artid' => $feedback->id,
                        'status'=> $feedback->status,
                        'content' => $feedback->content,
                        'createtime' => $feedback->createtime,
                        'creatoruuid' => $feedback->creatoruuid,
                    ]
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '反馈提交失败！',
                'warning',
                [],
                []
            );
        }

    }
}
