<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Models\Category;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class GridAlbumController extends ModuleDiscoveryManagerController
{
    public function __construct()
    {
        parent::__construct(102, '最新文集列表');
    }

    public function action(Request $req) {
        $album = Category::select([
            'id',
            'name',
            'createtime',
        ])
        ->where([
            ['type', 'album'],
            ['isoffical', 'y']
        ])
        ->get();
        return $this->respond_process(
            200,
            '获取文集成功！',
            'success',
            $album
        );
    }
}
