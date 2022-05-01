/* 查看 */
import 'default-passive-events';
import {
    Layout as LayoutDHX,
    Sidebar as SidebarDHX,
    List as ListDHX,
    Toolbar as ToolbarDHX,
    ajax as AjaxDHX,
} from "dhx-suite-package";
import { marked } from 'marked';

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


var LayoutLookup = ({
    layoutLookup: null,
    layoutArticleLookup: null,
    init(){
        // layout
        this.layoutLookup = this.layoutLookup_create()
        // sidebar-right
        // this.sidebarArticletools = this.sidebarArticletools_create()
        // this.sidebarArticletools_event()
        // this.layoutLookup.getCell("lookup_righttool").attach(this.sidebarArticletools);
        // toolbar
        this.toolbarQuestions = this.toolbarQuestions_create()
        this.toolbarQuestions_events()
        this.layoutLookup.getCell("lookup_articletitle").attach(this.toolbarQuestions);
        // list
        this.listArticles = this.listArticles_create()
        this.listArticles_reload();
        this.listArticles_events()
        this.layoutLookup.getCell("lookup_articlelist").attach(this.listArticles);
        // layout for external quote
        this.layoutArticleLookup = this.layoutArticleLookup_create()
        return this.layoutLookup;
    },
    reload(){
        this.listArticles_reload()
    },
    layoutLookup_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            css: "layout-header",
            cols:[
            {
                id: "lookup_article",
                resizable: true,
                width: "300",
                rows:[
                    {
                        id: "lookup_articletitle",
                        height: "content",
                    },
                    {
                        id: "lookup_articlelist",
                    }
                ]
            },
            {
                id: "lookup_body",
                rows: [
                    {
                        id: "description",
                        height: "51",
                    },
                    {
                        id: "lookup_content",
                        resizable: true,
                        cols: [
                            {
                                id: "html", 
                                padding: 20,
                            },
                            {
                                id: "lookup_righttool", 
                                width:"content", 
                            }
                        ]
                    }
                ]
            }
            ]
        });
        return mylayout;
    },
    layoutArticleLookup_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
            {
                id: "description",
                height: "50",
            },
            {
                resizable: true,
                cols: [
                    {
                        id: "html",
                    },
                    {
                        id: "lookup_righttool", 
                        width:"content"
                    }
                ]
            }
            ]
        })
        mylayout.getCell("lookup_righttool").attach(this.sidebarArticletools);
        return mylayout;
    },
    // sidebarArticletools_create() {
    //     var that = this;
    //     var mysidebar = new SidebarDHX(null, {
    //             collapsed: true,
    //             data: [
    //                 {
    //                     id: "articleLike",
    //                     value: "点赞",
    //                     icon: "iconfont icon-dianzan"
    //                 },
    //                 {
    //                     id: "articleReward",
    //                     value: "点着玩儿",
    //                     icon: "iconfont icon-toubi"
    //                 },
    //                 {
    //                     id: "articleCite",
    //                     value: "收藏",
    //                     icon: "iconfont icon-shoucang"
    //                 },
    //                 {
    //                     id: "articleShare",
    //                     value: "分享",
    //                     icon: "iconfont icon-fenxiang"
                        
    //                 },
    //                 {
    //                     id: "articleComment",
    //                     value: "评论",
    //                     icon: "iconfont icon-pinglun"
    //                 },
    //                 {
    //                     type: "spacer"
    //                 },
    //                 {
    //                     id: "articleModify",
    //                     value: "修改",
    //                     icon: "iconfont icon-xiugai",
    //                     disabled: true
    //                 },
    //                 {
    //                     id: "articleDownload",
    //                     value: "下载",
    //                     icon: "iconfont icon-xiazai2"
    //                 }
    //             ]
    //     });
    //     mysidebar.hide("articleModify")
    //     return mysidebar;
    // },
    // sidebarArticletools_reload(articleid){
    //     var that = this;
    //     AjaxDHX.get("/articleProperties",{articleid: articleid})
    //     .then(function(res){
    //         if(res.data['isLike'] == 1){
    //             that.sidebarArticletools.data.getItem("articleLike").icon = "iconfont icon-dianzan1"
    //         }else{
    //             that.sidebarArticletools.data.getItem("articleLike").icon = "iconfont icon-dianzan"
    //         }
    //         if(res.data['isCite'] == 1){
    //             that.sidebarArticletools.data.getItem("articleCite").icon = "iconfont icon-shoucang1"
    //         }else{
    //             that.sidebarArticletools.data.getItem("articleCite").icon = "iconfont icon-shoucang"
    //         }
    //         that.sidebarArticletools.paint();
    //     })
    // },
    // sidebarArticletools_event(){
    //     var that = this;
    //     var myevents = this.sidebarArticletools.events;
    //     myevents.on("click", function (id) {
    //         switch (id) { //todo
    //             case "articleLike":
    //                 if(this.data.getItem(id).icon == "iconfont icon-dianzan"){
    //                     AjaxDHX.post("/articleLike", {_token: that.getCSRF()})
    //                     .then(function(res){
    //                         this.data.getItem(id).icon = "iconfont icon-dianzan1"
    //                     })
    //                 }else{
    //                     AjaxDHX.post("/articleLike", {_token: that.getCSRF()})
    //                     .then(function(res){
    //                         this.data.getItem(id).icon = "iconfont icon-dianzan"
    //                     })
    //                 }
    //                 this.paint();
    //                 break;
    //             case "articleReward":
    //                 if(this.data.getItem(id).icon == "iconfont icon-toubi"){
    //                     this.data.getItem(id).icon = "iconfont icon-toubi1"
    //                 }else{
    //                     this.data.getItem(id).icon = "iconfont icon-toubi"
    //                 }
    //                 this.paint();
    //                 break;
    //             case "articleCite":
    //                 if(this.data.getItem(id).icon == "iconfont icon-shoucang"){
    //                     this.data.getItem(id).icon = "iconfont icon-shoucang1"
    //                 }else{
    //                     this.data.getItem(id).icon = "iconfont icon-shoucang"
    //                 }
    //                 this.paint();
    //                 break;
    //             case "articleShare":
    //                 break;
    //             case "articleComment":
    //                 break;
    //             case "articleModify":
    //                 break;
    //             case "articleDownload":
    //                 break;
    //         }
    //     });
    // },
    toolbarQuestions_create() {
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
                }
            ],
        });
        return mytoolbar;
    },
    toolbarQuestions_events() {
        var that = this;
        var myevents = this.toolbarQuestions.events
        myevents.on("inputChange",function(id,newvalue){
            if(id=="search"){
                that.listArticles.data.filter(function(item){
                    return item.title.includes(newvalue);
                });
            }else{
                that.listArticles.data.filter();
            }
        });
        myevents.on("click",function(id){
            if(id=="clear"){
                this.setState({search:""});
                that.listArticles_reload();
            }
        });
    },
    listArticles_create() {
        var mylist = new ListDHX(null, {
            template: function templateQuestions(item) {
                console.log(item)
                var tips = "作者：" + item.creator.realname + "，类别：" + item.category['0'].name + 
                "，创建时间：" + rTime(item.createtime) + "，修改时间：" + rTime(item.modifytime);
                var template = '<div class="list_item"><strong title="' + tips + '">' + item.title + "</strong></div>";
                return template;
            }
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = false;
        return mylist;
    },
    listArticles_reload(){
        var that = this;
        AjaxDHX.get("/articles", {})
        .then(function(res){
            that.listArticles.data.parse(res.data)
        })
    },
    listArticles_events() {
        var that = this;
        var myevents = this.listArticles.events
        myevents.on("click", function (id) {
            that.listArticles.setFocus(id);
            that.reloadDetail(that.layoutLookup, id);
        });
    },
    layoutCategory_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols:[
                {
                    id: "category_question",
                    resizable: true,
                    width: "300",
                    rows:[
                        {
                        id: "category_title",
                        height: "content",
                        },
                        {
                        id: "category_list",
                        },
                        {
                        id: "category_navigator",
                        }
                    ]
                },
                {
                    id: "category_body",
                    rows: [
                        {
                        id: "category_content",
                        cols: [
                            {id: "category_html"},
                        ]
                        }
                    ]
                }
            ]
        });
        return mylayout;
    },
    reloadDetail: function (object, id) {
        var selectedQuestion = id;
        var content = "";
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            content = res.data["content"] // 文章内容
            var contentHtml = marked.parse(content)
            object.getCell("html").attachHTML("<div class='lookup'>" + contentHtml + "</div>");
            var createtime = res.data['createtime'];
            var modifytime = res.data['modifytime'];
            createtime = rTime(createtime);
            modifytime = rTime(modifytime);
            console.log(modifytime) 
            var desHTML = "<div><table>" + 
                // "<p>" + selectedQuestion + res.data['title'] + "<p>" + 
                "<tr style='padding: 0 10px;'><td>作者</td><td>" + res.data['author'] + "</td>" + 
                "<td>类别</td><td>" + res.data['category'] + "</td></tr>" + 
                "<tr style='padding: 0 10px;'><td>发布于</td><td>" + createtime + "</td>" + 
                "<td>编辑于</td><td>" + modifytime + "</td>" + 
                "</tr></table></div>";
            object.getCell("description").attachHTML(desHTML);
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})


export{
    LayoutLookup,
    rTime
}

