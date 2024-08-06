<?php

namespace App\Http\Controllers\Audits;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;

class ModuleAuditsController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(3, '审核');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
}
