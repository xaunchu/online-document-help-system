<?php

/**
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 */

namespace App\Http\Controllers\LocalAuth;

use Exception;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

trait Trait_deAccess
{
  public function deAccess(?string $token, string $authkey)
  {
    if (empty($token)) return null;
    $algo = 'HS256';
    try {
      $payload = JWT::decode($token, new Key($authkey, $algo));
    } catch (Exception $e) {
      $payload = null;
    }
    return $payload;
  }
}
