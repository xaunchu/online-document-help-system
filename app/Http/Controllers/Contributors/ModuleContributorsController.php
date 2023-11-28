<?php

namespace App\Http\Controllers\Contributors;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;

class ModuleContributorsController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(6, '贡献人员');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }
}
