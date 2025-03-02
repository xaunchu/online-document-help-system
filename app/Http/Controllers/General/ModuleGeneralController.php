<?php

namespace App\Http\Controllers\General;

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
use App\Http\Controllers\Traits\Group\Trait_validate_group;
use App\Http\Controllers\Traits\Group\Trait_validate_groupById;
use App\Http\Controllers\Traits\Grouprole\Trait_validate_grouprole;
use App\Http\Controllers\Traits\Grouprole\Trait_validate_grouproleById;
use App\Http\Controllers\Traits\Groupuser\Trait_validate_groupuser;
use App\Http\Controllers\Traits\Groupuser\Trait_validate_groupuserById;
use App\Http\Controllers\Traits\Groupuser\Trait_validate_groupusers;
use App\Http\Controllers\Traits\Groupuser\Trait_validate_groupusersByGroupid;
use App\Http\Controllers\Traits\Groupuser\Trait_validate_groupusersByIds;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_boolVar;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_existNonEmptyRows;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_keywords;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_url;
use App\Http\Controllers\Traits\Organization\Trait_validate_organization;
use App\Http\Controllers\Traits\Organization\Trait_validate_organizationById;
use App\Http\Controllers\Traits\Orgclientsystem\Trait_validate_orgclientsystem;
use App\Http\Controllers\Traits\Orgclientsystem\Trait_validate_orgclientsystemById;
use App\Http\Controllers\Traits\Orgclientsystem\Trait_validate_orgclientsystems;
use App\Http\Controllers\Traits\Orgclientsystem\Trait_validate_orgclientsystemsByOrgid;
use App\Http\Controllers\Traits\Tag\Trait_validate_tag;
use App\Http\Controllers\Traits\Tag\Trait_validate_tagById;
use App\Http\Controllers\Traits\Tag\Traits_validate_tags_external;
use App\Http\Controllers\Traits\Tagclientsystem\Trait_validate_tagclientsystems;
use App\Http\Controllers\Traits\Tagclientsystem\Trait_validate_tagclientsystemsByTagid;
use App\Http\Controllers\Traits\Tagclientsystem\Traits_validate_tagclientsystems_external;
use App\Http\Controllers\Traits\User\Trait_validate_user;
use App\Http\Controllers\Traits\User\Trait_validate_userById;
use App\Http\Controllers\Traits\User\Trait_validate_users;
use App\Http\Controllers\Traits\User\Traits_validate_users_external;
use Illuminate\Http\Request;

class ModuleGeneralController extends ModuleController
{
  public function __construct(int $operationid, string $operationname)
  {
    parent::__construct(0, '总体框架');
    $this->operationid = $operationid;
    $this->operationname = $operationname;
  }
  // 0.misc
  use Trait_validate_misc_boolVar;            // 51
  use Trait_validate_misc_keywords;           // 52
  use Trait_validate_misc_existNonEmptyRows;  // 53
  use Trait_validate_misc_url;                // 54

  // 102.tags
  use Traits_validate_tags_external;
  use Trait_validate_tag;
  use Trait_validate_tagById;
  // 105.tagclientsystems
  use Traits_validate_tagclientsystems_external;
  use Trait_validate_tagclientsystems;
  use Trait_validate_tagclientsystemsByTagid;
  // 112.grouproles
  use Trait_validate_grouprole;
  use Trait_validate_grouproleById;
  // 151.users
  use Traits_validate_users_external;
  use Trait_validate_user;
  use Trait_validate_users;
  use Trait_validate_userById;
  // 201.organizations
  use Trait_validate_organization;
  use Trait_validate_organizationById;
  // 202.groups
  use Trait_validate_group;
  use Trait_validate_groupById;
  // 203.orgclientsystems
  use Trait_validate_orgclientsystem;
  use Trait_validate_orgclientsystems;
  use Trait_validate_orgclientsystemById;
  use Trait_validate_orgclientsystemsByOrgid;
  // 204.groupusers
  use Trait_validate_groupuser;
  use Trait_validate_groupusers;
  use Trait_validate_groupuserById;
  use Trait_validate_groupusersByIds;
  use Trait_validate_groupusersByGroupid;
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
