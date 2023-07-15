<?php

namespace App\Http\Controllers\General;

use App\Models\Organization;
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
    public function action(Request $req)
    {
        // <200
        $res = $this->action_validate($req);
        if ($res) return $res;

        // >=200
        $orgids = collect([69, 70]);
        if ($orgids->isNotEmpty()) {
            return $this->respond_process(
                200,
                '获取部门列表成功！',
                'success',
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
            );
        } else {
            return $this->respond_process(
                201,
                '没有可用的部门列表！',
                'error',
                [
                    'organizations' => [],
                ]
            );
        }
    }
    private function action_validate(Request $req)
    {
        return false;
    }
}
