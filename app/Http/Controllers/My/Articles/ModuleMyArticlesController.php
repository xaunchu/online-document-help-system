<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\ModuleController;
use App\Http\Controllers\Traits\Article\Trait_validate_article;
use App\Http\Controllers\Traits\Article\Trait_validate_articleById;
use App\Http\Controllers\Traits\Article\Trait_validate_articles;
use App\Http\Controllers\Traits\Article\Trait_validate_articles_id;
use App\Http\Controllers\Traits\Article\Trait_validate_articlesByIds;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachment;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachmentById;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachments;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachments_ext;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachments_id;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachments_ids;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachments_name;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachmentsByArticleid;
use App\Http\Controllers\Traits\Attachment\Trait_validate_attachmentsByIds;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_boolVar;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_existNonEmptyRows;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_keywords;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_url;
use App\Http\Controllers\Traits\User\Trait_validate_user;
use App\Http\Controllers\Traits\User\Trait_validate_userById;
use App\Http\Controllers\Traits\User\Trait_validate_users;
use App\Http\Controllers\Traits\User\Traits_validate_users_external;
use Illuminate\Http\Request;

class ModuleMyArticlesController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(53, '我的文章');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
  // 0.misc
  use Trait_validate_misc_boolVar;            // 51
  use Trait_validate_misc_keywords;           // 52
  use Trait_validate_misc_existNonEmptyRows;  // 53
  use Trait_validate_misc_url;                // 54

  // 102.tags
  // 151.users
  use Traits_validate_users_external;
  use Trait_validate_user;
  use Trait_validate_users;
  use Trait_validate_userById;
  // 901.categories
  // 902.articles
  use Trait_validate_article;
  use Trait_validate_articles;
  use Trait_validate_articleById;
  use Trait_validate_articlesByIds;
  use Trait_validate_articles_id;


  // 917.attachments
  use Trait_validate_attachment;
  use Trait_validate_attachments;
  use Trait_validate_attachmentById;
  use Trait_validate_attachmentsByIds;
  use Trait_validate_attachmentsByArticleid;
  use Trait_validate_attachments_id;
  use Trait_validate_attachments_name;
  use Trait_validate_attachments_ext;
  use Trait_validate_attachments_ids;
}
