<?php

namespace App\Http\Controllers\Student\Assignments;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    public function action(Request $request)
    {
        try {
            // 验证请求
            $request->validate([
                'files.*' => 'required|file|max:10240', // 最大10MB
            ]);
            
            $uploadedFiles = [];
            
            // 处理多个文件上传
            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $file) {
                    // 生成唯一文件名
                    $fileName = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                    
                    // 存储文件（存储在 storage/app/public/uploads 目录）
                    $path = $file->storeAs('public/uploads/assignments', $fileName);
                    
                    // 生成可访问的URL
                    $url = Storage::url($path);
                    
                    $uploadedFiles[] = [
                        'original_name' => $file->getClientOriginalName(),
                        'file_name' => $fileName,
                        'url' => asset($url), // 生成完整的可访问URL
                        'size' => $file->getSize(),
                    ];
                }
            }
            
            return response()->json([
                'type' => 'success',
                'msg' => '文件上传成功',
                'data' => $uploadedFiles
            ]);
            
        } catch (\Exception $e) {
            return response()->json([
                'type' => 'error',
                'msg' => '文件上传失败: ' . $e->getMessage()
            ], 500);
        }
    }
}