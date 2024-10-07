<?php

namespace App\Http\Controllers\Traits\Artclick;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artclick;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artclicksByIds
{
	use Trait_common;
	abstract protected function validate_artclicks(Collection $artclicks, Collection $keys): ?GResponse;
	static
		$artclicks21_default = 'artclicks21_default',
		$artclicks21_no     = 'artclicks21_no',     // #010
		$artclicks21_single = 'artclicks21_single', // #011
		$artclicks21_any    = 'artclicks21_any',    // #012
		$artclicks21_all    = 'artclicks21_all';    // #014
	protected function validate_artclicksByIds(array $artclickids, Collection $keys): ?Response
	{
		// 1
		$vid = 21;
		$taggedtable = 'artclicks' . $vid;
		if (!validtable($keys, $taggedtable)) {
			return null;
		}

		// 2
		$artclicks = Artclick::find($artclickids);
		// 10:no
		$gres = valid_key(10, self::$artclicks21_no, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) {
			return $artclicks->isEmpty();
		}, '文章点击不存在！', '文章点击并非不存在！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
		// 11:single
		$gres = valid_key(11, self::$artclicks21_single, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) {
			return $artclicks->count() == 1;
		}, '文章点击存在1个！', '文章点击并非存在1个！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
		// 12:any
		$gres = valid_key(12, self::$artclicks21_any, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) {
			return $artclicks->isNotEmpty();
		}, '文章点击存在！', '文章点击并不存在！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
		// 14:all
		$gres = valid_key(14, self::$artclicks21_all, Artclick::fulltableid(), $artclicks, $keys, $vid, function (Collection $artclicks) use ($artclickids) {
			return $artclicks->count() == count($artclickids);
		}, '文章点击都存在！', '文章点击并非都存在！');
		if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

		// 3
		rmcolval($keys, self::${$taggedtable . '_default'});
		if (validtable($keys, $taggedtable)) {
			klog(__FILE__, __LINE__, '存在未完成的验证！');
		}

		// 4
		if ($artclicks->isNotEmpty()) {
			$gres_artclicks = $this->validate_artclicks($artclicks, $keys);
			if ($gres_artclicks && !$gres_artclicks->issuccess()) {
				return $gres_artclicks;
			}
		}

		// 5
		return $this->respond_success(0, '根据多个文章点击编号验证多个文章点击成功！');
	}
}
