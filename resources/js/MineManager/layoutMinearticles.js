/* 我的文集 */
import 'default-passive-events';
import { ajax, DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Tree as TreeDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import { Popup as PopupDHX } from "dhx-suite-package";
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
import { layoutArticleLookup } from "../LookupManager/layoutLookup";
import { marked } from 'marked';
// scrollViewConfig.enable = true;
// scrollViewConfig.autoHide = false;
// import { windowArticleLookup } from "../LookupManager/layoutLookup";


var LayoutMinearticles = ({
    // 0
    layoutMinearticles: null,
    // 1
    toolbarMyarticles: null,
    datatoolbarMyarticles: new TreeCollection(),
    // 2
    gridMyarticles: null,
    datagridMyarticles: new DataCollection(),
    init(){
        // layoutMinearticles
        this.layoutMinearticles = this.layoutMinearticles_create()
        // toolbarMyarticles
        this.toolbarMyarticles = this.toolbarMyarticles_create()
        this.toolbarMyarticles_event()
        this.toolbarMyarticles_reload()
        this.layoutMinearticles.getCell("toolbarMyarticles").attach(this.toolbarMyarticles)
        // gridMyarticles
        this.gridMyarticles = this.gridMyarticles_create()
        this.gridMyarticles_reload()
        this.gridMyarticles_event()
        this.layoutMinearticles.getCell("gridMyarticles").attach(this.gridMyarticles)
        // windowArticleLookup
        this.layoutArticleLookup = layoutArticleLookup
        return this.layoutMinearticles;
    },
    layoutMinearticles_create(){
        var mylayout = new LayoutDHX(null, {
            header: "我的文章",
            rows: [
                {
                    id: "toolbarMyarticles"
                },
                {
                    id: "gridMyarticles"
                }
            ]
        });
        return mylayout;
    },
    toolbarMyarticles_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarMyarticles,
        });
        return mytoolbar;
    },
    toolbarMyarticles_event() {
        var that = this;
        var myevents = this.toolbarMyarticles.events;
        myevents.on("click", function (id, e) {
            var articleids = that.getSelectedIds(that.gridMyarticles);
            switch (id) {
                case "new":
                    var popupArticleNew = new PopupDHX({
                        css: "dhx_widget--bordered"
                    })
                    popupArticleNew.attachHTML("<div style='padding: 20px; font-size: 20px; font-color: 'blue'; text-align: center'>请点击左侧标签栏中「提交」以上传文章</div>"),
                    popupArticleNew.show(document.querySelector("[data-dhx-id=new]"))
                    break;
                case "delete":
                    if(articleids.length != 0){
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除此文集吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.articlesDelete(articleids);
                                console.log("已确认删除id为" + articleids + "的文集")
                            }
                        })
                    }
                    break;
                case "addto":
                    if(articleids.length != 0){
                        that.articlesAddto(articleids);
                        console.log("已添加文章" + articleids + "至文集" + "categoryid")
                    }
                    break;
                case "refresh":
                    that.gridMyarticles_reload();
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
          switch (id) {
            case "keywords":
              that.gridMyarticles_reload();
              break;
          }
        });
    },
    toolbarMyarticles_reload() {
        var mydata = [
            {
                id: "new",
                icon: "dxi dxi-plus",
                value: "新建",
                count: 0,
            },
            {
                id: "delete",
                icon: "dxi dxi-delete",
                value: "删除",
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
                icon: "icon-shanchu",
                value: "刷新",
                icon: "dxi dxi-rotate-right"
            },
            {
                type: "spacer",
            },
            {
                id: "keywords",
                type: "input",
                placeholder: "请输入查找关键字",
                tooltip:
                "可输入文集标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "dxi dxi-magnify",
            },
        ];
        this.datatoolbarMyarticles.parse(mydata);
    },
    gridMyarticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridMyarticles,
            columns: [
                {
                    width: 70,
                    id: "cntr",
                    header: [{ text: "序号", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridMyarticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 100,
                    id: "creator",
                    header: [{ text: "作者", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    width: 300,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 100,
                    id: "category",
                    header: [{ text: "类别", align: "center" }],
                    align: "center",
                },
                {
                    width: 100,
                    id: "filesize",
                    header: [{ text: "文件大小", align: "center" }],
                    align: "center",
                },
                {
                    width: 150,
                    id: "modifytime",
                    header: [{ text: "修改日期", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    id: "keyword",
                    header: [{ text: "关键字", align: "center" }],
                    align: "center",
                },
                {
                    autoWidth: true,
                    id: "remark",
                    header: [{ text: "备注", align: "left" }],
                    align: "left",
                },
                
            ],
        });
        return mygrid;
    },
    gridMyarticles_reload() {
        var that = this;
        AjaxDHX.get("/mine/datagridMyarticles", {})
        .then(function (res) {
            switch (res.msgid) {
                case 100: // 验证器未通过
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                            header: field,
                            text: res.errs[field].join(""),
                            buttons: ["关闭"],
                        });
                    }
                    break;
                case 200: // 正常获取数据
                case 201: // 获取空数据
                    // MessageDHX({
                    //     text: res.msg,
                    //     expire: 1000,
                    // });
                    that.datagridMyarticles.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    gridMyarticles_event(){
        var that = this;
        var myevents = this.gridMyarticles.events;
        myevents.on("cellDblClick", function(row,column,e){
                var id = row.id;
                var title = row.title;
                if(that.windowArticleLookup != undefined){
                    that.windowArticleLookup.hide();
            }
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.reloadDetail(layoutArticleLookup, id);
            that.windowArticleLookup.attach(layoutArticleLookup);
            that.windowArticleLookup.show();
            
        });
    },
    windowArticleLookup_create(title){
        var mywindow = new WindowDHX({
            width: document.body.clientWidth * 0.8,
            height: document.body.clientHeight * 0.9,
            title: title,
            id: "submit_window",
            closable: true,
            movable: true,
            resizable: true,
            viewportOverflow:true
        });
        mywindow.scrollView.config.enable = true;
        return mywindow;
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
    articlesDelete(articleids){
        var that = this;
        AjaxDHX.delete("/mine/articlesDelete", {
            articleids: articleids,
            _token: that.getCSRF(),
        }).then(function(res){
            that.datagridMyarticles.remove(articleids)
            MessageDHX({
                text: res.msg,
                expire: 1000
            })
        })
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

var layoutMinearticles = LayoutMinearticles.init()

export{
    layoutMinearticles
}
    