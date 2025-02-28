<?php

namespace App\Http\Controllers\My\Albums;

use App\Http\Controllers\ModuleController;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_id;
use App\Http\Controllers\Traits\Category\Trait_validate_categories_id;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_boolVar;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_existNonEmptyRows;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_keywords;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_url;
use Illuminate\Http\Request;

class ModuleMyAlbumsController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(54, '我的文集');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
  // 0.misc
  use Trait_validate_misc_boolVar;            // 51
  use Trait_validate_misc_keywords;           // 52
  use Trait_validate_misc_existNonEmptyRows;  // 53
  use Trait_validate_misc_url;                // 54

  // 901.categories
  use Trait_validate_articles_id;
  // 902.articles
  use Trait_validate_categories_id;
}
