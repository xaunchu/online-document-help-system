<?php
generate_list();
function generate_list(){
    $path = './';
    $dirs = get_dirs($path);
    foreach($dirs as $dir){
        process_topic($path,$dir);
    }
    echo '刷新成功!';
}

function get_dirs($path){
    $files = scandir($path);
    $dirs = [];
    foreach($files as $file){
        if(is_dir($path.DIRECTORY_SEPARATOR.$file) && !in_array($file,['.','..'])){
            array_push($dirs,$file);
        }
    }
    return $dirs;
}

function process_topic($path,$topic){
    $current_path = $path.DIRECTORY_SEPARATOR.$topic.DIRECTORY_SEPARATOR;
    $dirs = get_dirs($current_path);
    sort($dirs,SORT_NUMERIC);
    $dirs = array_reverse($dirs);

    $questions = [];
    foreach($dirs as $dir){
        $questions[] = process_question($current_path,$dir);
    }
    file_put_contents($current_path.DIRECTORY_SEPARATOR.'list.json',json_encode($questions));
}

function process_question($path,$index){
    $current_path = $path.DIRECTORY_SEPARATOR.$index.DIRECTORY_SEPARATOR;
    $pathfile = $current_path.'index.md';

    $modifytime = filemtime($pathfile);
    $createtime = filectime($pathfile);
    $size = filesize($pathfile);
    $question = extract_question($pathfile);
    $question['modifytime'] = date('H:i:s',$modifytime);
    $question['modifydate'] = date('Y-m-d',$modifytime);
    $question['createtime'] = date('H:i:s',$createtime);
    $question['createdate'] = date('Y-m-d',$createtime);
    $question['filesize'] = $size;
    $question['id'] = $index;
    return $question;
}

function extract_question($pathfile){
    $f = fopen($pathfile,'r');
    $title = '';
    $author = '';
    $markdate = '';

    while($line=fgets($f)){
        $matches = [];
        $ptn_title = '/^#\s([^$]+)$/';
        if(preg_match($ptn_title,$line,$matches)){
            $title = $matches[1];
            break;
        }
    }

    while($line=fgets($f)){
        $matches = [];
        // $ptn_author = '/^by\s*([^\@])\s*\@(\d{1,4}\-\d{1,2}\-\d{1,2})/';
        $ptn_author = '/^by\s*([^\@]+)\s+\@([^$]+)$/';
        if(preg_match($ptn_author,$line,$matches)){
            $author = $matches[1];
            $markdate = $matches[2];
            break;
        }
    }
    fclose($f);
    $question = [
        'title'=>$title,
        'author'=>$author,
        'markdate'=>$markdate,
    ];
    // print_r($question);
    return $question;
}