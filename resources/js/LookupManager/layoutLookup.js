/* 查看 */
import "dhx-suite-package/codebase/suite.min.css";
import {
    Layout as LayoutDHX,
    Sidebar as SidebarDHX,
    List as ListDHX,
    Toolbar as ToolbarDHX,
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    tooltip as TooltipDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX,
} from "dhx-suite-package";
import { marked } from 'marked';
// import Prism from 'prismjs';
import { saveAs } from "./FileSaver";
import { scrollViewConfig } from "dhx-suite-package";
// scrollViewConfig.enable = true;


var LayoutLookup = ({
    layoutLookup: null,
    layoutArticleLookup: null,
    init(){
        // layout
        this.layoutLookup = this.layoutLookup_create()
        // sidebar-right
        this.sidebarArticletools = this.sidebarArticletools_create()
        this.layoutLookup.getCell("lookup_righttool").attach(this.sidebarArticletools);
        // toolbar
        this.toolbarQuestions = this.toolbarQuestions_create()
        this.toolbarQuestions_events()
        this.layoutLookup.getCell("lookup_questiontitle").attach(this.toolbarQuestions);
        // list
        this.listArticles = this.listArticles_create()
        this.listArticles_reload();
        this.listArticles_events()
        this.layoutLookup.getCell("lookup_questionlist").attach(this.listArticles);
        // layout for external quote
        this.layoutArticleLookup = this.layoutArticleLookup_create()
        return this.layoutLookup;
    },
    layoutLookup_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            css: "layout-header",
            cols:[
            {
                id: "lookup_question",
                resizable: true,
                width: "300",
                rows:[
                    {
                        id: "lookup_questiontitle",
                        height: "content",
                    },
                    {
                        id: "lookup_questionlist",
                    }
                ]
            },
            {
                id: "lookup_body",
                rows: [
                    {
                        id: "description",
                        height: "50",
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
    sidebarArticletools_create() {
        var that = this;
        var mysidebar = new SidebarDHX(null, {
                collapsed: true,
                data: [
                    {
                      "id": "articleLike",
                      "value": "赞",
                      "icon": "iconfont icon-dianzan"
                    },
                    {
                      "id": "articleCollect",
                      "value": "收藏",
                      "icon": "iconfont icon-shoucang"
                    },
                    {
                      "id": "articleCite",
                      "value": "引用",
                      "icon": "iconfont icon-yinyong"
                    },
                    {
                      "id": "articleShare",
                      "value": "分享",
                      "icon": "iconfont icon-fenxiang"
                    },
                    {
                      "id": "articleComment",
                      "value": "评论",
                      "icon": "iconfont icon-pinglun"
                    },
                    {
                      "type": "spacer"
                    },
                    {
                      "id": "articleDownload",
                      "value": "下载",
                      "icon": "iconfont icon-xiazai2"
                    }
                ]
            });
            mysidebar.events.on("click", function (id) {
            switch (id) {
                case "article_site":
                    // this.popup = new PopupDHX({
                    //   css: "dhx_widget--bordered",
                    // });
                    // this.popup.attachHTML("<div style='padding: 16px; text-align: center'>Hi there, <br/> welcome to DHTMLX-vue popup sample</div>");
                    // that.popup.Show()
            }
        });
        return mysidebar;
    },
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
                var tips = "作者：" + item.author + "，类别：" + item.category + 
                "，创建时间：" + item.createtime + "，修改时间：" + item.modifytime;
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
    
    // function templateQuestions(item) {
    //     var tips = "作者:" + item.author + ", 最初创建:" + item.createdate +
    //     " " + item.createtime + ", 最后修改:" + item.modifydate + " " + item.modifytime;
    //     var template = '<div class="list_item">';
    //     template = template + '<strong title="' + tips + '">' + item.title + "</strong>";
    //     template = template + "</div>";
    //     return template;
    // }
    listArticles_events() {
        var that = this;
        var myevents = this.listArticles.events
        myevents.on("click", function (id) {
            that.listArticles.setFocus(id);
            that.reloadDetail(that.layoutLookup, id);
        });
    },
    // 类别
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
        var desHTML = "<div>" + selectedQuestion + " TODO </div>";
        object.getCell("description").attachHTML(desHTML);
        var content = "";
        AjaxDHX.get("/article", {articleid: selectedQuestion})
        .then(function (res) {
            content = res.data["content"] // 文章内容
            var contentHtml = marked.parse(content)
            object.getCell("html").attachHTML("<div class='lookup'>" + contentHtml + "</div>");
        })
        .catch(function (err) {
            console.log(err);
        });
    },
})


var layoutLookup = LayoutLookup.init()
var layoutArticleLookup = LayoutLookup.layoutArticleLookup_create()

export{
    layoutLookup,
    layoutArticleLookup,
}

