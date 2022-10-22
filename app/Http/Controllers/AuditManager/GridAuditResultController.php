<?php

namespace App\Http\Controllers\AuditManager;

use App\Http\Controllers\AuditManager\ModuleAuditManagerController;
use App\Models\Article;
use App\Models\User;
use Illuminate\Http\Request;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class GridAuditResultController extends ModuleAuditManagerController
{
    //
    public function __contruct() {
        parent::__contruct(102, '文章状态筛选结果');
    }
    public function action(Request $req) {
        // < 200
        if ($res = $this->action_validate($req)) {
            return $res;
        }
        // >= 200
        $criteria = $req->criteria != null ? $req->criteria : "createtime";
        $articles = Article::select([
            'id',
            'title',
            'createtime',
        ])
            ->where([
                ['isdeleted', 'n'],
                ['status', $criteria],
            ])
            ->orderBy('createtime', 'desc')
            ->limit(20)
            ->get();
        return $this->respond_process(
            200,
            '获取审核文章成功！',
            'success',
            $articles,
            ['criteria'],
        );
    }
    private function action_validate(Request $req)
    {
        // criteria.available
        if ($res = $this->validate_criteria_available($req)) {
            return $res;
        }
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
