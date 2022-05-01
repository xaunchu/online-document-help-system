/* 查看 */
import { 
    List as ListDHX, 
    Layout as LayoutDHX,
    Window as WindowDHX,
    Tabbar as TabbarDHX,
    Toolbar as ToolbarDHX,
    Sidebar as SidebarDHX,
} from "dhx-suite-package";
import {
    ajax as AjaxDHX,
} from "dhx-suite-package";

import { LayoutLookup, rTime } from "../LookupManager/layoutLookup";
import { marked } from "marked";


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


function templateArticles(item) {
    var tips = '作者:' + item.author + ', 发布于:' + item.createdate +
      ' ' + item.createtime + ', 编辑于:' + item.modifydate + ' ' + item.modifytime;
    var template = '<div class="list_item" style="cursor: pointer">';
    // template += '<a><strong>' + data.getIndex(item.id) + '</strong></a>';
    template += '<a><strong title="' + tips + '">' + item.title + '</strong></a>';
    template += '<a style="display: block;padding-top: 10px; text-align:right"><span style="float:left">' + item.creator['realname'] + "</span>";
    template += relativeTime(rTime(item.createtime)) + '</a>';
    template += '</div>';
    return template;
}

var LayoutRank = ({
    layoutRank: null,
    tabbarRank: null,
    layoutRankTop : null,
    layoutOverview : null,
    listRankComprehensive: null,
    listRankCite: null,
    listRankComment: null,
    listRankLike: null,
    toolbarOverview: null,
    listOverview: null,
    layoutArticleLookup: null,
    sidebarArticletools: null,
    articleid: null, // 暂存此时打开的文章id
    init(){
        // layoutRank
        this.layoutRank = this.layoutRank_create()
        this.layoutRankTop = this.layoutRankTop_create()
        this.layoutOverview = this.layoutOverview_create()
        this.tabbarRank = this.tabbarRank_create()
        // listRankComprehensive
        this.listRankComprehensive = this.listRankComprehensive_create()
        this.listRankComprehensive_reload()
        this.listRankComprehensive_event()
        // listRankCite
        this.listRankCite = this.listRankCite_create()
        this.listRankCite_reload()
        this.listRankCite_event()
        // listRankComment
        this.listRankComment = this.listRankComment_create()
        this.listRankComment_reload()
        this.listRankComment_event()
        // listRankLike
        this.listRankLike = this.listRankLike_create()
        this.listRankLike_reload()
        this.listRankLike_event()
        // 
        this.toolbarOverview = this.toolbarOverview_create()
        this.toolbarOverview_events()
        this.listOverview = this.listOverview_create()
        this.listOverview_reload("comprehensive")
        this.listOverview_event()
        this.layoutRankTop_reload()
        this.layoutOverview_reload()
        // sidebar-right
        this.sidebarArticletools = this.sidebarArticletools_create()
        this.sidebarArticletools_event()
        this.layoutArticleLookup = LayoutLookup.init()
        this.layoutArticleLookup.getCell("lookup_article").hide()
        this.layoutArticleLookup.getCell("lookup_righttool").attach(this.sidebarArticletools);
        this.layoutRank.getCell("lookup_navigation").attach(this.tabbarRank)
        this.layoutRank.getCell("lookup_body").attach(this.layoutArticleLookup)
        return this.layoutRank;
    },
    reload(){
        this.listRankComprehensive_reload()
        this.listRankCite_reload()
        this.listRankComment_reload()
        this.listRankLike_reload()
    },
    layoutRank_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    id: "lookup_navigation",
                    width: "40%",
                    header: "概览",
                    resizable: true,
                    collapsable: true
                },
                {
                    id: "lookup_body",
                    resizable: true,
                }
            ]
        });
        return mylayout;
    },
    tabbarRank_create(){
        var that = this;
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            height: "20",
            activeTab: "ranktop",
            views: [
                {   id:"ranktop", tab: "排行" },
                {   id:"overview", tab: "查找" },
            ]
        });
        mytabbar.getCell("ranktop").attach(that.layoutRankTop)
        mytabbar.getCell("overview").attach(that.layoutOverview)
        return mytabbar;
    },
    layoutRankTop_create(){
        var that = this;
        var mylayout = new LayoutDHX(null, {
            type: "line",
            id: "ranktop",
            rows:[
                {
                    type: "line",
                    cols: [
                        {
                            header: "综合",
                            id: "rank_comprehensive",
                            height: "content",
                        },
                        {
                            header: "引用量",
                            id: "rank_cite",
                        },
                    ]
                },
                {
                    type: "line",
                    cols: [
                        {
                            header: "评论量",
                            id: "rank_comment",
                        },
                        {
                            header: "点赞量",
                            id: "rank_like",
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    layoutRankTop_reload(){
        var mylayout = this.layoutRankTop;
        mylayout.getCell("rank_comprehensive").attach(this.listRankComprehensive);
        mylayout.getCell("rank_cite").attach(this.listRankCite);
        mylayout.getCell("rank_comment").attach(this.listRankComment);
        mylayout.getCell("rank_like").attach(this.listRankLike);
    },
    layoutOverview_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
                {
                    type: "line",
                    height: "content",
                    id: "toolbarOverview"
                },
                {
                    id: "listOverview"
                }
            ]
        });
        return mylayout;
    },
    layoutOverview_reload(){
        var mylayout = this.layoutOverview;
        mylayout.getCell("toolbarOverview").attach(this.toolbarOverview)
        mylayout.getCell("listOverview").attach(this.listOverview)
    },
    toolbarOverview_create() {
        var mytoolbar = new ToolbarDHX(null, {
            data: [
                {
                    id:"search",
                    type: "input",
                    icon: "dxi dxi-magnify",
                    placeholder:"请输入关键字",
                    tooltip: "通过关键字筛选"
                },
                {
                    id:"clear",
                    icon: "iconfont icon-qingchu",         
                    value:"清除"
                },
                {
                    type: "separator",
                },
                {
                    type: "title",
                    value: "排序方式："
                },
                {
                    id:"criteria",
                    type: "selectButton",
                    value: "综合",
                    items: [
                        { value: "综合", id: "comprehensive" },
                        { value: "最新", id: "latest" },
                        { value: "点赞", id: "like" },
                        { value: "收藏", id: "cite" },
                        { value: "点击", id: "click" },
                        { value: "评论", id: "comment" },
                    ]
                },
            ],
        });
        return mytoolbar;
    },
    toolbarOverview_events() {
        var that = this;
        var myevents = this.toolbarOverview.events
        myevents.on("inputChange",function(id, newvalue){
            if(id=="search"){
                that.listOverview.data.filter(function(item){
                    return item.title.includes(newvalue);
                });
            }
        });
        myevents.on("click",function(id){
            if(id=="clear"){
                this.setState({search:""});
                that.listOverview_reload(criteria);
            }
            if(id=="comprehensive" || id=="latest"|| id=="like"|| id=="cite"|| id=="click"|| id=="comment"){
                var criteria = id;
                // that.listOverview.data.removeAll()
                that.listOverview_reload(criteria);
            }
        });
    },
    listOverview_create() {
        var mylist = new ListDHX(null, {
            template: templateArticles
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listOverview_reload(criteria="createtime"){
        var that = this;
        AjaxDHX.get("/articles", {criteria: criteria})
        .then(function(res){
            if(criteria=="comprehensive"){
                that.listOverview.data.sort({
                    rule: (a, b) => (a.click_count+a.comment_count*50+a.cite_count*20) > 
                    (b.click_count+b.comment_count*50+b.cite_count*20) ? -1 : 1
                })
            }
            that.listOverview.data.parse(res.data)
        })
    },
    listOverview_event(){
        var that = this;
        var myevents = this.listOverview.events;
        myevents.on("click", function (id) {
            that.reloadDetail(that.layoutArticleLookup, id);
        });
    },
    listRankComprehensive_create() {
        var mylist = new ListDHX(null, {
            template: templateArticles
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankComprehensive_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comprehensive", isRank: 1})
        .then(function(res){
            that.listRankComprehensive.data.parse(res.data)
        })
    },
    listRankComprehensive_event(){
        var that = this;
        this.listRankComprehensive.events.on("click", function (id) {
            that.reloadDetail(that.layoutArticleLookup, id);
        });
    },

    listRankCite_create() {
        var mylist = new ListDHX(null, {
            template: templateArticles
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankCite_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "cite", isRank: 1})
        .then(function(res){
            that.listRankCite.data.parse(res.data)
        })
    },
    listRankCite_event(){
        var that = this;
        this.listRankCite.events.on("click", function (id) {
            that.reloadDetail(that.layoutArticleLookup, id);
        });
    },
    listRankComment_create() {
        var mylist = new ListDHX(null, {
            template: templateArticles
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankComment_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comment", isRank: 1})
        .then(function(res){
            that.listRankComment.data.parse(res.data)
        })
    },
    listRankComment_event(){
        var that = this;
        this.listRankComment.events.on("click", function (id) {
            that.reloadDetail(that.layoutArticleLookup, id);
        });
    },
    listRankLike_create() {
        var mylist = new ListDHX(null, {
            template: templateArticles
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = true;
        return mylist;
    },
    listRankLike_reload(){
        var that = this;
        AjaxDHX.get("/articles", {criteria: "comprehensive", isRank: 1})
        .then(function(res){
            that.listRankLike.data.parse(res.data)
        })
    },
    listRankLike_event(){
        var that = this;
        this.listRankLike.events.on("click", function (id) {
            that.reloadDetail(that.layoutArticleLookup, id);
        });
    },
    sidebarArticletools_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
                collapsed: true,
                data: [
                    {
                        id: "articleLike",
                        value: "点赞",
                        icon: "iconfont icon-dianzan"
                    },
                    // {
                    //     id: "articleReward",
                    //     value: "点着玩儿",
                    //     icon: "iconfont icon-toubi"
                    // },
                    {
                        id: "articleCite",
                        value: "收藏",
                        icon: "iconfont icon-shoucang"
                    },
                    {
                        id: "articleShare",
                        value: "分享",
                        icon: "iconfont icon-fenxiang"
                        
                    },
                    {
                        id: "articleComment",
                        value: "评论",
                        icon: "iconfont icon-pinglun"
                    },
                    {
                        type: "spacer"
                    },
                    {
                        id: "articleModify",
                        value: "修改",
                        icon: "iconfont icon-xiugai",
                        disabled: true
                    },
                    {
                        id: "articleDownload",
                        value: "下载",
                        icon: "iconfont icon-xiazai2"
                    }
                ]
        });
        mysidebar.hide("articleModify")
        return mysidebar;
    },
    sidebarArticletools_reload(articleid){
        var that = this;
        AjaxDHX.get("/articleProperties",{articleid: articleid})
        .then(function(res){
            if(res.data['isLike'] == 1){
                that.sidebarArticletools.data.getItem("articleLike").icon = "iconfont icon-dianzan1"
                that.sidebarArticletools.data.getItem("articleLike").value = "取消点赞"
            }else{
                that.sidebarArticletools.data.getItem("articleLike").icon = "iconfont icon-dianzan"
                that.sidebarArticletools.data.getItem("articleLike").value = "点赞"
            }
            if(res.data['isCite'] == 1){
                that.sidebarArticletools.data.getItem("articleCite").icon = "iconfont icon-shoucang1"
            }else{
                that.sidebarArticletools.data.getItem("articleCite").icon = "iconfont icon-shoucang"
            }
            that.sidebarArticletools.paint();
        })
    },
    sidebarArticletools_event(){
        var that = this;
        var myevents = this.sidebarArticletools.events;
        myevents.on("click", function (id) {
            switch (id) { //todo
                case "articleLike":
                    that.sidebarArticletools.data.getItem(id).icon = 
                    (that.sidebarArticletools.data.getItem(id).icon == "iconfont icon-dianzan") ? 
                    "iconfont icon-dianzan1" : "iconfont icon-dianzan"
                    that.sidebarArticletools.data.getItem(id).value = 
                    (that.sidebarArticletools.data.getItem(id).value == "点赞") ? 
                    "取消点赞" : "点赞"
                    that.sidebarArticletools.paint();
                    AjaxDHX.get("/articleLike", {articleid: that.articleid, _token: that.getCSRF()})
                    .then(function(res){
                        if(res.data == 1){
                            that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-dianzan1"
                            that.sidebarArticletools.paint();
                        }else{
                            that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-dianzan"
                            that.sidebarArticletools.paint();
                        }
                    })
                    // that.sidebarArticletools.paint();
                    break;
                // case "articleReward":
                //     if(that.sidebarArticletools.data.getItem(id).icon == "iconfont icon-toubi"){
                //         that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-toubi1"
                //     }else{
                //         that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-toubi"
                //     }
                //     that.sidebarArticletools.paint();
                //     break;
                case "articleCite":
                    if(that.sidebarArticletools.data.getItem(id).icon == "iconfont icon-shoucang"){
                        that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-shoucang1"
                    }else{
                        that.sidebarArticletools.data.getItem(id).icon = "iconfont icon-shoucang"
                    }
                    that.sidebarArticletools.paint();
                    break;
                case "articleShare":
                    break;
                case "articleComment":
                    break;
                case "articleModify":
                    break;
                case "articleDownload":
                    break;
            }
            that.reloadDescription(that.layoutArticleLookup, that.articleid)
        });
    },
    reloadDetail(object, id) {
        object.getCell("html").attachHTML("");
        this.articleid = id; // 全局变量，暂存此时打开的文章id
        var selectedQuestion = id;
        this.sidebarArticletools_reload(id)
        var content = "";
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            content = res.data["content"] // 文章内容
            var contentHtml = marked.parse(content)
            object.getCell("html").attachHTML("<div class='lookup'>" + contentHtml + "</div>");
            var desHTML = "<div style='padding: 0 7px; overflow:hidden'><table width=100%''>" + 
            // "<p>" + selectedQuestion + res.data['title'] + "<p>" + 
            "<tr>" +
            "<td>作者</td><td>" + res.data['author'] + "</td>" + 
            "<td>发布于</td><td>" + rTime(res.data["createtime"]).substring(0, rTime(res.data["createtime"]).length-3) + "</td>" + 
            "<td>点赞</td><td>" + res.data['likeNum'] + "</td>" + 
            "<td>引用</td><td>" + res.data['citeNum'] + "</td></tr>" + 
            "<tr>" + 
            "<td>类别</td><td>" + res.data['category'] + "</td>" + 
            "<td>编辑于</td><td>" + rTime(res.data["modifytime"]).substring(0, rTime(res.data["modifytime"]).length-3) + "</td>" + 
            "<td>点击</td><td>" + res.data['clickNum'] + "</td>" + 
            "<td>评论</td><td>" + res.data['commentNum'] + "</td></tr>" + 
            "</tr></table></div>";
            object.getCell("description").attachHTML(desHTML);
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    reloadDescription(object, id) {
        this.articleid = id; // 全局变量，暂存此时打开的文章id
        var selectedQuestion = id;
        this.sidebarArticletools_reload(id)
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            var desHTML = "<div style='padding: 0 7px; overflow:hidden'><table width=100%''>" + 
            // "<p>" + selectedQuestion + res.data['title'] + "<p>" + 
            "<tr>" +
            "<td>作者</td><td>" + res.data['author'] + "</td>" + 
            "<td>发布于</td><td>" + rTime(res.data["createtime"]).substring(0, rTime(res.data["createtime"]).length-3) + "</td>" + 
            "<td>点赞</td><td>" + res.data['likeNum'] + "</td>" + 
            "<td>引用</td><td>" + res.data['citeNum'] + "</td></tr>" + 
            "<tr>" + 
            "<td>类别</td><td>" + res.data['category'] + "</td>" + 
            "<td>编辑于</td><td>" + rTime(res.data["modifytime"]).substring(0, rTime(res.data["modifytime"]).length-3) + "</td>" + 
            "<td>点击</td><td>" + res.data['clickNum'] + "</td>" + 
            "<td>评论</td><td>" + res.data['commentNum'] + "</td></tr>" + 
            "</tr></table></div>";
            object.getCell("description").attachHTML(desHTML);
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})


export{
    LayoutRank
}