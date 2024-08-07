<?php

namespace App\Http\Controllers\Audits\Artaudits;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Artaudit;
use App\Models\Article;
use App\Models\User;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Throwable;

class InsertController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(102, "审核反馈");
  }

  private function action_validate(Request $req): GResponse
  {
    // articleid
    // status 
    if (!in_array($req->status, ['confirmed', 'rejected', 'reediting'])) {
      return $this->respond_error(2, '状态取值错误！');
    }
    // content 

    // trylast
    $lastaudit = Artaudit::where('articleid', $req->articleid)
      ->orderByDesc('createtime')
      ->first();

    // 101[error]您不是文章所在单位的文章审核员，无权查看文章！
    // 102[error]该文章既非指定您来审核，也不是待审核文章，您也从未参与过审核，无权查看！
    // 103[error]该文章是特约稿件，您无权审核！
    // 104[error]状态为不通过时，审核意见不能为空！
    $content = trim($req->content);
    if ($req->status != 'confirmed' && empty($content)) {
      return $this->respond_error(104, '状态为不通过时，审核意见不能为空！');
    }
    // 105[error]与上一次审核状态相同，您必须勾选“尝试修改最后审核”！
    if (!$req->trylast && !empty($lastaudit) && $req->status == $lastaudit->status) {
      return $this->respond_error(105, '与上一次审核状态相同，您必须勾选“尝试修改最后审核”！');
    }
    // 106[error]上一次审核并非您作出，无权修改上一次审核！
    if ($req->trylast && !empty($lastaudit) && $lastaudit->creatoruuid != Auth::user()->uuid) {
      return $this->respond_error(106, '上一次审核并非您作出，无权修改上一次审核！');
    }
    // 107[error]尝试修改最后审核时，状态必须相同！
    if ($req->trylast && (empty($lastaudit) || $req->status != $lastaudit->status)) {
      return $this->respond_error(107, '尝试修改最后审核时，状态必须相同！');
    }

    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('lastaudit', $lastaudit);
  }
  public function action(Request $req): Response
  {
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    if ($req->trylast) {
      $artaudit = $gres->getLoad('lastaudit');
      $artaudit->content = $req->content;
      $artaudit->createtime = time();
      DB::beginTransaction();
      try {
        $success1 = $artaudit->save();
        $article = $artaudit->article;
        $article->modifytime = time();
        $article->modifieruuid = Auth::user()->uuid;
        $success2 = $article->save();
        if (!$success1 || !$success2) throw new Throwable("修改审核失败！");
        DB::commit(); // 提交
        // 200[success]修改审核成功！
        return $this->respond_success(
          200,
          '修改审核成功！',
          [
            'article' => [
              // 'id' => $artaudit->article->id,
              'title' => $artaudit->article->title,
              'status' => $artaudit->article->status,
              'statusname' => Article::statuses[$artaudit->article->status],
              'modifytime' => $artaudit->article->modifytime,
              'adminuid' => $artaudit->article->adminuid,
              'adminname' => $artaudit->article->admin->name,
              'adminrealname' => $artaudit->article->admin->realname,
              'tagzhname' => $artaudit->article->admin->tagzhname,
            ],
            'artaudit' => [
              'id' => $artaudit->id,
              'status' => $artaudit->status,
              'statusname' => Artaudit::statuses[$artaudit->status],
              'creatorrealname' => User::where('uuid', $artaudit->creatoruuid)->first()->realname,
              'createtime' => $artaudit->createtime,
            ],
          ]
        )();
      } catch (Throwable $e) {
        DB::rollBack();
        // 201[error]修改审核失败！
        return $this->respond_error(201, '修改审核失败！')();
        // throw $e;
      }
    } else {
      $artaudit = new Artaudit();
      $artaudit->articleid = $req->articleid;
      $artaudit->status = $req->status;
      $artaudit->content = $req->content;
      $artaudit->createtime = time();
      $artaudit->creatoruuid = Auth::user()->uuid;
      DB::beginTransaction();
      try {
        $success1 = $artaudit->save();
        if ($success1) {
          $article = $artaudit->article;
          $article->status = $req->status;
          $article->modifytime = time();
          $article->modifieruuid = Auth::user()->uuid;
          $success2 = $article->save();
          if ($success2) {
            DB::commit();
            // 202[success]新增审核成功！
            return $this->respond_success(
              201,
              '新增审核成功！',
              [
                'article' => [
                  // 'id' => $artaudit->article->id,
                  'title' => $artaudit->article->title,
                  'status' => $artaudit->article->status,
                  'statusname' => Article::statuses[$artaudit->article->status],
                  'modifytime' => $artaudit->article->modifytime,
                  'adminuid' => $artaudit->article->adminuid,
                  'adminname' => $artaudit->article->admin->name,
                  'adminrealname' => $artaudit->article->admin->realname,
                  'tagzhname' => $artaudit->article->admin->tagzhname,
                ],
                'artaudit' => [
                  'id' => $artaudit->id,
                  'status' => $artaudit->status,
                  'statusname' => Artaudit::statuses[$artaudit->status],
                  'creatorrealname' => User::where('uuid', $artaudit->creatoruuid)->first()->realname,
                  'createtime' => $artaudit->createtime,
                ],
              ]
            )();
          }
        }
        throw new Throwable("新增审核失败！");
      } catch (Throwable $e) {
        DB::rollBack();
        // 203[error]新增审核失败！
        return $this->respond_error(202, '新增审核失败！')();
      }
    }
  }
}
