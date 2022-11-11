<?php

namespace App\Http\Controllers\AuditManager;

use App\Http\Controllers\AuditManager\ModuleAuditManagerController;
use Illuminate\Http\Request;
use App\Modles\Article;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;


class GridArticlesResultController extends ModuleAuditManagerController
{
    public function __construct()
    {
        parent::__construct(102, '最新文章列表');
    }

    public function action(Request $req) {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
    }
}
