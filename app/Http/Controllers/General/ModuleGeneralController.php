<?php

namespace App\Http\Controllers\General;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;

class ModuleGeneralController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(0, '总体框架');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }
}
