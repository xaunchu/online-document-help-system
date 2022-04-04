<?php

namespace App\Http\Controllers\ClientAuth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Support\Facades\Auth;

class LogoutController extends Controller
{
    /** 客户端根据JWT认证登出
     * 
     * @param String $jwt 令牌。
     * @return Mix 结果。
     *      返回数据包括：
     *          1. msgid - 状态码（如下）
     *          2. appid - 子系统编号
     * 200. 原来已登入，现登出成功
     * 201. 原来已登出，现又尝试登出
     * 203. 登出失败（令牌无效）
     * 
     */
    public function action(Request $req)
    {
        // >=200
        try {
            $payload = JWT::decode($req->jwt, new Key(env('AUTH_KEY'), 'HS256'));
        } catch (Exception $e) {
            // 203 JWT 无效
            return sprintf(
                '%s(%s);',
                $req->callback,
                json_encode([
                    'msgid' => 203,
                    'appid' => env('APP_ID'),
                    'type' => 'error',
                ])
            );
        }

        // 201 原来未登录，现又尝试登出
        if (Auth::guest()) {
            return sprintf(
                '%s(%s);',
                $req->callback,
                json_encode([
                    'msgid' => 201,
                    'appid' => env('APP_ID'),
                    'type' => 'success',
                ])
            );
        }
        // 200 正常登出
        Auth::logout();
        return sprintf(
            '%s(%s);',
            $req->callback,
            json_encode([
                'msgid' => 200,
                'appid' => env('APP_ID'),
                'type' => 'success',
            ])
        );
    }
}
