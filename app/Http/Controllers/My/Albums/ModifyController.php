<?php

namespace App\Http\Controllers\My\Albums;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Category;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class ModifyController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(131, '修改文集');
  }

  /**
   * 通用验证方法，直接返回“通过验证”的响应
   */
  private function common_validate(Request $req): GResponse
  {
    // 此处直接返回通过验证，可根据需要扩展验证逻辑
    return $this->respond_success(0, '通过验证！');
  }

  // 检测是否有权修改文集（仅验证传入的 categoryid 是否有效）
  public function can(Request $req): Response
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }

    return $this->respond_success(
      200,
      '检测是否有权修改文集成功！',
      ['can' => true]
    )();
  }

  // 表单验证（获取目标文集信息）
  private function form_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) {
      return $gres;
    }
    // 查找要修改的文集
    $category = Category::find($req->categoryid);
    if (!$category) {
      return $this->respond_warning(102, '目标文集不存在！');
    }
    // 将查到的文集数据存入加载变量
    $gres->setLoad('category', $category);
    return $this->respond_success(0, '通过验证！')
      ->setLoad('category', $gres->getLoad('category'));
  }

  /**
   * 获取待修改文集的原始信息
   */
  public function form(Request $req): Response
  {
    $gres = $this->form_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }
    // 返回当前文集名称，供前端回显编辑
    return $this->respond_success(
      200,
      '获取文集信息成功！',
      ['name' => $gres->getLoad('category')->name]
    )();
  }

  /**
   * 验证表单提交数据（仅验证名称不为空）
   */
  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) {
      return $gres;
    }
    if (strlen(trim($req->name)) == 0) {
      return $this->respond_err(103, '标题不能为空！');
    }
    // 查找要修改的文集
    $category = Category::find($req->categoryid);
    if (!$category) {
      return $this->respond_warning(102, '目标文集不存在！');
    }
    $gres->setLoad('category', $category);
    return $this->respond_success(0, '通过验证！')
      ->setLoad('category', $gres->getLoad('category'));
  }

  /**
   * 修改文集操作，只修改文集名称（其他属性保持不变）
   */
  public function action(Request $req): Response
  {
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }

    $category = $gres->getLoad('category');
    // 更新名称、修改者和修改时间
    $category->name = $req->name;
    $category->modifieruuid = Auth::user()->uuid;
    $category->modifytime = time();
    $success = $category->save();

    if ($success) {
      return $this->respond_success(
        200,
        '修改我的文集成功！',
        [
          'category' => [
            // 返回前端时统一转换 id 和 fid 格式
            'id'         => 'cat_' . $category->id,
            'name'       => $category->name,
            'fid'        => $category->fid == 0 ? 0 : 'cat_' . $category->fid,
            'type'       => $category->type,
            'createtime' => $category->createtime,
            'modifytime' => $category->modifytime,
            'rank'       => $category->rank,
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '修改我的文集失败！')();
    }
  }
}
