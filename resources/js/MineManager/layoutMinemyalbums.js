/* 我的文集 */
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
import { layoutArticleLookup } from "../LookupManager/layoutLookup";
import { marked } from 'marked';

var LayoutMinemyalbums = ({
    // 0
    layoutMinemyalbums: null,
    // 1.1
    toolbarMyalbums: null,
    datatoolbarMyalbums: new TreeCollection(),
    // 1.2
    gridMyalbums: null,
    datagridMyalbums: new DataCollection(),
    // 2.1
    toolbarMyalbumcatalog: null,
    datatoolbarMyalbumcatalog: new TreeCollection(),
    // 2.2
    gridMyalbumcatalog: null,
    datagridMyalbumcatalog: new DataCollection(),

    init(){
        // layoutMinemyalbums
        this.layoutMinemyalbums = this.layoutMinemyalbums_create()
        this.toolbarMyalbums = this.toolbarMyalbums_create()
        this.toolbarMyalbums_reload()
        this.toolbarMyalbums_event()
        this.layoutMinemyalbums.getCell("toolbarMyalbums").attach(this.toolbarMyalbums)
        // gridMyalbums
        this.gridMyalbums = this.gridMyalbums_create()
        this.gridMyalbums_reload()
        this.gridMyalbums_event()
        this.layoutMinemyalbums.getCell("gridMyalbums").attach(this.gridMyalbums)
        this.paginationMyalbums = this.paginationMyalbums_create()
        this.layoutMinemyalbums.getCell("paginationMyalbums").attach(this.paginationMyalbums)
        // toolbarMyalbumcatalog        
        this.toolbarMyalbumcatalog = this.toolbarMyalbumcatalog_create()
        this.toolbarMyalbumcatalog_reload()
        this.toolbarMyalbumcatalog_event()
        this.layoutMinemyalbums.getCell("toolbarMyalbumcatalog").attach(this.toolbarMyalbumcatalog)
        // gridMyalbumcatalog
        this.gridMyalbumcatalog = this.gridMyalbumcatalog_create()
        this.gridMyalbumcatalog_event()
        this.layoutMinemyalbums.getCell("gridMyalbumcatalog").attach(this.gridMyalbumcatalog)
        this.paginationMyalbumcatalog = this.paginationMyalbumcatalog_create()
        this.layoutMinemyalbums.getCell("paginationMyalbumcatalog").attach(this.paginationMyalbumcatalog)
        // windowArticleLookup
        this.layoutArticleLookup = layoutArticleLookup
        return this.layoutMinemyalbums
    },

    layoutMinemyalbums_create(){
        var mylayout = new LayoutDHX(null, {
            cols: [
                {
                    header: "我创建的文集",
                    collapsable: true,
                    resizable: true,
                    rows: [{
                            id: "toolbarMyalbums"
                        },
                        {
                            id: "gridMyalbums"
                        },
                        {
                            id: "paginationMyalbums"
                        }
                    ],
                },
                {
                    header: "目录（双击查看）",
                    collapsable: true,
                    rows: [{
                            id: "toolbarMyalbumcatalog"
                        },
                        {
                            id: "gridMyalbumcatalog"
                        },
                        {
                            id: "paginationMyalbumcatalog"
                        }
                    ],
                },
                // {
                //   id: "layoutMyalbumsContent",
                // }
            ]
        });
        return mylayout;
    },

    toolbarMyalbums_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarMyalbums,
        });
        return mytoolbar;
    },
    toolbarMyalbums_event() {
        var that = this;
        var myevents = that.toolbarMyalbums.events;
        myevents.on("click", function (id, e) {
            var albumids = that.getSelectedIds(that.gridMyalbums);
            switch (id) {
                case "new":
                    // that.windowMyalbumsInsert = that.windowMyalbumsInsert_create();
                    // that.windowMyalbumsInsert_event();
                    // that.windowMyalbumsInsert_reload();
                    break;
                case "delete":
                    if(albumids.length != 0){
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除此文集吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.myalbumsDelete(albumids);
                                console.log("已确认删除id为" + albumids + "的文集")
                            }
                        })
                    }
                case "refresh":
                    that.gridMyalbums_reload();
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    that.gridMyalbums_reload();
                    break;
            }
        });
    },
    toolbarMyalbums_reload() {
        var that = this;
        var mydata = [
            {
                id: "new",
                // icon: "dxi dxi-plus",
                value: "新建",
                count: 0,
            },
            {
                id: "delete",
                value: "删除",
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
                value: "刷新",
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
        that.datatoolbarMyalbums.parse(mydata);
    },
    gridMyalbums_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridMyalbums,
            dragMode: "both",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridMyalbums.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "albumname",
                    header: [{ text: "文集名称", align: "center" }],
                    align: "left",
                },
                {
                    width: 80,
                    id: "detail",
                    header: [{ text: "详细信息", align: "center" }],
                    align: "center",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridMyalbums_event(){
        var that = this;
        var myselection = this.gridMyalbums.selection;
        myselection.events.on("AfterSelect", function(row, col){
            var selectobject = myselection.getCell();
            var id = selectobject.row.id;
            that.gridMyalbumcatalog_reload(id);
        });
    },
    gridMyalbums_reload(){
        var that = this;
        AjaxDHX.get("/mine/datagridMyalbums", {})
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
                    MessageDHX({
                        text: res.msg,
                        expire: 3000,
                    });
                    that.datagridMyalbums.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationMyalbums_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--bordered dhx_widget--no-border_top",
            data: this.gridMyalbums.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    toolbarMyalbumcatalog_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarMyalbumcatalog,
        });
        return mytoolbar;
    },
    toolbarMyalbumcatalog_event() {
        var that = this;
        var myevents = this.toolbarMyalbumcatalog.events;
        myevents.on("click", function (id, e) {
            var articleids = that.getSelectedIds(that.gridMyalbumcatalog);
            switch (id) {
                // case "insert":
                //   that.windowMyalbumsInsert = that.windowMyalbumsInsert_create();
                //   that.windowMyalbumsInsert_event();
                //   that.windowMyalbumsInsert_reload();
                //   break;
                case "delete":
                    if(articleids.length != 0){
                        ConfirmDHX({
                            header: "确认取消收藏?",
                            text: "确定要取消收藏此文章吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                that.myalbumcatalogDelete(articleids);
                                console.log("已取消收藏id为" + articleids + "的文章");
                                var albumid = that.gridMyalbums.selection.getCell().row.id;
                                that.gridMyalbumcatalog_reload(albumid);
                            }
                        })
                    }
                    break;
                case "refresh":
                    var albumid = that.gridMyalbums.selection.getCell().row.id;
                    that.gridMyalbumcatalog_reload(albumid);
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                that.gridMyalbumcatalog_reload();
                break;
            }
        });
    },
    toolbarMyalbumcatalog_reload() {
        var that = this;
        var mydata = [
            // {
            //   id: "insert",
            //   icon: "dxi dxi-plus",
            //   value: "添加",
            //   count: 0,
            // },
            {
                id: "delete",
                value: "删除",
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
                value: "刷新",
            },
            {
                type: "spacer",
            },
            {
                id: "keywords",
                type: "input",
                placeholder: "请输入查找关键字",
                tooltip:
                "可输入作者或文章标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "dxi dxi-magnify",
            },
        ];
        that.datatoolbarMyalbumcatalog.parse(mydata);
    },
    gridMyalbumcatalog_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridMyalbumcatalog,
            dragMode: "both",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridMyalbumcatalog.getIndex(row.id) + 1;
                },
                },
                {
                    width: 70,
                    id: "creator",
                    header: [{ text: "作者", align: "left" }],
                    align: "left",
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "文章标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 80,
                    id: "detail",
                    header: [{ text: "详细信息", align: "left" }],
                    align: "left",
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridMyalbumcatalog_event(){
        var that = this;
        var myevents = this.gridMyalbumcatalog.events;
        myevents.on("cellDblClick", function(row,column,e){
            var id = row.id;
            var title = row.title;
            that.windowArticleLookup = that.windowArticleLookup_create(title);
            that.reloadDetail(layoutArticleLookup, id);
            that.windowArticleLookup.attach(layoutArticleLookup);
            that.windowArticleLookup.show();
        });
        // var myselection = this.gridMyalbumcatalog.selection;
        // myselection.events.on("AfterSelect", function(row, col){
        //   var selectobject = myselection.getCell();
        //   var id = selectobject.row.id;
        //   var title = selectobject.row.title;
        //   that.windowArticleLookup = that.windowArticleLookup_create(title);
        //   that.reloadDetail(layoutArticleLookup, id);
        //   that.windowArticleLookup.attach(layoutArticleLookup);
        //   that.windowArticleLookup.show();
        // });
    },
    gridMyalbumcatalog_reload(id){
        var that = this;
        AjaxDHX.get("/mine/datagridMyalbumcatalog", {albumid: id})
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
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
                    that.datagridMyalbumcatalog.parse(res.data);
                    break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationMyalbumcatalog_create(){
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--bordered dhx_widget--no-border_top",
            data: this.gridMyalbumcatalog.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    windowArticleLookup_create(title){
        var mywindow = new WindowDHX({
            width: 900,
            height: 700,
            title: title,
            id: "submit_window",
            closable: true,
        });
        mywindow.scrollView.config.enable = true;
        return mywindow;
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
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    myalbumsDelete(albumids) {
        AjaxDHX.delete("/mine/myalbumsDelete", {
            albumids: albumids,
            _token: this.getCSRF(),
        })
        .then(function (res) {
            switch (res.msgid) {
                case 100:
                    var field;
                    for (field in res.errs) {
                        AlertDHX({
                        text: res.errs[field].join(","),
                        buttons: ["关闭"],
                        });
                    }
                break;
                case 200:
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
                    // 删除数据
                    that.datagridMyalbums.remove(albumids);
                    break;
                    case 201:
                AlertDHX({
                    text: res.msg,
                    buttons: ["关闭"],
                });
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    myalbumcatalogDelete(articleids){
        AjaxDHX.get("/mine/myalbumcatalogDelete", {
            articleids: articleids,
            // _token: this.getCSRF(),
        })
        .then(function (res) {
            switch (res.msgid) {
                case 100:
                var field;
                for (field in res.errs) {
                    AlertDHX({
                        text: res.errs[field].join(","),
                        buttons: ["关闭"],
                    });
                }
                break;
                case 200:
                    MessageDHX({
                        text: res.msg,
                        expire: 1000,
                    });
                    // 删除数据
                    that.datagridMyalbumcatalog.remove(articleids);
                    break;
                case 201:
                AlertDHX({
                    text: res.msg,
                    buttons: ["关闭"],
                });
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    }
})

var layoutMinemyalbums = LayoutMinemyalbums.init()

export{
    layoutMinemyalbums
}

    