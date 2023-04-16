<?php

namespace App\Http\Controllers\AuditManager;

use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;
use App\Models\User;
use App\Models\Article;
use Exception;

class AuditController extends ModuleAuditManagerController
{
    public function __construct() {
        parent::__construct(102, '审核文章操作');
    }
   
    public function action(Request $req) {
        // < 200
        if($res = $this->action_validate($req)){
            return $res;
        }
        // >= 200
        $criteria = $req->criteria;
        $articleid = $req->articleid;
        switch($criteria)
        {
            case "confirming":
                Article::where('id', $articleid)
                ->update(['status' => 5]);
                break;
            case "rejecting":
                Article::where('id', $articleid)
                ->update(['status' => 3]);
                break;
            case "reediting":
                Article::where('id', $articleid)
                ->update(['status' => 4]);
                break;
        }
        return $this->respond_process(
            200,
            '审核成功！',
            'success',
            [],
            ['articleids']
        );
    }
    private function action_validate(Request $req) {
        // if ($res = $this->validate_articleid_available($req)) {
        //     return $res;
        // }
        //通过验证
        return false;
    }
}
