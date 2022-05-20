function rTime(date) {
    // 将输入的日期格式化成json格式 “2021-07-19T11:11:55.000Z”
    var date = new Date(date).toJSON();
    // 将输入的日期格式化成中国标准时间 “Mon Jul 19 2021 11:11:55 GMT+0800 (中国标准时间)”
    var date = new Date(date);
    var y = date.getFullYear();
    var m = date.getMonth() + 1;
    m = m < 10 ? ('0' + m) : m;
    var d = date.getDate();
    d = d < 10 ? ('0' + d) : d;
    var h = date.getHours();
    var minute = date.getMinutes();
    minute = minute < 10 ? ('0' + minute) : minute;
    var second = date.getSeconds();
    second = second < 10 ? ('0' + second) : second;
    var Time = y + '-' + m + '-' + d + ' '+ h +':'+ minute + ':' + second;
    return Time
}

function relativeTime(time) {
    var timestamp = new Date(time).getTime();
    var timestampNow = new Date().getTime();
    var relativeTime = (timestampNow - timestamp) / 1000;
    if(relativeTime < 60){
        relativeTime = "刚刚"
    }else if(relativeTime < 3600){
        relativeTime = Math.floor(relativeTime/60) + "分钟前"
    }else if(relativeTime <= 86400){
        relativeTime = Math.floor(relativeTime/3600) + "小时前"
    }else if(relativeTime < 2595600){
        relativeTime = Math.floor(relativeTime/86400) + "天前"
    }else{
        relativeTime = time.split(" ")[0];
    }
    return relativeTime;
}

export{
    relativeTime,
    rTime
}
