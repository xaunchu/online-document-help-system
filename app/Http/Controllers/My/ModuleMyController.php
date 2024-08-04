<?php

namespace App\Http\Controllers\My;

use App\Http\Controllers\ModuleController;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_boolVar;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_existNonEmptyRows;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_keywords;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_url;
use Illuminate\Http\Request;

class ModuleMyController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(5, '我的');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
  // 0.misc
  use Trait_validate_misc_boolVar;            // 51
  use Trait_validate_misc_keywords;           // 52
  use Trait_validate_misc_existNonEmptyRows;  // 53
  use Trait_validate_misc_url;                // 54
}
