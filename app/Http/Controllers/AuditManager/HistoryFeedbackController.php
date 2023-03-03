<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\Article;
use App\Models\Artaudits;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class HistoryFeedbackController extends ModuleAuditManagerController
{
    //
    public function __construct() {
        parent::__construct(102, "获取历史反馈");
    }

    public function action(Request $req) {
        $feedbacks = Artaudits::where("artid", "=", $req->articleid)
        ->orderBy("createtime", "desc")
        ->get();

        foreach($feedbacks as $value) {
            $value->creatorrealname = $value->creator()->first()->realname;
            $value->createrealtime = date('Y-m-d h:i:s', $value->createtime);
        }
        
        return $this->respond_process(
            200,
            '获取历史反馈成功！',
            'success',
            [
                'artid' => $req->articleid,
                'content' => $feedbacks,
            ],
            []
        );
        
    }
}
