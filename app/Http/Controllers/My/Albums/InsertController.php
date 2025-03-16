<?php

namespace App\Http\Controllers\My\Albums;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Category;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class InsertController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(113, '添加文集');
  }

  /**
   * 通用验证方法，直接返回“通过验证”的响应
   */
  private function common_validate(Request $req): GResponse
  {
    // 此处直接返回通过验证，可根据需要扩展验证逻辑
    return $this->respond_success(0, '通过验证！');
  }

  // 检测是否有权添加文集（仅验证传入的 categoryid 是否有效）
  public function can(Request $req): Response
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }

    return $this->respond_success(
      200,
      '检测是否有权添加文集成功！',
      ['can' => true]
    )();
  }

  // 表单验证（获取目标文集信息）
  private function form_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // 如果 istop 为 true，则直接返回通过验证，不进行后续验证
    $istop = $req->input('istop', false);
    if ($istop) {
      return $this->respond_success(0, '通过验证！');
    }

    // 如果不是根文集添加，则必须存在目标文集（categoryid != 0）
    if ($req->categoryid == 0) {
      return $this->respond_warning(102, '目标文集不存在！');
    }
    $category = Category::find($req->categoryid);
    if (!$category) {
      return $this->respond_warning(102, '目标文集不存在！');
    }
    $gres->setLoad('category', $category);

    return $this->respond_success(0, '通过验证！')
      ->setLoad('category', $gres->getLoad('category'));
  }


  /**
   * 获取编辑时文集的原始信息
   */
  public function form(Request $req): Response
  {
    $gres = $this->form_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }

    if ($req->categoryid == 0) {
      // 添加根文集时，初始名称为空
      return $this->respond_success(
        200,
        '获取根文集表单成功！',
        ['name' => '']
      )();
    } else {
      // 子文集：返回目标文集的名称作为提示信息
      return $this->respond_success(
        200,
        '获取文集原始信息成功！',
        ['name' => $gres->getLoad('category')->name]
      )();
    }
  }

  /**
   * 验证表单提交数据
   */
  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) {
      return $gres;
    }

    // 如果 istop 为 true，则直接返回通过验证
    $istop = $req->input('istop', false);
    if ($istop) {
      return $this->respond_success(0, '通过验证！');
    }

    if (strlen(trim($req->name)) == 0) {
      return $this->respond_err(103, '标题不能为空！');
    }
    // 如果添加子文集，目标文集必须存在；添加根文集（categoryid==0）则无需此验证
    if ($req->categoryid != 0) {
      $category = Category::find($req->categoryid);
      if (!$category) {
        return $this->respond_warning(102, '目标文集不存在！');
      }
      $gres->setLoad('category', $category);
    }
    return $this->respond_success(0, '通过验证！')
      ->setLoad('category', $gres->getLoad('category'));
  }

  /**
   * 添加或修改文集操作
   */
  public function action(Request $req): Response
  {
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }

    if ($req->categoryid == 0) {
      // 添加根文集：fid 设为 null，不涉及排序，rank 统一设为 0
      $category = new Category();
      $category->adminuid = Auth::id();
      $category->fid = null;
      $category->type = 'album';
      $category->isenable = 'y';
      $category->creatoruuid = Auth::user()->uuid;
      $category->createtime = time();
      $category->rank = 0; // 根文集统一设为 0
    } else {
      // 添加子文集：父级为目标文集ID，自动计算 rank 值
      $category = new Category();
      $category->adminuid = Auth::id();
      $category->fid = $req->categoryid;
      $category->type = 'album';
      $category->isenable = 'y';
      $category->creatoruuid = Auth::user()->uuid;
      $category->createtime = time();
      // 查询当前目标文集下的最大 rank 值
      $maxRank = Category::where('fid', $req->categoryid)->max('rank');
      // 如果没有记录，则设为 0，否则为 max + 1
      $category->rank = is_null($maxRank) ? 0 : $maxRank + 1;
    }

    $category->name = $req->name;
    $category->modifieruuid = Auth::user()->uuid;
    $category->modifytime = time();
    $success = $category->save();

    if ($success) {
      return $this->respond_success(
        200,
        '添加我的文集成功！',
        [
          'category' => [
            'id'         => 'cat_' . $category->id,
            'value'       => $category->name,
            'fid'        => $category->fid == 0 ? 0 : 'cat_' . $category->fid,
            'type'       => $category->type,
            'createtime' => $category->createtime,
            'modifytime' => $category->modifytime,
            'rank'       => $category->rank,
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '添加我的文集失败！')();
    }
  }
}
