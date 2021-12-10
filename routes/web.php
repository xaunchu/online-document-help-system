<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\OrgmgrController;
use App\Http\Controllers\ToporgController;
use App\Http\Controllers\GroupuserController;
use App\Http\Controllers\CategoryController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/', function () {
    return view('welcome');
});
Route::get('/top', function () {
    return view('toporgmgr');
});







Route::prefix('toporgmgr')->group(function () {
    Route::get('/', function () {
        return view('toporgmgr');
    });
    Route::get('/tabledata_toporgs', [ToporgController::class, 'tabledata_toporgs']);
});

Route::prefix('orgmgr')->group(function () {
    Route::get('/', function () {
        return view('orgmgr');
    });
    Route::get('/data_treeOrgs', [OrgmgrController::class, 'data_treeOrgs']);
    Route::get('/data_tableSuborgs', [OrgmgrController::class, 'data_tableSuborgs']);
    Route::get('/data_tableGroups', [OrgmgrController::class, 'data_tableGroups']);
});

Route::prefix('groupmgr')->group(function () {
    Route::get('/', function () {
        return view('groupmgr');
    });

    Route::get('/data_treeGroups', [GroupmgrController::class, 'data_treeGroups']);
});

// “类别”功能标签下的页面
Route::prefix('categories')->group((function(){
    Route::get('/datatreeFullcategories',[CategoryController::class,'datatreeFullcategories']);
    Route::get('/datagridSubcategories',[CategoryController::class,'datagridSubcategories']);
    Route::get('/datagridArticles',[ArticleController::class,'datagridArticles']);
    Route::post('/articleInsert',[ArticleController::class,'articleInsert']);
}));
// “群体成员”功能标签下的页面

// “我的群体”功能标签下的页面
Route::prefix('privategroups')->group(function () {
    Route::get('/datatreePrivategroups', [ArticlesController::class, 'datatreePrivategroups']);
    Route::get('/datagridPrivategroupusers', [GroupuserController::class, 'datagridPrivategroupusers']);
    Route::post('/privategroupuserInsert', [GroupuserController::class, 'privategroupuserInsert']);
    Route::put('/privategroupusersToggle', [GroupuserController::class, 'privategroupusersToggle']);
    Route::delete('/privategroupusersDelete', [GroupuserController::class, 'privategroupusersDelete']);
});


// “我的”功能标签下的页面
Route::prefix('mine')->group((function(){
    Route::get('/datagridMyarticles',[ArticleController::class,'datagridMyarticles']);
    Route::get('/datagridMyalbums',[ArticleController::class,'datagridMyalbums']);
}));

Route::get('/mygroups', function () {
    return view('mygroups');
});
Route::get('/validate_test', [GroupuserController::class, 'validate_test']);

