<?php

/**
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 */

namespace App\Http\Controllers\LocalAuth;

use App\Http\Controllers\ModuleController;

class ModuleLocalAuthController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(1, '客户端认证'); // 模块编号
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
}
