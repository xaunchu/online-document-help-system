<?php

/**
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 */

namespace App\Http\Controllers\Profile;

use App\Http\Controllers\ModuleController;

class ModuleProfileController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(3, '个人信息');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }
}
