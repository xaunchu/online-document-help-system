<?php

namespace App\Http\Controllers\Traits\Category;

use Illuminate\Http\Request;
use App\Http\Controllers\Traits\Misc\Trait_validate_misc_remark_;

trait Trait_validate_categories_remark
{
  use Trait_validate_misc_remark_;
  protected function validate_categories_remark(Request $req, string $paraname = 'remark', $paralabel = '类别备注')
  {
    $vid = 56;
    return $this->validate_misc_remark_($req, $paraname, $paralabel, $vid);
  }
}
