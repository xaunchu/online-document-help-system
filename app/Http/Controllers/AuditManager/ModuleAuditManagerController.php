<?php

namespace App\Http\Controllers\AuditManager;

use App\Http\Controllers\ModuleController;

class ModuleAuditManagerController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(3, '审核管理');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }
}
