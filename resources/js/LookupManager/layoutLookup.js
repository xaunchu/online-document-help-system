/* 查看 */
import { ajax, DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Tree as TreeDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import { Window as WindowDHX } from "dhx-suite-package";
import { Combobox as ComboboxDHX } from "dhx-suite-package";
import { Menu as MenuDHX } from "dhx-suite-package";
import { Ribbon as RibbonDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    tooltip as TooltipDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX,
} from "dhx-suite-package";
import { scrollViewConfig } from "dhx-suite-package";
// scrollViewConfig.enable = true;
// scrollViewConfig.autoHide = false;

import { marked } from 'marked';

var docsFile = "./docs-copy/"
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
        this.listQuestions = this.listQuestions_create()
        this.listQuestions.data.load(docsFile + 'list.json');
        this.listQuestions_events()
        this.layoutLookup.getCell("lookup_questionlist").attach(this.listQuestions);
        // layout for external quote
        this.layoutArticleLookup = this.layoutArticleLookup_create()
        return this.layoutLookup;
    },
    layoutLookup_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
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
                    cols: [
                        {id: "html"},
                        {id: "lookup_righttool", width:"content"}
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
                cols: [
                {id: "html"},
                {id: "lookup_righttool", width:"content"}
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
            css: "dhx_widget--border_right",
            collapsed: true,
            });
            mysidebar.data.load("/widget/lookup_right_tool.json");
            mysidebar.events.on("click", function (id) {
            switch (id) {
                case "article_site":
                // this.popup = new PopupDHX({
                //   css: "dhx_widget--bordered",
                // });
                // this.popup.attachHTML("<div style='padding: 16px; text-align: center'>Hi there, <br/> welcome to DHTMLX-vue popup sample</div>");
                // that.popup.Show()
                default:
                this.select(id);
                that.reloadQuestions();
            }
        });
        return mysidebar;
    },
    toolbarQuestions_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bordered",
            data: [
                {
                id:"search",
                type: "input",
                icon: " iconfont icon-sousuo", 
                placeholder:"请输入关键字",
                // value: "",
                tooltip: "通过关键字筛选"
                },
                {
                id:"clear",
                icon: "iconfont icon-qingkong",          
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
                that.listQuestions.data.filter(function(item){
                    return item.title.includes(newvalue);
                });
            }else{
                that.listQuestions.data.filter();
            }
        });
        myevents.on("click",function(id){
            if(id=="clear"){
                this.setState({search:""});
                that.reloadQuestions();
            }
        });
    },
    listQuestions_create() {
        var mylist = new ListDHX(null, {
            css: "dhx_widget--bordered",
            template: function templateQuestions(item) {
                var tips = "作者:" + item.author + ", 最初创建:" + item.createdate +
                " " + item.createtime + ", 最后修改:" + item.modifydate + " " + item.modifytime;
                var template = '<div class="list_item">';
                template = template + '<strong title="' + tips + '">' + item.title + "</strong>";
                template = template + "</div>";
                return template;
            }
        });
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = false;
        return mylist;
    },
    
    // function templateQuestions(item) {
    //     var tips = "作者:" + item.author + ", 最初创建:" + item.createdate +
    //     " " + item.createtime + ", 最后修改:" + item.modifydate + " " + item.modifytime;
    //     var template = '<div class="list_item">';
    //     template = template + '<strong title="' + tips + '">' + item.title + "</strong>";
    //     template = template + "</div>";
    //     return template;
    // }
    listQuestions_events() {
        var that = this;
        var myevents = this.listQuestions.events
        myevents.on("click", function (id) {
            that.listQuestions.setFocus(id);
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
    reloadQuestions: function () {
        var url = docsFile + "list.json";
        this.listQuestions.data.removeAll();
        this.listQuestions.data.load(url);
        this.toolbarQuestions.setState({search:""});
    },
    reloadDetail: function (object, id) {
        var selectedQuestion = id;
        var desHTML = "<div>" + selectedQuestion + " TODO </div>";
        object.getCell("description").attachHTML(desHTML);
        var content = "";
        AjaxDHX.get("/article", {id: selectedQuestion})
        .then(function (res) {
            MessageDHX({
                text: res.msg,
                expire: 1000,
            });
            content = res.data['0']['content'] // 文章内容
            var contentHtml = marked.parse(content)
            object.getCell("html").attachHTML(contentHtml);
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
    layoutArticleLookup
}