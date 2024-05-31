<?php

namespace App\Http\Controllers\General;

use App\Models\Organization;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MenuItemOrganizationsController extends ModuleGeneralController
{
    public function __construct()
    {
        parent::__construct(101, '可见的部门列表');
    }
    public function default(Request $req)
    {
        $this->setMyCookie('orgid', $req->orgid);
    }
    public function action(Request $req): Response
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $orgids = collect([69, 70]);
        if ($orgids->isNotEmpty()) {
            return $this->respond_success(
                200,
                '获取部门列表成功！',
                [
                    'default' => $this->getMyCookie('orgid'),
                    'organizations' =>
                    Organization::from('organizations AS o')
                        ->leftJoin('tags AS t', 'o.tagid', '=', 't.id')
                        ->select([
                            'o.id',
                            'o.name AS orgname',
                            't.zhname AS tagname',
                        ])
                        ->whereIn('o.id', $orgids)
                        ->distinct()
                        ->orderBy('o.name')
                        ->get()
                ]
            )();
        } else {
            return $this->respond_warning(201, '没有可用的部门列表！')();
        }
    }
    private function action_validate(Request $req): GResponse
    {
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
