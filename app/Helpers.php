<?php

use Illuminate\Support\Collection;

if (!function_exists("flat2tree")) {
    /**
     * 将线性集合转成树状集合
     * 
     * @param Collection $flag 线性集合。有几个条件：
     *  1. 元素必须是对象，必须包含的字段有id、fid；
     *      注：对象可通过带索引数组创建：json_decode(json_encode($array));
     *  2. 键值等同于id。
     * @param String|Integer $fid 父编号。
     * @param String $childrenname 子元素名称。
     *  即，将子节点放在哪个元素下。默认为 items。
     * @return Collection 树状集合。
     * 注意：顶层集合也有可能有多个节点。
     */
    function flat2tree(Collection $flat, $fid = null, String $childrenname = 'items')
    {
        $tree = collect();
        if ($flat->isEmpty()) {
            return $tree;
        }
        $tree = $flat->filter(function ($item) use ($fid) {
            return $item->fid == $fid;
        });
        $flat = $flat->reject(function ($item) use ($fid) {
            return $item->fid == $fid;
        });

        $tree = $tree->map(function ($item) use ($flat, $childrenname) {
            $children = flat2tree($flat, $item->id, $childrenname);
            if (!$children->isEmpty()) {
                $item->$childrenname = $children;
            }
            return $item;
        });

        return $tree->values();
    }
}

if (!function_exists('querykeywords')) {
    /**
     * 根据关键字构建查询语句
     * 
     * @param Query $where 传入的查询对象。
     * @param Array $fields 要比较的字段。例如：['field','tbl.field1']
     * @param String $keywords 关键字。取值长度为0-32，超出部门将被截断。
     *  关键字可提供多个，以空格区分；
     *  同一个关键字在所有字段中至少出现一次，因此，关键字间是“与”的关系，字段间是“或”的关系。
     * @return Query
     *  
     */
    function querykeywords($where, Array $fields, String $keywords)
    {
        $maxlength = 32;
        if (strlen($keywords) > $maxlength) {
            $keywords = substr($keywords, 0, $maxlength);
        }
        $keywords = trim($keywords);
        if ($keywords == '') {
            return $where;
        }

        $keywords = collect(explode(' ', $keywords))
            ->each(function ($keyword) {
                $keyword = trim($keyword);
            })
            ->filter(function ($keyword) {
                return strlen($keyword) > 0;
            })
            ->map(function ($keyword) {
                return '%' . $keyword . '%';
            });

        foreach ($keywords as $keyword) {
            $where = $where->where(function ($query) use ($fields, $keyword) {
                foreach ($fields as $field) {
                    $query->orWhere($field, 'LIKE', $keyword);
                }
            });
        }

        return $where;
    }
}
