<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20231212
 * 增加了局部变量$vid=53
 * @version 20230712
 */

namespace App\Http\Controllers\Traits\Misc;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Msg;

trait Trait_validate_misc_existNonEmptyRows
{
  use Trait_common;
  protected function validate_misc_existNonEmptyRows(Request $req, string $paraname = 'rowsText', string $paralabel = '文本', int $nCommas = 0): GResponse
  {
    $nCommas = intval($nCommas);
    // 1.必须
    $vid = 53;
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid))->getMsgid(), $paralabel);
    }

    $rules = [
      $paraname => [
        'bail',
        // 2.非空
        'required',
        // 3.字符串
        'string',
        // 4.长度1-65535
        'between:1,65535',
        function ($attribute, $texts, $fail) use ($nCommas, $vid) {
          // 5.非空白行记录非空
          $nonEmptyRows = Str
            ::of($texts)            // 转成Str对象
            ->replace("\n", ';')    // 换行符替换为分号
            ->explode(';')          // 根据分号分割成集合
            ->reject(function ($row) { // 删除空白行
              $row = trim($row);
              return empty($row);
            });
          if ($nonEmptyRows->isEmpty()) {
            $fail((new Msg(5, $vid, 0, '非空白行记录不能为空！'))->getFailmsg());
            return;
          }
          // 6.逗号分隔的信息不能空
          if (!$nonEmptyRows->every(function ($row) use ($nCommas) {
            $tmp = explode(',', $row);
            if (count($tmp) != $nCommas + 1) return false; // 逗号数不匹配
            for ($i = 0; $i < count($tmp); $i++) {      // 所有逗号分隔的数据除去两侧空白符后非空
              $x = trim($tmp[$i]);
              if (empty($x)) return false;
            }
            return true;
          })) {
            $fail((new Msg(6, $vid, 0, '行内逗号分隔的信息量不匹配，或者数据不能空白！'))->getFailmsg());
            return;
          }
        }
      ],
    ];
    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, 0, '参数（:attribute）不能空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, 0, '参数 (:attribute) 必须是字符串！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(4, $vid, 0, '参数 (:attribute) 长度必须是1-65535！'))->getFailmsg(),
    ];
    $attributes = [
      $paraname => $paralabel,
    ];
    $validator = Validator::make($req->all(), $rules, $messages, $attributes);
    if ($validator->fails()) {
      return $this->respond_validate($validator->errors());
    }
    // 通过验证
    return $this->respond_success(0, $paralabel . '合法！');
  }
}
