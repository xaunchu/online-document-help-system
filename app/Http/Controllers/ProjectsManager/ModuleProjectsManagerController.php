<?php

namespace App\Http\Controllers\ProjectsManager;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;

class ModuleProjectsManagerController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(4, '我的');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }
}
