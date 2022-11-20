<?php

namespace App\Http\Controllers\CategoriesManager;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Database\Eloquent\Collection;
use Exception;
use SebastianBergmann\Type\TypeName;
use App\Models\User;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;

class ModuleCategoriesManagerController extends ModuleController
{
    public function __construct(int $operationid, string $operationname)
    {
        parent::__construct(2, '类别');
        $this->operationid = $operationid;
        $this->operationname = $operationname;
    }

    /********** categoryid 类别编号 **********/
    /** categoryid.available[1-6]
     *
     * 1. 必须
     * 2. 非空
     * 3. 整数
     * 4. 类别存在
     * 5. 类别创建者
     * 6. 管理者存在
     */
    protected function validate_categoryid_available(Request $req)
    {
        // 1. 必须
        if (!$req->has('categoryid')) {
            return $this->respond_arghas(1, '类别编号');
        }
        $rules = [
            'categoryid' => [
                // 2. 非空
                'required',
                // 3. 整数
                'integer',
                function ($attribute, $categoryid, $fail) {
                    // 4. 类别存在
                    $category = Category::find($categoryid);
                    if (is_null($category)) {
                        $fail('4|类别不存在！');
                        return;
                    }else{
                        if (!$category->type == 'category') {
                            $fail('4|类别不存在！');
                            return;
                        }
                    }
                    // 5. 类别创建者存在
                    if (!User::where('uuid', $category->creatoruuid)->exists()) {
                        $fail('5|类别创建者不存在！');
                        return;
                    }
                    // 6. 类别管理者存在
                    // if (!User::where('uuid', $category->adminuuid)->exists()) {
                    //     $fail('6|类别管理者不存在！');
                    //     return;
                    // }
                },
            ],
        ];
        $messages = [
            'categoryid.required' => '2|参数（:attribute）不能为空！',
            'categoryid.integer' => '3|参数（:attribute）必须是整数！',
        ];
        $attributes = [
            'categoryid' => '类别编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /** categoryid.controllable 可控制[31]
     *
     * 31: 我需要是类别创建者或类别管理者
     */
    protected function validate_categoryid_controllable(Request $req)
    {
        $rules = [
            'categoryid' => [
                'bail',
                function ($attribute, $categoryid, $fail) {
                    $category = Category::find($categoryid);
                    if ($category->creatoruuid == Auth::User()->uuid || $category->adminuuid == Auth::User()->uuid) {
                        // 自己的
                    } else {
                        $fail('31|私有类别，而您不是其创建者或管理者，无权控制！');
                        return;
                    }
                },
            ],
        ];
        $messages = [];
        $attributes = [
            'categoryid' => '类别编号',
        ];
        $validator = Validator::make($req->all(), $rules, $messages, $attributes);
        if ($validator->fails()) {
            return $this->respond_validate($validator->errors());
        }

        // 通过验证
        return false;
    }
    /********** keywords 关键字 **********/
    /** keywords.available[1-2]
     *
     * 1. 必须
     * 2. 若非空，则必须是字符串
     */
    protected function validate_keywords_available(Request $req)
    {
        // 1
        if (!$req->has('keywords')) {
            return $this->respond_arghas(1, '关键字');
        }
        // 2
        if ($req->keywords && !is_string($req->keywords)) {
            return $this->respond_x(2, '关键字非空时必须是字符串！', ['keywords']);
        }
        // 通过验证
        return false;
    }
}
