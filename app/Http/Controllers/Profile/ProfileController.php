<?php

/**
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 */

namespace App\Http\Controllers\Profile;

use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ProfileController extends ModuleProfileController
{
  public function __construct()
  {
    parent::__construct(1, '个人信息');
  }
  private function common_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    // if (Auth::check()) {
    //   return $this->respond_success(
    //     200,
    //     '获取个人信息成功！',
    //     [
    //       'name' => Auth::user()->name,
    //       'realname' => Auth::user()->realname,
    //     ]
    //   )();
    // } else {
    //   return $this->respond_warning(201, '尚未登录！')();
    // }
    if (Auth::check()) {
        $user = Auth::user();
        
        // 调试信息数组
        $debugInfo = [];
        $debugInfo['step1'] = '用户已登录，用户ID: ' . $user->id;
        
        // 查询用户所属的所有群体及其角色
        $userGroups = DB::table('groupusers')
            ->join('groups', 'groupusers.groupid', '=', 'groups.id')
            ->join('grouproles', 'groups.roleid', '=', 'grouproles.id')
            ->where('groupusers.uid', $user->id)
            ->select('groups.*', 'grouproles.genre', 'grouproles.name as rolename')
            ->get();
        
        $debugInfo['step2'] = '查询到 ' . $userGroups->count() . ' 个群体';
        $debugInfo['userGroups_raw'] = $userGroups->toArray();
        
        // 整理用户的所有角色
        $roles = $userGroups->map(function($group) {
            return [
                'groupId' => $group->id,
                'groupName' => $group->name ?? '',
                'genre' => $group->genre,
                'role' => $group->rolename,
            ];
        });
        
        $debugInfo['step3'] = '整理后的角色数组';
        $debugInfo['roles'] = $roles->toArray();
        
        // 查询用户作为管理员的分类
        $managedCategories = DB::table('categories')
            ->where('adminuid', $user->id)
            ->select('id', 'name', 'type')
            ->get();
        
        $debugInfo['step4'] = '查询到 ' . $managedCategories->count() . ' 个管理的分类';
        $debugInfo['managedCategories'] = $managedCategories->toArray();
        
        // 查询用户作为作者的文章
        $authoredArticles = DB::table('articles')
            ->where('adminuid', $user->id)
            ->count();
        
        $debugInfo['step5'] = '作为作者的文章数: ' . $authoredArticles;
        
        // 查询用户作为审核员的文章
        $auditingArticles = DB::table('articles')
            ->where('auditoruid', $user->id)
            ->where('status', 'applied')
            ->count();
        
        $debugInfo['step6'] = '待审核的文章数: ' . $auditingArticles;
        
        // 保持向后兼容：realname 和 name 在顶层
        return $this->respond_success(200, '获取个人信息成功！', [
            'name' => $user->name,
            'realname' => $user->realname,
            'uuid' => $user->uuid ?? $user->id,
            // 扩展的权限信息（可选，前端可以逐步适配）
            'permissions' => [
                'groups' => $roles,
                'managedCategories' => $managedCategories,
                'authoredArticlesCount' => $authoredArticles,
                'auditingArticlesCount' => $auditingArticles,
            ],
            // 🔍 调试信息（开发模式下显示）
            'debug' => config('app.debug') ? $debugInfo : null,
        ])();
    } else {
        return $this->respond_warning(201, '尚未登录!')();
    }
  }
}
