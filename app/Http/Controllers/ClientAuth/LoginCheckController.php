<?php

namespace App\Http\Controllers\ClientAuth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

class LoginCheckController extends Controller
{
    public static function action(Request $req)
    {
        if (
            Auth::check()
            && (Session::has('lastmodified')
                && Session::has('timeout')
                && Session::get('lastmodified') + Session::get('timeout') > time()
            )
        ) {
            // 已登录且未过期
            Session::put('lastmodified', time());
            return false;
        }
        // 根据是否是ajax，跳转回
        if ($req->ajax()) {
            return response([
                'msgid' => 250,
                'msg' => '未登录或已超时！',
                'type' => 'error',
            ]);
        } else {
            return redirect(env('MIX_SERVER_URL'));
        }
    }
}
