<?php

namespace App\Http\Controllers\ClientAuth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

class LoginController extends Controller
{
    /** 客户端根据JWT认证登录
     * 
     * @param String $jwt 令牌。
     * @return Mix 结果。
     *      返回数据包括：
     *          1. appid 
     * 200. 登录成功
     * 201. 切换新用户成功
     * 202. 重复登录
     * 203. 登录失败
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
        Session::put('lastmodified', time());
        Session::put('timeout', $payload->timeout);
        // 200 原来未登录，现登录成功
        if (Auth::guest()) {
            Auth::loginUsingId($payload->uid);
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
        // 202 原来正常登录，现尝试再次登录，不操作
        if ($payload->uid == Auth::id()) {
            return sprintf(
                '%s(%s);',
                $req->callback,
                json_encode([
                    'msgid' => 202,
                    'appid' => env('APP_ID'),
                    'type' => 'success',
                ])
            );
        }
        // 201 切换用户
        Auth::loginUsingId($payload->uid);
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
}
