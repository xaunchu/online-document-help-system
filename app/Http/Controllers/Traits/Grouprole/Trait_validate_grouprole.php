<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20240712
 */

namespace App\Http\Controllers\Traits\Grouprole;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Grouprole;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_grouprole
{
  use Trait_common;
  abstract protected function validate_clientsystemById(int $clientsystemid, Collection $keys): ?GResponse;
  static
    $grouproles1_default = 'grouproles1_default';
  protected function validate_grouprole(Grouprole $grouprole, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = Grouprole::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // clientsystemById
    $gres_clientsystemById = $this->validate_clientsystemById($grouprole->clientsystemid, $keys);
    if ($gres_clientsystemById && !$gres_clientsystemById->issuccess()) {
      return $gres_clientsystemById;
    }

    // 5
    return $this->respond_success(0, '单个群体类型验证成功！');
  }
}
