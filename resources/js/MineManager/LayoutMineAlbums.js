/* 文集 */
import {
    DataCollection,
    Layout as LayoutDHX,
    TreeCollection,
    Toolbar as ToolbarDHX,
    List as ListDHX,
    Grid as GridDHX,
    Form as FormDHX,
    Popup as PopupDHX,
    Pagination as PaginationDHX,
    Tabbar as TabbarDHX,
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    Tree as TreeDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX
} from "dhx-suite-package";
import { marked } from 'marked';
import { Helpers } from "../kinghelpers";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import 'highlight.js/styles/atom-one-dark.css'
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
const hljs = require('highlight.js');

marked.setOptions({
    renderer: new marked.Renderer(),
    highlight: function (code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'bash';
        return hljs.highlight(code, { language }).value;
    },
    langPrefix: 'hljs language-', // highlight.js css expects a top-level 'hljs' class.
    pedantic: false,
    gfm: true,
    breaks: true,
    smartLists: true,
    smartypants: true,
});

var LayoutMineAlbums = ({
    // 0
    layoutMineAlbums: null,
    // 1.1
    toolbarAlbums: null,
    datatoolbarAlbums: new TreeCollection(),
    // 1.2
    gridAlbums: null,
    datagridAlbums: new DataCollection(),
    // 2
    tabbarAlbum: null,
    layoutAlbumCatalog: null,
    layoutAlbumPreview: null,
    // 2.1.1
    toolbarAlbumCatalog: null,
    datatoolbarAlbumCatalog: new TreeCollection(),
    // 2.1.2
    gridAlbumCatalog: null,
    datagridAlbumCatalog: new DataCollection(),
    formAlbumNew: null,
    formArticleAdd: null,
    datagridFormArticles: new DataCollection(),
    // 2.2
    popupAlbumNew: null,
    popupArticleAdd: null,
    sidebarAlbumtools: null, //todo

    treeMyCategories: null,
    datatreeMyCategories: new TreeCollection(),
    treePublicCategories: null,
    datatreePublicCategories: new TreeCollection(),

    popupAlbumSubmit: null,
    layoutAlbumSubmit: null,
    toolbarAlbumSubmit: null,

    init() {
        // layoutMineAlbums
        this.layoutMineAlbums = this.layoutMineAlbums_create()
        this.layoutMineAlbums_event()
        this.layoutMineAlbums_reload()
        return this.layoutMineAlbums
    },
    reload() {
        this.toolbarAlbums_reload()
        this.gridAlbums_reload()
        this.toolbarAlbumCatalog_reload()
    },
    layoutMineAlbums_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    header: "文集",
                    resizable: true,
                    collapsable: true,
                    type: "none",
                    rows: [{
                        id: "toolbarAlbums"
                    },
                    {
                        id: "gridAlbums"
                    },
                    {
                        id: "paginationAlbums"
                    }
                    ],
                },
                {
                    id: "tabbarAlbum",
                    width: "50%"
                },
            ]
        });

        return mylayout;
    },
    layoutMineAlbums_event() {

    },
    layoutMineAlbums_reload() {
        // toolbarAlbums
        this.toolbarAlbums = this.toolbarAlbums_create()
        this.toolbarAlbums_event()
        this.toolbarAlbums_reload()
        this.layoutMineAlbums.getCell("toolbarAlbums").attach(this.toolbarAlbums)
        // gridAlbums
        this.gridAlbums = this.gridAlbums_create()
        this.gridAlbums_event()
        this.gridAlbums_reload()
        this.layoutMineAlbums.getCell("gridAlbums").attach(this.gridAlbums)
        this.paginationAlbums = this.paginationAlbums_create()
        this.paginationAlbums_event()
        this.paginationAlbums_reload()
        this.layoutMineAlbums.getCell("paginationAlbums").attach(this.paginationAlbums)
        // tabbarAlbum
        this.layoutAlbumCatalog = this.layoutAlbumCatalog_create()
        this.layoutAlbumCatalog_event()
        this.layoutAlbumCatalog_reload()
        this.layoutAlbumPreview = this.layoutAlbumPreview_create()
        this.layoutAlbumPreview_event()
        this.layoutAlbumPreview_reload()
        this.tabbarAlbum = this.tabbarAlbum_create()
        this.tabbarAlbum_event()
        this.tabbarAlbum_reload()
        this.layoutMineAlbums.getCell("tabbarAlbum").attach(this.tabbarAlbum)
        // 右侧目录先创建没有数据的框架，数据加载在gridAlbums的afterSelect事件中
        // toolbarAlbumCatalog
        this.toolbarAlbumCatalog = this.toolbarAlbumCatalog_create()
        this.toolbarAlbumCatalog_event()
        this.toolbarAlbumCatalog_reload()
        this.layoutAlbumCatalog.getCell("toolbarAlbumCatalog").attach(this.toolbarAlbumCatalog)
        // gridAlbumCatalog
        this.gridAlbumCatalog = this.gridAlbumCatalog_create()
        this.gridAlbumCatalog_event()
        this.layoutAlbumCatalog.getCell("gridAlbumCatalog").attach(this.gridAlbumCatalog)
        this.paginationAlbumCatalog = this.paginationAlbumCatalog_create()
        this.paginationAlbumCatalog_event()
        this.layoutAlbumCatalog.getCell("paginationAlbumCatalog").attach(this.paginationAlbumCatalog)

        this.popupAlbumSubmit = this.popupAlbumSubmit_create()
        this.popupAlbumSubmit_event()
        this.popupAlbumSubmit_reload()

        this.layoutAlbumSubmit = this.layoutAlbumSubmit_create()
        this.layoutAlbumSubmit_event()
        this.layoutAlbumSubmit_reload()
        this.popupAlbumSubmit.attach(this.layoutAlbumSubmit)
    },
    tabbarAlbum_create() {
        var that = this;
        var mytabbar = new TabbarDHX(null, {
            mode: "top",
            tabAutoWidth: true,
            // tabHeight: "36px",
            tabAlign: "middle",
            activeTab: "Catalog",
            views: [
                { id: "Catalog", tab: "目录" },
                { id: "Preview", tab: "预览" },
            ]
        });
        return mytabbar;
    },
    tabbarAlbum_event() {

    },
    tabbarAlbum_reload() {
        var mytabbar = this.tabbarAlbum
        mytabbar.getCell("Catalog").attach(this.layoutAlbumCatalog)
        mytabbar.getCell("Preview").attach(this.layoutAlbumPreview)
    },
    layoutAlbumCatalog_create() {
        var mylayout = new LayoutDHX(null, {
            type: "none",
            rows: [{
                id: "toolbarAlbumCatalog"
            },
            {
                id: "gridAlbumCatalog"
            },
            {
                id: "paginationAlbumCatalog"
            }
            ],
        })
        return mylayout;
    },
    layoutAlbumCatalog_event() {

    },
    layoutAlbumCatalog_reload() {

    },
    layoutAlbumPreview_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
                {
                    id: "lookup_content",
                    resizable: true,
                    cols: [
                        {
                            id: "htmlTheAlbum",
                            padding: 20,
                        },
                        {
                            id: "lookup_righttool",
                            width: "content",
                        }
                    ]
                }]
        })
        return mylayout;
    },
    layoutAlbumPreview_event() {

    },
    layoutAlbumPreview_reload() {

    },
    toolbarAlbums_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarAlbums,
        });
        return mytoolbar;
    },
    toolbarAlbums_event() {
        var that = this;
        var myevents = that.toolbarAlbums.events;
        myevents.on("click", function (id, e) {
            switch (id) {
                case "new":
                    that.formAlbumNew = that.formAlbumNew_create()
                    that.formAlbumNew_event()
                    that.popupAlbumNew = that.popupAlbumNew_create()
                    that.popupAlbumNew.attach(that.formAlbumNew)
                    that.popupAlbumNew.show(document.querySelector("[data-dhx-id=new]"));
                    break;
                case "delete":
                    var albumid = that.gridAlbums.selection.getCell().row.id;
                    var albumIsMine = that.gridAlbums.selection.getCell().row.isMine;
                    if (albumid.length != 0) {
                        ConfirmDHX({
                            header: "确认删除?",
                            text: "一旦删除不可恢复，确定要删除或取消收藏这些文集吗？",
                            buttons: ["取消", "确认"],
                        })
                            .then(function (id) {
                                if (id) {
                                    if (albumIsMine) {
                                        that.myalbumDelete(albumid);
                                    } else {
                                        that.myalbumDiscard(albumid);
                                    }
                                    that.gridAlbums_reload();
                                }
                            })
                    }
                    break;
                case "refresh":
                    that.datagridAlbums.removeAll()
                    that.datagridAlbumCatalog.removeAll()
                    that.gridAlbums_reload();
                    if (that.gridAlbums.selection.getCell() != undefined) {
                        var albumid = that.gridAlbums.selection.getCell().row.id;
                        that.gridAlbumCatalog_reload(albumid);
                        that.htmlTheAlbum_reload(albumid)
                    }
                    break;
                case "release":
                    that.layoutAlbumSubmit_reload()
                    that.popupAlbumSubmit.show(document.querySelector("[data-dhx-id=release]"), {
                        centering: true,
                        auto: true,
                        mode: "left",
                        indent: 0
                    });
                    that.popupAlbumSubmit.hide()
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    that.gridAlbums_reload(newValue);
                    break;
            }
        });
    },
    toolbarAlbums_reload() {
        var that = this;
        var mydata = [
            {
                id: "new",
                icon: "dxi dxi-plus",
                value: "新建",
                count: 0,
            },
            {
                id: "delete",
                value: "删除",
                icon: "dxi dxi-delete"
            },
            {
                id: "refresh",
                value: "刷新",
                icon: "dxi dxi-rotate-right"
            },
            {
                id: "release",
                value: "提交",
                icon: "dxi dxi-arrow-up"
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
        that.datatoolbarAlbums.parse(mydata);
    },
    gridAlbums_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridAlbums,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    sortable: false,
                    template: function (text, row, col) {
                        return that.datagridAlbums.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 40,
                    id: "user",
                    header: [{ text: "U", align: "center" }],
                    align: "center",
                    sortable: false,
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return row.isMine ? "<i id='myalbum_detail', class='iconfont icon-shoucang'></i>"
                            : "<i id='myalbum_detail', class='iconfont icon-shoucang1'></i>";
                    },
                },
                {
                    autoWidth: true,
                    editable: true,
                    id: "albumname",
                    header: [{ text: "文集名称", align: "center" }],
                    align: "left",
                    template: function (text, row, col) {
                        return row.name;
                    },
                },
                {
                    width: 75,
                    id: "createtime",
                    sortable: false,
                    header: [{ text: "创建日期", align: "center" }],
                    align: "center",
                    template: function (text, row, col) {
                        return dayjs.unix(text).fromNow();
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridAlbums_event() {
        var that = this;
        var myevents = this.gridAlbums.events;
        myevents.on("afterSelect", function (row, col) {
            var albumid = row.id
            var albumIsMine = row.isMine
            if (albumIsMine) {
                that.toolbarAlbumCatalog.enable("add")
                that.toolbarAlbumCatalog.enable("delete")
            } else {
                that.toolbarAlbumCatalog.disable("add")
                that.toolbarAlbumCatalog.disable("delete")
            }
            that.gridAlbumCatalog_reload(albumid);
            that.htmlTheAlbum_reload(albumid)
        });
    },
    gridAlbums_reload(newValue = "") {
        var that = this;
        AjaxDHX.get("/MineManager/GridAlbums/action", {})
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridAlbums.parse(res.data);
                        that.selectDefaultRows_gridAlbums();
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    selectDefaultRows_gridAlbums() {
        Helpers.selectDefaultRows_grid(this.gridAlbums, this.datagridAlbums);
    },
    paginationAlbums_create() {
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridAlbums.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    paginationAlbums_event() {

    },
    paginationAlbums_reload() {

    },
    toolbarAlbumCatalog_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: this.datatoolbarAlbumCatalog,
        });
        return mytoolbar;
    },
    toolbarAlbumCatalog_event() {
        var that = this;
        var myevents = this.toolbarAlbumCatalog.events;
        myevents.on("click", function (id, e) {
            var articleids = that.getSelectedIds(that.gridAlbumCatalog);
            switch (id) {
                case "add":
                    if (that.gridAlbums.selection.getCell() == undefined) {
                        that.popupArticleAdd = that.popupArticleAdd_create()
                        that.popupArticleAdd.attachHTML("<div style='color: #0288d1;padding: 20px; font-size: 20px; color: 'blue'; text-align: center'>请先在左侧选中文集</div>")
                        that.popupArticleAdd.show(document.querySelector("[data-dhx-id=add]"));
                    } else {
                        that.formArticleAdd = that.formArticleAdd_create()
                        that.formArticleAdd_reload()
                        that.formArticleAdd_event()
                        that.popupArticleAdd = that.popupArticleAdd_create()
                        that.popupArticleAdd.attach(that.formArticleAdd)
                        that.popupArticleAdd.show(document.querySelector("[data-dhx-id=add]"));
                    }
                    break;
                case "delete":
                    var albumid = that.gridAlbums.selection.getCell().row.id;
                    if (articleids.length != 0) {
                        ConfirmDHX({
                            header: "确认取消",
                            text: "确定要取消收藏此文章吗？",
                            buttons: ["取消", "确认"],
                        })
                            .then(function (id) {
                                if (id) {
                                    that.myAlbumCatalogDelete(albumid, articleids);
                                }
                            })
                    }
                    break;
                case "refresh":
                    var albumid = that.gridAlbums.selection.getCell().row.id;
                    that.datagridAlbumCatalog.removeAll();
                    that.gridAlbumCatalog_reload(albumid);
                    break;
            }
        });
        myevents.on("inputChange", function (id, newValue) {
            switch (id) {
                case "keywords":
                    var albumid = that.gridAlbums.selection.getCell().row.id;
                    that.gridAlbumCatalog_reload(albumid);
                    // that.htmlTheAlbum_reload(albumid)
                    break;
            }
        });
    },
    toolbarAlbumCatalog_reload() {
        var that = this;
        var mydata = [
            {
                id: "add",
                icon: "dxi dxi-plus",
                value: "添加",
                count: 0,
            },
            {
                id: "delete",
                value: "删除",
                icon: "dxi dxi-close"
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
        that.datatoolbarAlbumCatalog.parse(mydata);
    },
    gridAlbumCatalog_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            data: this.datagridAlbumCatalog,
            dragMode: 'both',
            dragItem: "both",
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridAlbumCatalog.getIndex(row.id) + 1;
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "文章标题", align: "left" }],
                    align: "left",
                },
                {
                    width: 70,
                    id: "creator",
                    header: [{ text: "作者", align: "center" }],
                    align: "center",
                },
                {
                    width: 75,
                    id: "modifytime",
                    header: [{ text: "修改日期", align: "left" }],
                    align: "center",
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return dayjs.unix(text).fromNow();
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridAlbumCatalog_event() {
        var that = this;
        var myevents = this.gridAlbumCatalog.events;
        myevents.on("afterRowDrag", function (data, events) {
            let albumid = that.gridAlbums.selection.getCell().row.id;
            let start = that.datagridAlbumCatalog.getItem(data.start).rank
            if (data.target != null) {
                let target;
                if (data.target[0] != 'u') {
                    target = that.datagridAlbumCatalog.getItem(data.target).rank
                } else {
                    target = 2147483647; // 数据库int最大值
                }
                that.myAlbumCatalogRankChange(albumid, start, target)
            } else {
            }
        });
    },
    gridAlbumCatalog_reload(albumid) {
        var that = this;
        AjaxDHX.get("/MineManager/GridAlbumCatalog/action", { albumid: albumid })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                    case "warning": // 为空
                        Helpers.messageX(res.msg);
                        that.datagridAlbumCatalog.parse(res.data);
                        AwaitRedrawDHX().then(function () {
                            that.selectDefaultRows_gridAlbumCatalog();
                        })
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    selectDefaultRows_gridAlbumCatalog() {
        Helpers.selectDefaultRows_grid(this.gridAlbumCatalog, this.datagridAlbumCatalog);
    },
    paginationAlbumCatalog_create() {
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.gridAlbumCatalog.data
        });
        mypagination.setPageSize(20)
        return mypagination;
    },
    paginationAlbumCatalog_event() {

    },
    paginationAlbumCatalog_reload() {

    },
    popupAlbumNew_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupAlbumNew_event() {

    },
    popupAlbumNew_reload() {

    },
    formAlbumNew_create() {
        var myform = new FormDHX(null, {
            css: "dhx_widget--bg_white",
            width: "100%",
            height: "100%",
            padding: "10px 20px",
            rows: [
                {
                    name: "input",
                    type: "input",
                    inputType: "text",
                    label: "文集名称",
                    width: "300px",
                    height: "70px",
                    require: true
                },
                {
                    label: "编辑简介",
                    name: "textarea",
                    type: "textarea",
                    placeholder: "建议填写",
                    height: "133px",
                },
                {
                    name: "checkbox",
                    type: "checkbox",
                    text: "设为我的隐私文集",
                    height: "30px",
                },
                {
                    name: "button",
                    type: "button",
                    full: true,
                    value: "确认",
                    align: "center"
                }
            ]
        })
        return myform;
    },
    formAlbumNew_event() {
        var that = this;
        var myevents = this.formAlbumNew.getItem("button").events;
        myevents.on("click", function () {
            var albumname = that.formAlbumNew.getItem("input").getValue();
            var remark = that.formAlbumNew.getItem("textarea").getValue();
            if (albumname.trim() == '') {
                AlertDHX({
                    header: "！！包含空字符串",
                    text: "文集名称不能为空，请输入文集名称",
                    buttons: ["关闭"],
                });
            }
            var isprivate = that.formAlbumNew.getItem("checkbox").getValue();
            AjaxDHX.post("/MineManager/AlbumCreate/action", {
                albumname: albumname,
                isprivate: isprivate,
                remark: remark,
                _token: that.getCSRF()
            }).then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.gridAlbums_reload();
                        that.popupAlbumNew.hide();
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
                .catch(function (err) {
                    console.log(err);
                });
        })
    },
    formAlbumNew_reload() {

    },
    popupArticleAdd_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupArticleAdd_event() {

    },
    popupArticleAdd_reload() {

    },
    formArticleAdd_create() {
        var myform = new FormDHX(null, {
            css: "dhx_widget--bg_white",
            width: "100%",
            height: "100%",
            padding: "10px 20px",
            rows: [
                {
                    name: "input",
                    type: "input",
                    inputType: "text",
                    label: "文章名称",
                    width: "300px",
                    height: "70px",
                    require: true,
                    placeholder: "查询文章"
                },
                {
                    type: "container",
                    name: "container",
                    height: "300px",
                    width: "300px",
                    padding: "0px 0px 13px 0px",
                },
                {
                    name: "button",
                    type: "button",
                    value: "确认",
                    full: true
                },
            ]
        })
        return myform;
    },
    formArticleAdd_event() {
        var that = this;
        this.formArticleAdd.getItem("input").events.on("input", function (value) {
            that.datagridFormArticles.filter(function (item) {
                return item.title.includes(value);
            });
        });
        this.formArticleAdd.getItem("button").events.on("click", function () {
            var albumid = that.gridAlbums.selection.getCell().row.id;
            var articleids = that.getSelectedIds(that.gridFormArticles)
            AjaxDHX.post("/MineManager/AlbumCatalogAdd/action", {
                albumid: albumid,
                articleids: articleids,
                _token: that.getCSRF(),
            })
                .then(function (res) {
                    switch (res.type) {
                        case "success":
                            Helpers.messageX(res.msg);
                            that.gridAlbumCatalog_reload(albumid);
                            that.popupArticleAdd.hide();
                            break;
                        case "warning":
                            break;
                        case "error":
                            break;
                    }
                })
                .catch(function (err) {
                    console.log(err);
                });
        })
    },
    formArticleAdd_reload() {
        var that = this
        this.gridFormArticles = this.gridFormArticles_create()
        this.gridFormArticles_event()
        this.gridFormArticles_reload()
        this.formArticleAdd.getItem("container").attach(that.gridFormArticles)
    },
    gridFormArticles_create() {
        var that = this;
        var mygrid = new GridDHX(null, {
            selection: "row",
            keyNavigation: true,
            multiselection: true,
            data: this.datagridFormArticles,
            columns: [
                {
                    width: 40,
                    id: "cntr",
                    header: [{ text: "No.", align: "left" }],
                    align: "center",
                    template: function (text, row, col) {
                        return that.datagridFormArticles.getIndex(row.id) + 1;
                    },
                },
                {
                    width: 30,
                    id: "user",
                    header: [{ text: "U", align: "center" }],
                    align: "center",
                    sortable: false,
                    htmlEnable: true,
                    template: function (text, row, col) {
                        return row.isMine ? "<i id='myalbum_detail', class='iconfont icon-shoucang'></i>"
                            : "<i id='myalbum_detail', class='iconfont icon-shoucang1'></i>";
                    },
                },
                {
                    autoWidth: true,
                    id: "title",
                    header: [{ text: "标题", align: "left" }],
                    align: "left",
                    template: function (text, row, col) {
                        return row.title
                    },
                },
            ],
        });
        mygrid.scrollView.config.enable = true;
        mygrid.scrollView.config.autoHide = false;
        return mygrid;
    },
    gridFormArticles_event() {

    },
    gridFormArticles_reload() {
        var that = this;
        var albumid = that.gridAlbums.selection.getCell().row.id;
        AjaxDHX.get("/MineManager/GridArticlesNotInclude/action", { albumid: albumid })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridFormArticles.parse(res.data);
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    htmlTheAlbum_create() { },
    htmlTheAlbum_event() { },
    htmlTheAlbum_reload(albumid) {
        var that = this;
        that.layoutAlbumPreview.getCell("htmlTheAlbum").attachHTML("")
        AjaxDHX.get("/MineManager/AlbumPreview/action", { albumid: albumid })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        var fullHtml = "<div class='mine-album'>";
                        let barinfoAlbum = "<div style='padding: 0; overflow:hidden'><table  style='text-align: center;' width=80%>" +
                            "<tr>" +
                            "<td><i class='iconfont icon-zuozhe'></i> " + res.data['creator'] + "</td>" +
                            "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data["createtime"]).fromNow() + "</td>" +
                            "<td><i class='iconfont icon-dianzan'></i> " + res.data['likeNum'] + "</td>" +
                            "<td><i class='iconfont icon-shoucang'></i> " + res.data['collectNum'] + "</td>" +
                            "<td><i class='iconfont icon-pinglun'></i> " + res.data['commentNum'] + "</td>" +
                            // "<td><i class='iconfont icon-fabu'></i></td><td>" + dayjs.unix(res.data["modifytime"]).fromNow() + "</td>" +
                            // "<td><i class='iconfont icon-备注'> " + res.data['remark'] + "</td>" +
                            "</tr></table></div>";
                        fullHtml = fullHtml + "<div class='albumname'>" + marked.parse(res.data['name']) + "</div>" +
                            "<div class='description'>" + marked.parse(barinfoAlbum) + "</div>";
                        for (let i = 0; i < res.data['articles'].length; ++i) {
                            let barinfo = "<div style='padding: 0; overflow:hidden'><table style='text-align: center;'width=80%>" +
                                "<tr>" +
                                "<td><i class='iconfont icon-zuozhe'></i> " + res.data['articles'][i]['author'] + "</td>" +
                                "<td><i class='iconfont icon-shijian'></i> " + dayjs.unix(res.data['articles'][i]["createtime"]).fromNow() + "</td>" +
                                "<td><i class='iconfont icon-dianzan'></i> " + res.data['articles'][i]['likeNum'] + "</td>" +
                                "<td><i class='iconfont icon-yinyong1'></i> " + res.data['articles'][i]['citeNum'] + "</td>" +
                                "<td><i class='iconfont icon-pinglun'></i> " + res.data['articles'][i]['commentNum'] + "</td>" +
                                // "<td><i class='iconfont icon-fabu'></i> " + dayjs.unix(res.data['articles'][i]["modifytime"]).fromNow() + "</td>" +
                                "</tr></table></div>";
                            fullHtml = fullHtml + "<div class='split'></div>" +
                                "<div class='title'>" + marked.parse(res.data['articles'][i]["title"]) + "</div>" +
                                "<div class='description'>" + marked.parse(barinfo) + "</div>" +
                                "<div class='lookup'>" + marked.parse(res.data['articles'][i]["content"]) + "</div>"
                        }
                        fullHtml = fullHtml + "/<div>"
                        // 添加行号（在attachHTML前）
                        var module = document.createElement("div");
                        module.innerHTML = fullHtml;
                        var blocks = module.querySelectorAll('pre code');
                        blocks.forEach((block) => {
                            hljs.highlightBlock(block); // 版本12以上可能换为highlightElement
                            block.innerHTML = block.innerHTML.trim(); // 去除末尾换行符
                            block.innerHTML = `<ol><li class="hljs-line">${block.innerHTML.replace(/\n/g, `</li><li class="hljs-line">`)}</li></ol>`;
                        });
                        that.layoutAlbumPreview.getCell("htmlTheAlbum").attachHTML(module.innerHTML);
                        // 添加复制功能（在attachHTML后，只有在之后才能添加事件成功）
                        AwaitRedrawDHX().then(function () {
                            var module = document.getElementsByClassName("mine-album")[0];
                            var blocks = module.querySelectorAll('pre code');
                            blocks.forEach((block) => {
                                let copy = document.createElement('div')
                                copy.classList.add('hljs-copy')
                                copy.innerText = '复制'
                                block.style.position = "relative";
                                block.appendChild(copy)
                                //添加点击事件
                                copy.addEventListener('click', () => {
                                    let textarea = document.createElement('textarea')
                                    document.body.appendChild(textarea);
                                    textarea.setAttribute('readonly', 'readonly')
                                    textarea.value = block.innerText.substr(0, block.innerText.length - 2);
                                    textarea.select();
                                    navigator.clipboard.writeText(textarea.value)
                                    copy.innerText = '复制成功'
                                    document.body.removeChild(textarea);
                                })
                                //鼠标移入显示复制按钮
                                block.addEventListener('mouseout', () => {
                                    copy.innerText = '复制';
                                    copy.style.display = "none";
                                })
                                block.addEventListener('mouseover', () => {
                                    copy.style.display = "block"
                                })
                            });
                        });
                        break;
                }
            }).catch(function (err) {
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
    myalbumDelete(albumid) {
        var that = this;
        AjaxDHX.delete("/MineManager/AlbumDelete/action", {
            albumid: albumid,
            _token: that.getCSRF(),
        })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridAlbums.remove(albumid);
                        that.datagridAlbumCatalog.removeAll();
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    myalbumDiscard(albumid) {
        var that = this;
        AjaxDHX.delete("/MineManager/AlbumDiscard/action", {
            albumid: albumid,
            _token: that.getCSRF(),
        })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridAlbums.remove(albumid);
                        that.datagridAlbumCatalog.removeAll();
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    myAlbumCatalogRankChange(albumid, start, target) {
        var that = this;
        AjaxDHX.post("/MineManager/AlbumCatalogRankChange/action", {
            albumid: albumid,
            start: start,
            target: target,
            _token: that.getCSRF(),
        })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        // Helpers.messageX(res.msg);
                        that.gridAlbumCatalog_reload(albumid);
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    myAlbumCatalogDelete(albumid, articleids) {
        var that = this;
        AjaxDHX.delete("/MineManager/AlbumCatalogDelete/action", {
            albumid: albumid,
            articleids: articleids,
            _token: that.getCSRF(),
        })
            .then(function (res) {
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.datagridAlbumCatalog.remove(articleids);
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    layoutAlbumSubmit_create() {
        var mylayout = new LayoutDHX(null, {
            width: 400,
            height: 600,
            type: "line",
            rows: [
                {
                    //id: "gridArticleCategories",
                    cols: [
                        {
                            id: "treeMyCategories",
                            header: "我的类别",
                        },
                        {
                            id: "treePublicCategories",
                            header: "公共类别",
                        }
                    ]
                },
                {
                    id: "toolbarAlbumSubmit",
                    height: 'auto',
                }
            ]
        })
        return mylayout;
    },
    layoutAlbumSubmit_event() {

    },
    layoutAlbumSubmit_reload() {
        this.toolbarAlbumSubmit = this.toolbarAlbumSubmit_create()
        this.toolbarAlbumSubmit_event()
        this.toolbarAlbumSubmit_reload()
        this.layoutAlbumSubmit.getCell('toolbarAlbumSubmit').attach(this.toolbarAlbumSubmit)
        // this.gridArticleCategories = this.gridArticleCategories_create()
        // this.gridArticleCategories_event()
        // this.gridArticleCategories_reload()
        // this.layoutArticleSubmit.getCell('gridArticleCategories').attach(this.gridArticleCategories)
        this.treeMyCategories = this.treeMyCategories_create();
        this.treeMyCategories_event();
        this.treeMyCategories_reload();
        this.treePublicCategories = this.treePublicCategories_create();
        this.treePublicCategories_event();
        this.treePublicCategories_reload();
        this.layoutAlbumSubmit.getCell('treeMyCategories').attach(this.treeMyCategories);
        this.layoutAlbumSubmit.getCell('treePublicCategories').attach(this.treePublicCategories);
    },
    popupAlbumSubmit_create() {
        var mypopup = new PopupDHX({
            css: "dhx_widget--bordered",
        })
        return mypopup;
    },
    popupAlbumSubmit_event() {

    },
    popupAlbumSubmit_reload() {

    },
    treeMyCategories_create() {
        var mytree = new TreeDHX(null, {
            icon: {
                folder: "dxi dxi-view-grid",
                openFolder: "dxi dxi-view-sequential",
                file: "dxi dxi-view-grid"
            },
            template: function (item, isFolder) {
                return item.name;
            },
            data: this.datatreeMyCategories,
        });
        return mytree;
    },
    treeMyCategories_event() {
        var that = this;
        var mytree = this.treeMyCategories;
        var myevents = mytree.selection.events;
        myevents.on("itemClick", function (categoryid) {
            mytree.toggle(categoryid);
        });
    },
    treeMyCategories_reload() {
        var that = this;
        var mytree = this.treeMyCategories;
        var data = mytree.data;
        AjaxDHX.get("/MineManager/MyCategories/action")
            .then(function (res) {
                switch (res.msgid) {
                    case 200: // 正常获取数据

                    case 201: // 获取空数据
                        // MessageDHX({
                        //     text: res.msg,
                        //     expire: 1000,
                        // });
                        data.parse(res.data);
                        // 如果要选中的节点存在，则选中；否则，选中第1个节点。
                        var sel = that.treeMyCategories.selection.getId(); // 原来选中的节点
                        mytree.selection.remove(); // 清除原来的选中
                        if (categoryid && data.exists(categoryid)) {
                            // 预置了要选中的节点，且该节点存在，则选中它
                            mytree.selection.add(categoryid);
                        } else if (sel) {
                            // 否则，选中原来的值
                            mytree.selection.add(sel);
                        } else {
                            // 原来没有选中，则自动选中第1个节点
                            let categoryid = data.getId(0);
                            mytree.selection.add(categoryid);
                        }
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    treePublicCategories_create() {
        var mytree = new TreeDHX(null, {
            icon: {
                folder: "dxi dxi-view-grid",
                openFolder: "dxi dxi-view-sequential",
                file: "dxi dxi-view-grid"
            },
            template: function (item, isFolder) {
                return item.name;
            },
            data: this.datatreePublicCategories,
        });
        return mytree;
    },
    treePublicCategories_event() {
        var that = this;
        var mytree = this.treePublicCategories;
        var myevents = mytree.selection.events;
        myevents.on("itemClick", function (categoryid) {
            mytree.toggle(categoryid);
        });
    },
    treePublicCategories_reload() {
        var that = this;
        var mytree = this.treePublicCategories;
        var data = mytree.data;
        AjaxDHX.get("/CategoriesManager/datatreeFullcategories")
            .then(function (res) {
                switch (res.msgid) {
                    case 200: // 正常获取数据

                    case 201: // 获取空数据
                        // MessageDHX({
                        //     text: res.msg,
                        //     expire: 1000,
                        // });
                        data.parse(res.data);
                        // 如果要选中的节点存在，则选中；否则，选中第1个节点。
                        var sel = that.treePublicCategories.selection.getId(); // 原来选中的节点
                        mytree.selection.remove(); // 清除原来的选中
                        if (categoryid && data.exists(categoryid)) {
                            // 预置了要选中的节点，且该节点存在，则选中它
                            mytree.selection.add(categoryid);
                        } else if (sel) {
                            // 否则，选中原来的值
                            mytree.selection.add(sel);
                        } else {
                            // 原来没有选中，则自动选中第1个节点
                            let categoryid = data.getId(0);
                            mytree.selection.add(categoryid);
                        }
                        break;
                }
            })
            .catch(function (err) {
                console.log(err);
            });
    },
    toolbarAlbumSubmit_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            navigationType: "pointer",
            data: [
                {
                    id: "yes",
                    value: "确认",
                    count: 0,
                    size: 'small'
                },
                {
                    type: 'spacer'
                },
                {
                    id: "cancel",
                    value: "取消",
                    size: 'small'
                },
            ],
        });
        return mytoolbar;
    },
    toolbarAlbumSubmit_event() {
        var that = this;
        var myevents = this.toolbarAlbumSubmit.events;
        myevents.on("click", function (id) {
            switch (id) {
                case 'yes':
                    var albumids = that.getSelectedIds(that.gridAlbums);
                    var publicCategoryies = that.treePublicCategories.selection.getId();
                    var myCategories = that.treeMyCategories.selection.getId();

                    var categories = new Array();

                    console.log(publicCategoryies)
                    categories.push(publicCategoryies);
                    //categories.push(myCategories);

                    that.albumsSubmit(albumids, categories);
                    break;
                case 'cancel':
                    that.popupAlbumSubmit.hide();
                    break;
            }
        })
    },
    toolbarAlbumSubmit_reload() {

    },
    albumsSubmit(albumids, categories) {
        var that = this;
        AjaxDHX.post("/MineManager/AlbumSubmit/action", {
            albumids: albumids,
            categories: categories,
            _token: that.getCSRF()
        }).then(function (res) {
            MessageDHX({
                text: res.msg,
                expire: 1000
            });
            that.popupAlbumSubmit.hide();
        })
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

export {
    LayoutMineAlbums
}
