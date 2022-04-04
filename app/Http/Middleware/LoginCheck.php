<?php

namespace App\Http\Middleware;

use App\Http\Controllers\ClientAuth\LoginCheckController;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

class LoginCheck
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle(Request $request, Closure $next)
    {
        if (env('APP_DEBUG')) {
            if (!Auth::check() || env('MIX_UID') != Auth::id()) {
                Auth::loginUsingId(env('MIX_UID'));
            }
            return $next($request);
        }
        $req = LoginCheckController::action($request);
        if ($req) {
            return $req;
        }
        return $next($request);
    }
}
