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

var LayoutMinecollectalbums = ({
    // 0
    layoutMinecollectalbums: null,
    // 1.1
    toolbarCollectalbums: null,
    datatoolbarCollectalbums: new TreeCollection(),
    // 1.2
    gridCollectalbums: null,
    datagridCollectalbums: new DataCollection(),
    // 2.1
    toolbarCollectalbumcatalog: null,
    datatoolbarCollectalbumcatalog: new TreeCollection(),
    // 2.2
    gridCollectalbumcatalog: null,
    datagridCollectalbumcatalog: new DataCollection(),

    init(){
        // layoutMinecollectalbums
        this.layoutMinecollectalbums = this.layoutMinecollectalbums_create()
        this.toolbarCollectalbums = this.toolbarCollectalbums_create()
        this.toolbarCollectalbums_reload()
        this.layoutMinecollectalbums.getCell("toolbarCollectalbums").attach(this.toolbarCollectalbums)
        this.toolbarCollectalbumcatalog = this.toolbarCollectalbumcatalog_create()
        this.toolbarCollectalbumcatalog_reload()
        this.layoutMinecollectalbums.getCell("toolbarCollectalbumcatalog").attach(this.toolbarCollectalbumcatalog)
        // gridCollectalbums
        this.gridCollectalbums = this.gridCollectalbums_create()
        this.gridCollectalbums_reload()
        this.gridCollectalbums_event()
        this.layoutMinecollectalbums.getCell("gridCollectalbums").attach(this.gridCollectalbums)
        this.paginationCollectalbums = this.paginationCollectalbums_create()
        this.layoutMinecollectalbums.getCell("paginationCollectalbums").attach(this.paginationCollectalbums)
        // gridCollectalbumcatalog
        this.gridCollectalbumcatalog = this.gridCollectalbumcatalog_create()
        this.gridCollectalbumcatalog_event()
        this.layoutMinecollectalbums.getCell("gridCollectalbumcatalog").attach(this.gridCollectalbumcatalog)

        this.paginationCollectalbumcatalog = this.paginationCollectalbumcatalog_create()
        this.layoutMinecollectalbums.getCell("paginationCollectalbumcatalog").attach(this.paginationCollectalbumcatalog)
        // windowArticleLookup
        this.layoutArticleLookup = layoutArticleLookup
        return this.layoutMinecollectalbums
    },

    layoutMinecollectalbums_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    header: "我收藏的文集",
                    collapsable: true,
                    resizable: true,
                    type: "none",
                    rows: [{
                            id: "toolbarCollectalbums"
                        },
                        {
                            id: "gridCollectalbums"
                        },
                        {
                            id: "paginationCollectalbums"
                        }
                    ],
                },
                {
                    header: "目录（双击查看）",
                    collapsable: true,
                    type: "none",
                    rows: [{
                        id: "toolbarCollectalbumcatalog"
                        },
                        {
                        id: "gridCollectalbumcatalog"
                        },
                        {
                        id: "paginationCollectalbumcatalog"
                        }
                    ],
                },
                // {
                //   id: "layoutCollectalbumsContent",
                // }
            ]
        });
        return mylayout;
    },
    toolbarCollectalbums_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarCollectalbums,
        });
        return mytoolbar;
    },
    toolbarCollectalbums_event() {
        var that = this;
        var myevents = this.toolbarMyalbums.events;
        myevents.on("click", function (id, e) {
            var albumid = that.gridCollectalbums.selection.getCell().row.id;
            switch (id) {
                case "insert":
                    // that.windowMyalbumsInsert = that.windowMyalbumsInsert_create();
                    // that.windowMyalbumsInsert_event();
                    // that.windowMyalbumsInsert_reload();
                    break;
                case "delete":
                    if(albumid.length != 0){
                        ConfirmDHX({
                            header: "确认取消",
                            text: "确定要取消收藏此文集吗？",
                            buttons: ["取消", "确认"],
                        })
                        .then(function(id){
                            if(id){
                                console.log("222已确认删除文集" + albumid)
                                that.collectalbumDelete(albumid);
                                console.log("已取消收藏文集" + albumid)
                                that.gridCollectalbums_reload();
                            }
                        })
                    }
                    break;
                case "refresh":
                    that.gridCollectalbums_reload();
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    that.gridCollectalbums_reload();
                    break;
            }
        });
    },
    toolbarCollectalbums_reload() {
        var mydata = [
            // {
            //   id: "insert",
            //   icon: "dxi dxi-plus",
            //   value: "添加",
            //   count: 0,
            // },
            {
                id: "delete",
                value: "取消收藏",
                icon: "dxi dxi-close",
                count: 0,
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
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
        this.datatoolbarCollectalbums.parse(mydata);
    },
    gridCollectalbums_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridCollectalbums,
            dragMode: "both",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridCollectalbums.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "albumname",
                    header: [{ text: "文集名称", align: "left" }],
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
    gridCollectalbums_event(){
        var that = this;
        var myselection = this.gridCollectalbums.selection;
        myselection.events.on("AfterSelect", function(row, col){
            var selectobject = myselection.getCell();
            var id = selectobject.row.id;
            that.gridCollectalbumcatalog_reload(id);
        });
    },
    gridCollectalbums_reload(){
        var that = this;
        AjaxDHX.get("/mine/datagridCollectalbums", {})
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
                //   text: res.msg,
                //   expire: 1000,
                // });
                that.datagridCollectalbums.parse(res.data);
                break;
            }
          })
          .catch(function (err) {
            console.log(err);
          });
    },
    paginationCollectalbums_create(){
        var mypagination = new PaginationDHX(null, {
            data: this.gridCollectalbums.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    toolbarCollectalbumcatalog_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarCollectalbumcatalog,
        });
        return mytoolbar;
    },
    toolbarCollectalbumcatalog_event() {
        var that = this;
        var myevents = this.toolbarCollectalbumcatalog.events;
        myevents.on("click", function (id, e) {
            var albumids = that.getSelectedIds();
            switch (id) {
                case "insert":
                    that.windowCollectalbumsInsert = that.windowCollectalbumsInsert_create();
                    that.windowCollectalbumsInsert_event();
                    that.windowCollectalbumsInsert_reload();
                    break;
                case "delete":
                    that.CollectalbumsDelete(albumids);
                    break;
                case "refresh":
                    that.gridCollectalbums_reload();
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
    toolbarCollectalbumcatalog_reload() {
        var mydata = [
            {
                id: "insert",
                icon: "dxi dxi-format-quote-close",
                value: "添加至我的",
                count: 0,
            },
            {
                type: "separator",
            },
            {
                id: "refresh",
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
                "可输入作者或文章标题的部分关键字，可同时包含多个关键字，以空格分隔。",
                icon: "dxi dxi-magnify",
            },
        ];
        this.datatoolbarCollectalbumcatalog.parse(mydata);
    },
    gridCollectalbumcatalog_create(){
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridCollectalbumcatalog,
            dragMode: "both",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridCollectalbumcatalog.getIndex(row.id) + 1;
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
    gridCollectalbumcatalog_event(){
        var that = this;
        var myevents = this.gridCollectalbumcatalog.events;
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
        // var myselection = this.gridCollectalbumcatalog.selection;
        // myselection.events.on("AfterSelect", function(row, col){
        //   var selectobject = myselection.getCell();
        //   var id = selectobject.row.id;
        //   var title = selectobject.row.title;
        //   that.windowArticleLookup = that.windowArticleLookup_create(title);
        //   that.reloadDetail(that.layoutArticleLookup, id);
        //   that.windowArticleLookup.attach(that.layoutArticleLookup);
        //   that.windowArticleLookup.show();
        // });
    },
    gridCollectalbumcatalog_reload(id){
        var that = this;
        AjaxDHX.get("/mine/datagridCollectalbumcatalog", {albumid: id})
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
                that.datagridCollectalbumcatalog.parse(res.data);
                break;
            }
        })
        .catch(function (err) {
            console.log(err);
        });
    },
    paginationCollectalbumcatalog_create(){
        var mypagination = new PaginationDHX(null, {
            data: this.gridCollectalbumcatalog.data
        });
        mypagination.setPageSize(20)
        return mypagination;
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
    getSelectedIds(object) {
        var ids = [];
        var cells = object.selection.getCells();
        for (var i = 0; i < cells.length; i++) {
            ids.push(cells[i].row.id);
        }
        return ids;
    },
    collectalbumDelete(albumid){
        var that = this;
        AjaxDHX.delete("/mine/collectalbumDelete", {
            albumid: albumid,
            _token: that.getCSRF(),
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
                    // 客户端删除数据
                    that.datagridCollectalbum.remove(articleids);
                    that.datagridCollectalbumcatalog.removeAll();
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
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMinecollectalbums = LayoutMinecollectalbums.init()

export{
    layoutMinecollectalbums
}

    