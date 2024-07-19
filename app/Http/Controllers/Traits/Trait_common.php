<?php

/**
 * 该文件由Xauth项目维护
 * 用作被普通验证类使用。
 * 
 * @version 20230712
 * 启用GResponse类型
 * @version 20230622
 * 删除msgid()，新增respond_success(), respond_warning()和respond_error()函数。
 * @version 20230611
 * 增加了 msgid(),respond_arghas(),respond_validate()三个抽象类。
 * 
 */

namespace App\Http\Controllers\Traits;

use GResponse;
use Illuminate\Contracts\Support\MessageBag;

trait Trait_common
{
  abstract protected function respond_arghas(int $msgid, string $argname): GResponse;
  abstract protected function respond_validate(MessageBag $errs): GResponse;
  abstract protected function respond_success(int $msgid, string $msg, array $data = []): GResponse;
  abstract protected function respond_warning(int $msgid, string $msg, array $data = []): GResponse;
  abstract protected function respond_error(int $msgid, string $msg, array $data = []): GResponse;
}
