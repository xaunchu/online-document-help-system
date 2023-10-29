<?php

namespace App\Http\Controllers\AuditManager;

use Illuminate\Http\Request;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AuditController extends ModuleAuditManagerController
{
    public function __construct()
    {
        parent::__construct(102, '审核文章操作');
    }

    public function action(Request $req): Response
    {
        // < 200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >= 200
        $criteria = $req->criteria;
        $articleid = $req->articleid;
        switch ($criteria) {
            case "confirm":
                Article::where('id', $articleid)
                    ->update(['status' => 'confirmed']);
                break;
            case "reject":
                Article::where('id', $articleid)
                    ->update(['status' => 'rejected']);
                break;
        }
        return $this->respond_success(200, '审核成功！')();
    }
    private function action_validate(Request $req): GResponse
    {
        if (Auth::id() != 15750) return $this->respond_error(101, '您没有权限审核')();
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
