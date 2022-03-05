<?php

namespace App\Http\Controllers;


use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TipsController extends Controller
{
    public function ribbonMytips(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        //$uids = Auth::user()->users()->pluck('id');
        // >=200
        $records = DB::table('tips');
        // $num = isset($_POST['number']) ? htmlspecialchars($_POST['number']) : '';
        // $sen = isset($_POST['sentence']) ? htmlspecialchars($_POST['sentence']) : '';
        $num = $_GET['number'];
        $sen = $_GET['sentence'];

        $data= [
            ['tipid'=>$num,'tipcontent'=>$sen] ]; 
        // $data= [
        //      ['tipid'=>9,'tipcontent'=>'测试9'] ]; 
        DB::table('tips') -> insert($data); 

        $records = $records
            // ->create(
            //     ['tipid' => 5,'tipcontent' => '测试5']
            // )
            ->select([
                'tips.id as TipId',
                // 'tips.tipcreatetime as CreateTime',
                'tips.tipcontent as TipContent',
            ])
            ->get();
        
        // // //$flight = new Flight;
        // // $records->tipid = 5->tipid;
        // // $records->save();
        // $records = DB::table('tips');
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count(),
            // 'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }
    /**
     * 验证器
     */
    public function ribbonMytips_validate(Request $request)
    {
        // $rules = [
        //     'orgid' => [
        //         'required', // 1.必须传入参数
        //         'integer', // 2. 整数
        //         function ($attribute, $orgid, $fail) {
        //             // 3. 类别存在
        //             $org = Category::find($orgid);
        //             if (!$org->exists()) {
        //                 $fail('类别不存在！');
        //                 return;
        //             }
        //             // 4.“我”是管理员
        //             if (!Auth::user()
        //                 ->users()
        //                 ->pluck('id')
        //                 ->contains($org->adminuid)) {
        //                 $fail('无权管理他人的类别！');
        //                 return;
        //             }
        //             // 5. 类别启用
        //             if ($org->isenable != 'y') {
        //                 $fail('类别被禁用，无权查看！');
        //                 return;
        //             }
        //         }
        //     ],
        // ];
        // $messages = [
        //     'orgid.required' => '未传入参数（:attribute）！',
        //     'orgid.integer' => '类别编号必须是整数！',
        // ];
        // $attributes = [
        //     'orgid' => '类别编号',
        // ];
        // $validator = Validator::make($request->all(), $rules, $messages, $attributes);
        // return $validator->fails() ? response([
        //     'msgid' => 100,
        //     'msg' => '验证器验证失败！',
        //     'errs' => $validator->errors(),
        //     'data' => [],
        // ]) : false;
    }

    public function datagridMytips(Request $request)
    {
        // 先不验证
        // $res = $this->datagridMyalbums_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('id');
        // >=200
        $records = DB::table('tips');
        // DB::table('tips')::insert('insert into users (TipId, TipContent) values (?, ?)', [5, '测试5']);
        // $data= [
        //     ['tipid'=>16,'tipcontent'=>'测试16'] ]; DB::table('tips')->insert($data); 
        $records = $records
            // ->create(
            //     ['tipid' => 5,'tipcontent' => '测试5']
            // )
            ->select([
                'tips.id as TipId',
                // 'tips.tipcreatetime as CreateTime',
                'tips.tipcontent as TipContent',
            ])
            ->get();
        
        // //$flight = new Flight;
        // $records->tipid = 5->tipid;
        // $records->save();

        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            'msg' => $records->count(),
            // 'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }
    /**
     * 验证器
     */
    public function datagridMytips_validate(Request $request)
    {
    //     $rules = [
    //         'orgid' => [
    //             'required', // 1.必须传入参数
    //             'integer', // 2. 整数
    //             function ($attribute, $orgid, $fail) {
    //                 // 3. 类别存在
    //                 $org = Category::find($orgid);
    //                 if (!$org->exists()) {
    //                     $fail('类别不存在！');
    //                     return;
    //                 }
    //                 // 4.“我”是管理员
    //                 if (!Auth::user()
    //                     ->users()
    //                     ->pluck('id')
    //                     ->contains($org->adminuid)) {
    //                     $fail('无权管理他人的类别！');
    //                     return;
    //                 }
    //                 // 5. 类别启用
    //                 if ($org->isenable != 'y') {
    //                     $fail('类别被禁用，无权查看！');
    //                     return;
    //                 }
    //             }
    //         ],
    //     ];
    //     $messages = [
    //         'orgid.required' => '未传入参数（:attribute）！',
    //         'orgid.integer' => '类别编号必须是整数！',
    //     ];
    //     $attributes = [
    //         'orgid' => '类别编号',
    //     ];
    //     $validator = Validator::make($request->all(), $rules, $messages, $attributes);
    //     return $validator->fails() ? response([
    //         'msgid' => 100,
    //         'msg' => '验证器验证失败！',
    //         'errs' => $validator->errors(),
    //         'data' => [],
    //     ]) : false;
    }
}
