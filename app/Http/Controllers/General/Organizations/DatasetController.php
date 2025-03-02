<?php

namespace App\Http\Controllers\General\Organizations;

use App\Http\Controllers\General\ModuleGeneralController;
use App\Models\Category;
use App\Models\Groupuser;
use App\Models\Organization;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class DatasetController extends ModuleGeneralController
{
  public function __construct()
  {
    parent::__construct(101, '可见的部门列表');
  }
  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    // 各类群体。其他特定数据表中没有能确定用户所在部门的字段
    $orgids = Groupuser::from('groupusers AS gu')
      ->leftJoin('groups AS g', 'gu.groupid', '=', 'g.id')
      ->leftJoin('grouproles AS gr', 'g.roleid', '=', 'gr.id')
      ->leftJoin('orgclientsystems AS ocs', 'g.orgclientsystemid', '=', 'ocs.id')
      ->where([
        ['gu.uid', Auth::id()],
        ['gr.genre', 'general'],
      ])->distinct()
      ->get('ocs.orgid')->pluck('orgid');

    return $this->respond_success(
      200,
      '获取测试部门列表',
      [
        'organizations' => Organization::from('organizations AS o')
          ->leftJoin('tags AS t', 'o.tagid', '=', 't.id')
          ->leftJoin('orgclientsystems AS ocs', 'o.id', '=', 'ocs.orgid')
          ->leftJoin('tagclientsystems AS tcs', 't.id', '=', 'tcs.tagid')
          ->whereIn('o.id', $orgids)
          ->whereNotNull('ocs.id')  // 应用系统授权给部门
          ->whereNotNull('tcs.id')  // 应用系统授权给单位
          ->orderBy('t.zhname')
          ->orderBy('o.name')
          ->get([
            'o.id',
            'o.name AS orgname',
            't.zhname AS tagname',
          ]),
      ]
    )();
  }
}
