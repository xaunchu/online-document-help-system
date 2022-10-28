<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\User;
use App\Models\Article;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class AuditController extends ModuleAuditManagerController
{
    public function __construct() {
        parent::__construct(102, '审核文章操作');
    }
   
    public function action(Request $req) {
        // < 200
        if($res = this.action_validate($req)){
            return $res;
        }
        // >= 200
        $criteria = $req->criteria;
        $articleid = $req->articleids;
        $article = Article::find($articleid);
        switch($criteria) {
            case "confirming":
                $article->status = "confirmed";
                break;
            case "reediting":
                $artilce->status = "reedited";
                break;
            case "rejecting":
                $article->status = "rejected";
                break;
        }
        $article->save();
        return $this->respond_process(
            200,
            '审核成功！',
            'success',
            [],
            ['articleids']
        );
        // $articles = Article::select([
        //     'id',
        //     'title',
        //     'createtime',
        // ])
        // ->orderBy('createtime', 'desc')
        // ->get();
        // return $this->respond_process(
        //     200,
        //     '获取文章状态成功！',
        //     'success',
        //     $articles,
        // );
    }
    private function action_validate(Request $req) {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        //通过验证
        return false;
    }
}
