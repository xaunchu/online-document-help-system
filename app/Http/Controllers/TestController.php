<?php

namespace App\Http\Controllers;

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

class TestController extends Controller
{
    public function test()
    {
        return Category::find(26)->collector->where('uuid', Auth::user()->uuid);
        // return Auth::user()->uuid;
    }
}
