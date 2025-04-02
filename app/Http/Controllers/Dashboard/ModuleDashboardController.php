<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\ModuleController;
use App\Http\Controllers\Traits\Article\Trait_validate_article;
use App\Http\Controllers\Traits\Article\Trait_validate_articleById;
use App\Http\Controllers\Traits\Article\Trait_validate_articles;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_content;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_id;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_ids;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_isdeleted;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_islocked;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_ispublic;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_status;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_title;
use App\Http\Controllers\Traits\Article\Trait_validate_articlesByAdminuid;
use App\Http\Controllers\Traits\Article\Trait_validate_articlesByAuditoruid;
use App\Http\Controllers\Traits\Article\Trait_validate_articlesByIds;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_boolVar;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_existNonEmptyRows;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_keywords;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_url;
use App\Http\Controllers\Traits\User\Trait_validate_user;
use App\Http\Controllers\Traits\User\Trait_validate_userById;
use App\Http\Controllers\Traits\User\Traits_validate_users_external;
use Illuminate\Http\Request;

class ModuleDashboardController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(1, '首页');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
  // 0.misc
  use Trait_validate_misc_boolVar;            // 51
  use Trait_validate_misc_keywords;           // 52
  use Trait_validate_misc_existNonEmptyRows;  // 53
  use Trait_validate_misc_url;                // 54
  // 102.tags
  // 105.tagclientsystems
  // 112.grouproles
  // 151.users
  use Traits_validate_users_external;
  use Trait_validate_user;
  use Trait_validate_userById;
  // 201.organizations
  // 202.groups
  // 203.orgclientsystems
  // 204.groupusers
  // 901.categories
  // 902.articles
  use Trait_validate_article;
  use Trait_validate_articles;
  use Trait_validate_articleById;
  use Trait_validate_articlesByIds;        // 21
  use Trait_validate_articlesByAdminuid;   // 22
  use Trait_validate_articlesByAuditoruid; // 23
  use Trait_validate_articles_id;          // 51
  use Trait_validate_articles_title;       // 52
  use Trait_validate_articles_content;     // 53
  use Trait_validate_articles_status;      // 54
  use Trait_validate_articles_islocked;    // 55
  use Trait_validate_articles_ispublic;    // 56
  use Trait_validate_articles_isdeleted;   // 57
  use Trait_validate_articles_ids;
}
