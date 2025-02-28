<?php

namespace App\Http\Controllers\My\Albums;

use App\Http\Controllers\CategoriesManager\GridSubCategoriesController;
use Illuminate\Http\Request;
use App\Models\Catarticle;
use App\Models\Category;
use App\Models\Article;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class DatasetController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(101, '分类树');
  }
  private function action_validate(Request $req): GResponse
  {
    // 101[error]您不是文集助手，无权查看文集分类树！
    if (
      //`groupusers[groups.roles[genre=general,name=album]]`
      Groupuser::from('groupusers AS gu')
      ->leftJoin('groups AS g', 'gu.groupid', '=', 'g.id')
      ->leftJoin('grouproles AS gr', 'g.roleid', '=', 'gr.id')
      ->where([
        ['gu.uid', Auth::id()],
        ['gr.genre', 'general'],
        ['gr.name', 'album'],
      ])->doesntExist()
    ) {
      return $this->respond_error(101, '您不是文集助手，无权查看文集分类树');
    }
    // categoryid
    //  $gres=$this->validate_($req);

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();
    // >=200
    $attachments = Catarticle::where('categoryid', $req->categoryid);
    if ($attachments->isNotEmpty()) {
      return $this->respond_success(
        200,
        '获取分类树成功，且非空！',
        [
          "attachments" => $attachments->map(function (Catarticle $attachment) {
            return [
              'id' => $attachment->id,
              'value' => $attachment->name,
              'url' => $attachment->renewImage5minute('small'),
            ];
          }),
        ]
      )();
    } else {
      return $this->respond_warning(201, '获取分类树成功，但为空！')();
    }
  }
}
