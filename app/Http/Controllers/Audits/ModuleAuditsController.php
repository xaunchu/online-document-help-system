<?php

namespace App\Http\Controllers\Audits;

use App\Http\Controllers\ModuleController;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_boolVar;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_existNonEmptyRows;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_keywords;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_url;
use Illuminate\Http\Request;

class ModuleAuditsController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(3, '审核');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
  // 0.misc
  use Trait_validate_misc_boolVar;
  use Trait_validate_misc_keywords;
  use Trait_validate_misc_existNonEmptyRows;
  use Trait_validate_misc_url;

  // 102.tag
}
