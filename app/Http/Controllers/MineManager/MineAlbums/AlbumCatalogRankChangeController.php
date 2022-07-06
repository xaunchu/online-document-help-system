<?php

namespace App\Http\Controllers\MineManager\MineAlbums;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class AlbumCatalogRankChangeController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文集添加文章');
    }
    /**
     * “我”可能以1种角色移动排序：
     * 1. 用户。
     *  可以为自己的文集添加新的文章。
     *
     * @param albumid 文集编号。
     * albumid.available[1-5]
     * albumid.controllable[31]
     * @param start 起始编号。
     * start.available[1-3]
     * @param target 目标编号。
     * target.available[1-3]
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $albumid = $req->albumid;
        $start = $req->start;
        $target = $req->target;
        try {
            // 排序小的在前，要保证rank不能重复，否则处理顺序会有影响，要使用事务
            // 一旦你使用了transaction， 就不必担心手动回滚或提交的问题
            DB::transaction(function() use ($albumid, $start, $target) {
                $id = DB::table('catarticles')
                    ->where('categoryid', '=', $albumid)
                    ->where('rank', '=', $start)
                    ->get()->pluck('id')[0];
                if($start < $target){ // 向后移动
                    // 如果target为最大值，代表移动到最后，target赋值为最大rank值
                    if($target == 2147483647){
                        $target = DB::table('catarticles')->where('categoryid', '=', $albumid)->max('rank');
                    }
                    // 大于原start、小于等于原target的全部rank--
                    DB::table('catarticles')
                    ->where('categoryid', '=', $albumid)
                    ->where('rank', '>', $start)
                    ->where('rank', '<=', $target)
                    ->decrement('rank');
                }else{ // 向前移动
                    // 小于原start、大于等于原target的全部rank++
                    DB::table('catarticles')
                    ->where('categoryid', '=', $albumid)
                    ->where('rank', '<', $start)
                    ->where('rank', '>=', $target)
                    ->increment('rank');
                }
                // start 行的 rank <- target 行的 rank
                DB::table('catarticles')
                ->where('categoryid', '=', $albumid)
                ->where('id', '=', $id)
                ->update(['rank' => $target]);
            });
            $success = true;
        } catch (Exception $e) {
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '移动文章顺序成功！',
                'success',
                [],
                ['albumid', 'articleids']
            );
        } else {
            return $this->respond_process(
                201,
                '移动文章顺序失败！',
                'warning',
                [],
                ['albumid', 'articleids']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // albumid.available
        if ($res = $this->validate_albumid_available($req)) {
            return $res;
        }
        // albumid.controllable
        if ($res = $this->validate_albumid_controllable($req)) {
            return $res;
        }
        // start.available
        if ($res = $this->validate_start_available($req)) {
            return $res;
        }
        // target.available
        if ($res = $this->validate_target_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
