<?php

namespace App\Http\Controllers\General\Organizations;

use App\Http\Controllers\General\ModuleGeneralController;
use App\Models\Organization;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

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
    return $this->respond_success(
      200,
      '获取测试部门列表',
      [
        'organizations' => Organization::from('organizations AS o')
          ->leftJoin('tags AS t', 'o.tagid', '=', 't.id')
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
