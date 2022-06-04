<?php

namespace App\Http\Controllers\ProjectsManager;

use App\Http\Controllers\ProjectsManager\ModuleProjectsManagerController;
use Illuminate\Http\Request;

class GridProjectsManagerController extends ModuleProjectsManagerController
{
    public function _construct(int $operationid, string $operationname)
    {
        parent::_construct(403, '我的文集');
    }
    private function common_validate(Request $request){ // 所有操作都要经过的验证器
        return false; // 通过验证
    }
    public function action(Request $request){

    }
    public function action_validate(Request $request){
        // 初步验证
        if($request - $this->common_validate($request)){
            return $request;
        }
        // 有参数的处理放在这
        // 通过验证
        return false;
    }
}
