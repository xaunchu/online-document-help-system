<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Assistant\Assignments\GradeController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/
// 助教批改作业路由
Route::prefix('assistant')->middleware(['auth:api'])->group(function () {
    // 批改作业
    Route::post('/assignments/{assignmentId}/grade', [GradeController::class, 'action']);
    // 获取作业的批改记录列表
    Route::get('/assignments/{assignmentId}/grades', [GradeController::class, 'getGrades']);
    // 获取单条批改记录详情
    Route::get('/grades/{gradeId}', [GradeController::class, 'getGradeDetail']);
});
Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});