<?php

/**
 * 该文件由Xauth项目维护
 * 
 * 本表验证器和其他表的验证器之间有相互调用。
 * 但在其他项目中，相关表的验证器并不完整，因此，
 * 本文件用于满足其他系统中对不具备的验证器的需求。
 * 
 * @version 20240205
 * 增加了本文件注释
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tagclientsystem;

use GResponse;
use Illuminate\Support\Collection;

trait Traits_validate_tagclientsystems_external
{
  protected function validate_clientsystemById(int $clientsystemid, Collection $keys): ?GResponse
  {
    return null;
  }
}
